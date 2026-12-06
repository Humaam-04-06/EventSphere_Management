import crypto from 'crypto';
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.ALLOW_DEMO_LOGIN = 'true';

const { server } = await import('../server.js');
const { generateTotpToken, getWebhookSecret } = await import('../config/security.js');
const { resetGroqKeyCooldowns, sendWithGroqFailover } = await import('../controllers/chatController.js');
const { handleOAuthCallback } = await import('../controllers/authController.js');
const { connectDB } = await import('../config/db.js');

let baseUrl = '';

const createSessionClient = () => {
  const cookies = new Map();

  const applySetCookies = (setCookieHeaders = []) => {
    for (const rawCookie of setCookieHeaders) {
      const [pair] = rawCookie.split(';');
      const eqIdx = pair.indexOf('=');
      if (eqIdx === -1) continue;
      const name = pair.slice(0, eqIdx).trim();
      const value = pair.slice(eqIdx + 1).trim();
      if (!value || /Max-Age=0/i.test(rawCookie)) {
        cookies.delete(name);
      } else {
        cookies.set(name, value);
      }
    }
  };

  const request = async (
    endpoint,
    { method = 'GET', body = null, rawBody = null, headers: extraHeaders = {}, omitCsrf = false, csrfOverride = null } = {}
  ) => {
    const upperMethod = method.toUpperCase();
    const headers = { 'Content-Type': 'application/json', ...extraHeaders };

    if (cookies.size > 0) {
      headers.Cookie = Array.from(cookies.entries())
        .map(([k, v]) => `${k}=${v}`)
        .join('; ');
    }

    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(upperMethod) && !omitCsrf) {
      if (!cookies.has('eventsphere_csrf')) {
        await request('/api/auth/csrf-token');
        if (cookies.size > 0) {
          headers.Cookie = Array.from(cookies.entries())
            .map(([k, v]) => `${k}=${v}`)
            .join('; ');
        }
      }
      const csrfVal = csrfOverride !== null ? csrfOverride : cookies.get('eventsphere_csrf');
      if (csrfVal) {
        headers['X-CSRF-Token'] = csrfVal;
      }
    }

    const res = await fetch(`${baseUrl}${endpoint}`, {
      method: upperMethod,
      headers,
      ...(rawBody !== null ? { body: rawBody } : body ? { body: JSON.stringify(body) } : {}),
    });

    const setCookies =
      typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
    applySetCookies(setCookies);

    const data = await res.json();
    return { status: res.status, headers: res.headers, setCookies, data };
  };

  return { cookies, request };
};

describe('EventSphere Management OS API, RBAC & Security Suite', () => {
  const anonClient = createSessionClient();
  const attendeeClient = createSessionClient();
  const exhibitorClient = createSessionClient();
  const secondExhibitorClient = createSessionClient();
  const adminClient = createSessionClient();

  let createdExhibitorId = '';
  let createdExpoId = '';
  let createdScheduleId = '';
  let createdTicketId = '';

  const TINY_PNG_DATA_URL =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

  before(async () => {
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('returns online health telemetry, sets security headers, and seeds CSRF cookie', async () => {
    const { status, headers, data } = await anonClient.request('/api/health');
    assert.equal(status, 200);
    assert.equal(data.status, 'online');
    assert.equal(headers.get('x-content-type-options'), 'nosniff');
    assert.ok(headers.get('content-security-policy'));
    assert.ok(anonClient.cookies.get('eventsphere_csrf'));
  });

  it('enforces strong passwords, issues HttpOnly session cookies without exposing tokens in JSON, and supports demo access', async () => {
    const shortPw = await attendeeClient.request('/api/auth/register', {
      method: 'POST',
      body: { name: 'Short Pw', email: 'short@test.io', password: '123', role: 'attendee' },
    });
    assert.equal(shortPw.status, 400);

    const weakPw = await attendeeClient.request('/api/auth/register', {
      method: 'POST',
      body: { name: 'Weak Pw', email: 'weak@test.io', password: 'lowercaseonly', role: 'attendee' },
    });
    assert.equal(weakPw.status, 400);

    const attendeeRes = await attendeeClient.request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Attendee',
        email: 'test.attendee@eventsphere.test',
        password: 'Password123!',
        role: 'attendee',
        company: 'Horizon AI',
      },
    });
    assert.equal(attendeeRes.status, 201);
    assert.equal(attendeeRes.data.token, undefined);
    assert.ok(
      attendeeRes.setCookies.some((c) => c.includes('eventsphere_session=') && /HttpOnly/i.test(c))
    );
    assert.ok(attendeeClient.cookies.has('eventsphere_session'));

    const badLogin = await createSessionClient().request('/api/auth/login', {
      method: 'POST',
      body: { email: 'test.attendee@eventsphere.test', password: 'WrongPassword!' },
    });
    assert.equal(badLogin.status, 401);

    const publicExhSignup = await createSessionClient().request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Blocked Public Exhibitor',
        email: 'blocked.public.exh@acme-robotics.test',
        password: 'Password123!',
        role: 'exhibitor',
        company: 'Blocked Corp',
      },
    });
    assert.equal(publicExhSignup.status, 403);

    const adminDemo = await adminClient.request('/api/auth/demo', {
      method: 'POST',
      body: { role: 'admin' },
    });
    assert.equal(adminDemo.status, 200);
    assert.equal(adminDemo.data.token, undefined);
    assert.equal(adminDemo.data.user.role, 'admin');
    assert.ok(adminClient.cookies.has('eventsphere_session'));

    // Admin provisions Exhibitor user accounts directly
    const exhProvision1 = await adminClient.request('/api/auth/users', {
      method: 'POST',
      body: {
        name: 'Test Exhibitor',
        email: 'test.exhibitor@acme-robotics.test',
        password: 'Password123!',
        role: 'exhibitor',
        company: 'Acme Robotics',
      },
    });
    assert.equal(exhProvision1.status, 201);
    assert.equal(exhProvision1.data.user.role, 'exhibitor');

    const exhLogin1 = await exhibitorClient.request('/api/auth/login', {
      method: 'POST',
      body: { email: 'test.exhibitor@acme-robotics.test', password: 'Password123!' },
    });
    assert.equal(exhLogin1.status, 200);
    assert.equal(exhLogin1.data.token, undefined);
    assert.ok(exhibitorClient.cookies.has('eventsphere_session'));

    const exhProvision2 = await adminClient.request('/api/auth/users', {
      method: 'POST',
      body: {
        name: 'Competitor Exhibitor',
        email: 'rival@rival-robotics.test',
        password: 'Password123!',
        role: 'exhibitor',
        company: 'Rival Robotics',
      },
    });
    assert.equal(exhProvision2.status, 201);

    const exhLogin2 = await secondExhibitorClient.request('/api/auth/login', {
      method: 'POST',
      body: { email: 'rival@rival-robotics.test', password: 'Password123!' },
    });
    assert.equal(exhLogin2.status, 200);
  });

  it('blocks state-changing requests with missing or mismatched CSRF tokens', async () => {
    const missingCsrf = await attendeeClient.request('/api/auth/profile', {
      method: 'PATCH',
      omitCsrf: true,
      body: { company: 'CSRF Attempt Co' },
    });
    assert.equal(missingCsrf.status, 403);

    const wrongCsrf = await attendeeClient.request('/api/auth/profile', {
      method: 'PATCH',
      csrfOverride: 'tampered_csrf_token_0000000000',
      body: { company: 'CSRF Attempt Co' },
    });
    assert.equal(wrongCsrf.status, 403);
  });

  it('neutralizes NoSQL operator payloads and strips XSS HTML tags from text fields', async () => {
    const nosqlLogin = await createSessionClient().request('/api/auth/login', {
      method: 'POST',
      body: { email: { $ne: '' }, password: { $gt: '' } },
    });
    assert.ok(nosqlLogin.status === 400 || nosqlLogin.status === 401);

    const xssTicket = await attendeeClient.request('/api/tickets', {
      method: 'POST',
      body: {
        category: 'Event Feedback',
        rating: 5,
        subject: '<script>alert("xss")</script>Verified Summit Inquiry',
      },
    });
    assert.equal(xssTicket.status, 201);
    assert.equal(xssTicket.data.data.subject.includes('<script>'), false);
    assert.ok(xssTicket.data.data.subject.includes('Verified Summit Inquiry'));
    createdTicketId = xssTicket.data.data._id;
  });

  it('validates uploaded avatar magic bytes, persists valid images, and supports removal', async () => {
    const unauth = await createSessionClient().request('/api/auth/profile', {
      method: 'PATCH',
      body: { profileImage: TINY_PNG_DATA_URL },
    });
    assert.equal(unauth.status, 401);

    const invalidMime = await attendeeClient.request('/api/auth/profile', {
      method: 'PATCH',
      body: { profileImage: 'javascript:alert(1)' },
    });
    assert.equal(invalidMime.status, 400);

    const fakePngDataUrl = `data:image/png;base64,${Buffer.from('<svg onload=alert(1)>').toString('base64')}`;
    const forgedMagic = await attendeeClient.request('/api/auth/profile', {
      method: 'PATCH',
      body: { profileImage: fakePngDataUrl },
    });
    assert.equal(forgedMagic.status, 400);

    const uploadRes = await attendeeClient.request('/api/auth/profile', {
      method: 'PATCH',
      body: { profileImage: TINY_PNG_DATA_URL },
    });
    assert.equal(uploadRes.status, 200);
    assert.equal(uploadRes.data.user.profileImage, TINY_PNG_DATA_URL);

    const meRes = await attendeeClient.request('/api/auth/me');
    assert.equal(meRes.status, 200);
    assert.equal(meRes.data.user.profileImage, TINY_PNG_DATA_URL);

    const removeRes = await attendeeClient.request('/api/auth/profile', {
      method: 'PATCH',
      body: { profileImage: '' },
    });
    assert.equal(removeRes.status, 200);
    assert.equal(removeRes.data.user.profileImage, '');
  });

  it('enforces RBAC, BOLA tenant privacy redaction, and prevents self-approval', async () => {
    const unauthHold = await createSessionClient().request('/api/booths/A-10/hold', {
      method: 'POST',
      body: { company: 'Ghost Co' },
    });
    assert.equal(unauthHold.status, 401);

    const attendeeCreateExpo = await attendeeClient.request('/api/expos', {
      method: 'POST',
      body: { title: 'Unauthorized Expo', venue: 'Nowhere' },
    });
    assert.equal(attendeeCreateExpo.status, 403);

    const attendeeAnalytics = await attendeeClient.request('/api/expos/analytics');
    assert.equal(attendeeAnalytics.status, 403);

    // Only Admin can create exhibitor profiles
    const nonAdminCreateExh = await exhibitorClient.request('/api/exhibitors', {
      method: 'POST',
      body: { company: 'Self-Created Robotics' },
    });
    assert.equal(nonAdminCreateExh.status, 403);

    const applyRes = await adminClient.request('/api/exhibitors', {
      method: 'POST',
      body: {
        company: 'Acme Robotics',
        email: 'test.exhibitor@acme-robotics.test',
        category: 'Robotics & AI',
        products: ['Acme Arm V1'],
        tagline: 'Modular warehouse manipulation',
        contactEmail: 'private@acme-robotics.test',
        status: 'pending',
      },
    });
    assert.equal(applyRes.status, 201);
    assert.equal(applyRes.data.data.status, 'pending');
    createdExhibitorId = applyRes.data.data._id;

    // Public anonymous view redacts non-public contact fields
    const publicDirectory = await createSessionClient().request('/api/exhibitors');
    assert.equal(publicDirectory.status, 200);
    const acmePublic = publicDirectory.data.data.find((e) => e._id === createdExhibitorId);
    if (acmePublic) {
      assert.equal(acmePublic.contactEmail, undefined);
    }

    // Non-admin cannot self-approve their application
    const selfApprove = await exhibitorClient.request(`/api/exhibitors/${createdExhibitorId}`, {
      method: 'PATCH',
      body: { status: 'approved', tagline: 'Updated showcase overview' },
    });
    assert.equal(selfApprove.status, 200);
    assert.equal(selfApprove.data.data.status, 'pending');
    assert.equal(selfApprove.data.data.tagline, 'Updated showcase overview');

    // Competitor exhibitor cannot modify Acme Robotics' record
    const crossTenantEdit = await secondExhibitorClient.request(`/api/exhibitors/${createdExhibitorId}`, {
      method: 'PATCH',
      body: { tagline: 'Tampered' },
    });
    assert.equal(crossTenantEdit.status, 403);
  });

  it('prevents concurrent booth double-booking and unauthorized booth reassignment', async () => {
    const boothsRes = await anonClient.request('/api/booths');
    assert.equal(boothsRes.status, 200);
    const availableBooth = boothsRes.data.data.find((b) => b.status === 'available');
    assert.ok(availableBooth, 'Expected an available booth in store');

    const hold1 = await exhibitorClient.request(`/api/booths/${availableBooth._id}/hold`, {
      method: 'POST',
      body: { company: 'Acme Robotics' },
    });
    assert.equal(hold1.status, 200);
    assert.equal(hold1.data.data.status, 'held');

    const hold2 = await secondExhibitorClient.request(`/api/booths/${availableBooth._id}/hold`, {
      method: 'POST',
      body: { company: 'Rival Robotics' },
    });
    assert.equal(hold2.status, 409);

    const hijackAssign = await secondExhibitorClient.request(`/api/booths/${availableBooth._id}/assign`, {
      method: 'POST',
      body: { company: 'Rival Robotics' },
    });
    assert.equal(hijackAssign.status, 409);
  });

  it('verifies HMAC-SHA256 signatures and replay timestamps on signed webhooks', async () => {
    const payloadStr = JSON.stringify({
      gate: 'Gate-North',
      passId: 'BADGE-999111',
      eventType: 'PASS_SCAN',
    });

    const missingSig = await createSessionClient().request('/api/webhooks/turnstile', {
      method: 'POST',
      rawBody: payloadStr,
    });
    assert.equal(missingSig.status, 401);

    const staleTs = String(Date.now() - 10 * 60 * 1000);
    const staleSig =
      'sha256=' +
      crypto.createHmac('sha256', getWebhookSecret()).update(`${staleTs}.${payloadStr}`).digest('hex');

    const staleRes = await createSessionClient().request('/api/webhooks/turnstile', {
      method: 'POST',
      rawBody: payloadStr,
      headers: {
        'x-eventsphere-timestamp': staleTs,
        'x-eventsphere-signature': staleSig,
      },
    });
    assert.equal(staleRes.status, 401);

    const badSig = await createSessionClient().request('/api/webhooks/turnstile', {
      method: 'POST',
      rawBody: payloadStr,
      headers: {
        'x-eventsphere-timestamp': String(Date.now()),
        'x-eventsphere-signature': 'sha256=' + '0'.repeat(64),
      },
    });
    assert.equal(badSig.status, 401);

    const freshTs = String(Date.now());
    const validSig =
      'sha256=' +
      crypto.createHmac('sha256', getWebhookSecret()).update(`${freshTs}.${payloadStr}`).digest('hex');

    const validRes = await createSessionClient().request('/api/webhooks/turnstile', {
      method: 'POST',
      rawBody: payloadStr,
      headers: {
        'x-eventsphere-timestamp': freshTs,
        'x-eventsphere-signature': validSig,
      },
    });
    assert.equal(validRes.status, 200);
    assert.equal(validRes.data.verified, true);
  });

  it('supports RFC-6238 TOTP MFA enrollment, login challenge, verification, and disablement', async () => {
    const setupRes = await attendeeClient.request('/api/auth/mfa/setup', { method: 'POST' });
    assert.equal(setupRes.status, 200);
    assert.ok(setupRes.data.secret);
    assert.ok(setupRes.data.otpauthUrl?.startsWith('otpauth://totp/'));

    const realCode = generateTotpToken(setupRes.data.secret);
    const wrongCode = `${(Number(realCode[0]) + 1) % 10}${realCode.slice(1)}`;

    const badVerify = await attendeeClient.request('/api/auth/mfa/verify-setup', {
      method: 'POST',
      body: { code: wrongCode },
    });
    assert.ok(badVerify.status >= 400 && badVerify.status < 500);

    const enableRes = await attendeeClient.request('/api/auth/mfa/verify-setup', {
      method: 'POST',
      body: { code: realCode },
    });
    assert.equal(enableRes.status, 200);
    assert.equal(enableRes.data.user.mfaEnabled, true);

    const mfaSession = createSessionClient();
    const mfaChallenge = await mfaSession.request('/api/auth/login', {
      method: 'POST',
      body: { email: 'test.attendee@eventsphere.test', password: 'Password123!' },
    });
    assert.equal(mfaChallenge.status, 200);
    assert.equal(mfaChallenge.data.mfaRequired, true);
    assert.ok(mfaChallenge.data.mfaToken);
    assert.equal(mfaSession.cookies.has('eventsphere_session'), false);

    const verifyLogin = await mfaSession.request('/api/auth/mfa/login-verify', {
      method: 'POST',
      body: {
        mfaToken: mfaChallenge.data.mfaToken,
        code: generateTotpToken(setupRes.data.secret),
      },
    });
    assert.equal(verifyLogin.status, 200);
    assert.equal(verifyLogin.data.token, undefined);
    assert.equal(verifyLogin.data.user.email, 'test.attendee@eventsphere.test');
    assert.ok(mfaSession.cookies.has('eventsphere_session'));

    const disableRes = await mfaSession.request('/api/auth/mfa/disable', {
      method: 'POST',
      body: {
        code: generateTotpToken(setupRes.data.secret),
        password: 'Password123!',
      },
    });
    assert.equal(disableRes.status, 200);
    assert.equal(disableRes.data.user.mfaEnabled, false);
  });

  it('supports Admin expo/schedule CRUD, exhibitor approval, tickets, and live analytics', async () => {
    const approveRes = await adminClient.request(`/api/exhibitors/${createdExhibitorId}`, {
      method: 'PATCH',
      body: { status: 'approved', booth: 'Hall A • Booth A-20' },
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.data.data.status, 'approved');

    const expoCreate = await adminClient.request('/api/expos', {
      method: 'POST',
      body: { title: 'Test Robotics Expo', venue: 'Moscone West', totalBooths: 120 },
    });
    assert.equal(expoCreate.status, 201);
    createdExpoId = expoCreate.data.data._id;

    const scheduleCreate = await adminClient.request('/api/schedules', {
      method: 'POST',
      body: {
        title: 'AI Safety Keynote',
        speaker: 'Dr. Test Speaker',
        location: 'Hall A',
        capacity: 300,
      },
    });
    assert.equal(scheduleCreate.status, 201);
    createdScheduleId = scheduleCreate.data.data._id;

    const sessReg = await attendeeClient.request(`/api/schedules/${createdScheduleId}/register`, {
      method: 'POST',
    });
    assert.equal(sessReg.status, 200);
    assert.equal(sessReg.data.data.registeredCount, 1);

    const tktResolve = await adminClient.request(`/api/tickets/${createdTicketId}`, {
      method: 'PATCH',
      body: { status: 'resolved' },
    });
    assert.equal(tktResolve.status, 200);
    assert.equal(tktResolve.data.data.status, 'resolved');

    const analyticsRes = await adminClient.request('/api/expos/analytics');
    assert.equal(analyticsRes.status, 200);
    assert.ok(analyticsRes.data.data.totalExpos >= 1);
    assert.ok(analyticsRes.data.data.scheduleStats.totalSessions >= 1);

    const delSched = await adminClient.request(`/api/schedules/${createdScheduleId}`, {
      method: 'DELETE',
    });
    assert.equal(delSched.status, 200);

    const delExpo = await adminClient.request(`/api/expos/${createdExpoId}`, {
      method: 'DELETE',
    });
    assert.equal(delExpo.status, 200);
  });

  it('completes forgot-password and reset-password flow end-to-end', async () => {
    const unknownForgot = await anonClient.request('/api/auth/forgot-password', {
      method: 'POST',
      body: { email: 'nonexistent.user@invalid.test' },
    });
    assert.equal(unknownForgot.status, 200);
    assert.equal(unknownForgot.data.previewCode, undefined);

    const forgot = await anonClient.request('/api/auth/forgot-password', {
      method: 'POST',
      body: { email: 'test.attendee@eventsphere.test' },
    });
    assert.equal(forgot.status, 200);
    assert.ok(forgot.data.previewCode);

    const reset = await anonClient.request('/api/auth/reset-password', {
      method: 'POST',
      body: {
        email: 'test.attendee@eventsphere.test',
        resetCode: forgot.data.previewCode,
        newPassword: 'UpdatedPassword99!',
      },
    });
    assert.equal(reset.status, 200);

    const freshSession = createSessionClient();
    const loginNew = await freshSession.request('/api/auth/login', {
      method: 'POST',
      body: { email: 'test.attendee@eventsphere.test', password: 'UpdatedPassword99!' },
    });
    assert.equal(loginNew.status, 200);
    assert.equal(loginNew.data.token, undefined);
    assert.ok(freshSession.cookies.has('eventsphere_session'));
  });

  it('authenticates via social providers (Google, GitHub), rejects unsupported providers, and clears cookies on logout', async () => {
    const invalidProvider = await anonClient.request('/api/auth/oauth', {
      method: 'POST',
      body: { provider: 'onlyfans', email: 'test@example.com' },
    });
    assert.equal(invalidProvider.status, 400);

    for (const provider of ['google', 'github']) {
      const oauthClient = createSessionClient();
      const oauthRes = await oauthClient.request('/api/auth/oauth', {
        method: 'POST',
        body: {
          provider,
          role: 'attendee',
          name: `${provider} User`,
          email: `social.${provider}@eventsphere.test`,
          company: `${provider} Studio`,
        },
      });
      assert.equal(oauthRes.status, 200);
      assert.equal(oauthRes.data.provider, provider);
      assert.equal(oauthRes.data.token, undefined);
      assert.equal(oauthRes.data.user.role, 'attendee');
      assert.ok(oauthClient.cookies.has('eventsphere_session'));

      const meRes = await oauthClient.request('/api/auth/me');
      assert.equal(meRes.status, 200);
      assert.equal(meRes.data.user.email, `social.${provider}@eventsphere.test`);

      const logoutRes = await oauthClient.request('/api/auth/logout', { method: 'POST' });
      assert.equal(logoutRes.status, 200);
      assert.equal(oauthClient.cookies.has('eventsphere_session'), false);

      const postLogoutMe = await oauthClient.request('/api/auth/me');
      assert.equal(postLogoutMe.status, 401);
    }
  });

  it('enforces explicit domain state machines across exhibitors, expos, tickets, meetings, booths, MFA, and schedule capacity', async () => {
    // 1. Exhibitor FSM: rejected cannot jump directly to approved (must reopen to pending first)
    const fsmExCreate = await adminClient.request('/api/exhibitors', {
      method: 'POST',
      body: { company: 'FSM Robotics Systems', status: 'pending' },
    });
    assert.equal(fsmExCreate.status, 201);
    const fsmExId = fsmExCreate.data.data._id;

    const rejectWithoutReason = await adminClient.request(`/api/exhibitors/${fsmExId}`, {
      method: 'PATCH',
      body: { status: 'rejected' },
    });
    assert.equal(rejectWithoutReason.status, 400);

    const rejectRes = await adminClient.request(`/api/exhibitors/${fsmExId}`, {
      method: 'PATCH',
      body: {
        status: 'rejected',
        rejectionReason: 'Incomplete compliance documentation',
      },
    });
    assert.equal(rejectRes.status, 200);
    assert.equal(rejectRes.data.data.status, 'rejected');
    assert.equal(rejectRes.data.data.rejectionReason, 'Incomplete compliance documentation');

    const invalidSkip = await adminClient.request(`/api/exhibitors/${fsmExId}`, {
      method: 'PATCH',
      body: { status: 'approved' },
    });
    assert.equal(invalidSkip.status, 409);

    const reopenRes = await adminClient.request(`/api/exhibitors/${fsmExId}`, {
      method: 'PATCH',
      body: { status: 'pending' },
    });
    assert.equal(reopenRes.status, 200);
    assert.equal(reopenRes.data.data.status, 'pending');

    const approveAfterReopen = await adminClient.request(`/api/exhibitors/${fsmExId}`, {
      method: 'PATCH',
      body: { status: 'approved' },
    });
    assert.equal(approveAfterReopen.status, 200);

    // 2. Expo Lifecycle FSM: completed expos cannot regress back to live
    const fsmExpoCreate = await adminClient.request('/api/expos', {
      method: 'POST',
      body: { title: 'FSM Lifecycle Summit', venue: 'Moscone South', status: 'upcoming' },
    });
    assert.equal(fsmExpoCreate.status, 201);
    const fsmExpoId = fsmExpoCreate.data.data._id;

    const toLive = await adminClient.request(`/api/expos/${fsmExpoId}`, {
      method: 'PUT',
      body: { status: 'live' },
    });
    assert.equal(toLive.status, 200);

    const toCompleted = await adminClient.request(`/api/expos/${fsmExpoId}`, {
      method: 'PUT',
      body: { status: 'completed' },
    });
    assert.equal(toCompleted.status, 200);

    const invalidRegression = await adminClient.request(`/api/expos/${fsmExpoId}`, {
      method: 'PUT',
      body: { status: 'live' },
    });
    assert.equal(invalidRegression.status, 409);

    await adminClient.request(`/api/expos/${fsmExpoId}`, { method: 'DELETE' });

    // 3. Ticket FSM: resolved cannot jump to answered; reopen to open works
    const fsmTktCreate = await attendeeClient.request('/api/tickets', {
      method: 'POST',
      body: { category: 'Support', subject: 'FSM Ticket Flow' },
    });
    assert.equal(fsmTktCreate.status, 201);
    const fsmTktId = fsmTktCreate.data.data._id;

    const resolveTkt = await adminClient.request(`/api/tickets/${fsmTktId}`, {
      method: 'PATCH',
      body: { status: 'resolved' },
    });
    assert.equal(resolveTkt.status, 200);

    const invalidTktJump = await adminClient.request(`/api/tickets/${fsmTktId}`, {
      method: 'PATCH',
      body: { status: 'answered' },
    });
    assert.equal(invalidTktJump.status, 409);

    const reopenTkt = await adminClient.request(`/api/tickets/${fsmTktId}`, {
      method: 'PATCH',
      body: { status: 'open' },
    });
    assert.equal(reopenTkt.status, 200);

    // 4. Meeting FSM + authority: requester cannot self-confirm, cancelled cannot re-confirm
    const meetCreate = await attendeeClient.request('/api/meetings', {
      method: 'POST',
      body: { exhibitorName: 'Acme Robotics', topic: 'FSM Procurement Review' },
    });
    assert.equal(meetCreate.status, 201);
    const meetId = meetCreate.data.data._id;

    const attendeeSelfConfirm = await attendeeClient.request(`/api/meetings/${meetId}`, {
      method: 'PATCH',
      body: { status: 'confirmed' },
    });
    assert.equal(attendeeSelfConfirm.status, 403);

    const exhibitorConfirm = await exhibitorClient.request(`/api/meetings/${meetId}`, {
      method: 'PATCH',
      body: { status: 'confirmed' },
    });
    assert.equal(exhibitorConfirm.status, 200);
    assert.equal(exhibitorConfirm.data.data.status, 'confirmed');

    const cancelMeet = await attendeeClient.request(`/api/meetings/${meetId}`, {
      method: 'PATCH',
      body: { status: 'cancelled' },
    });
    assert.equal(cancelMeet.status, 200);

    const reconfirmCancelled = await exhibitorClient.request(`/api/meetings/${meetId}`, {
      method: 'PATCH',
      body: { status: 'confirmed' },
    });
    assert.equal(reconfirmCancelled.status, 409);

    // 5. Booth Hold & Release FSM
    const boothsRes = await anonClient.request('/api/booths');
    const openBooth = boothsRes.data.data.find((b) => b.status === 'available');
    assert.ok(openBooth);

    const holdOk = await exhibitorClient.request(`/api/booths/${openBooth._id}/hold`, {
      method: 'POST',
      body: { company: 'Acme Robotics' },
    });
    assert.equal(holdOk.status, 200);

    const rivalRelease = await secondExhibitorClient.request(`/api/booths/${openBooth._id}/release`, {
      method: 'POST',
    });
    assert.equal(rivalRelease.status, 403);

    const ownerRelease = await exhibitorClient.request(`/api/booths/${openBooth._id}/release`, {
      method: 'POST',
    });
    assert.equal(ownerRelease.status, 200);
    assert.equal(ownerRelease.data.data.status, 'available');

    const doubleRelease = await exhibitorClient.request(`/api/booths/${openBooth._id}/release`, {
      method: 'POST',
    });
    assert.equal(doubleRelease.status, 409);

    // 6. MFA State Machine Guards (unconfigured vs setup_pending vs enabled)
    const verifyUnconfigured = await secondExhibitorClient.request('/api/auth/mfa/verify-setup', {
      method: 'POST',
      body: { code: '123456' },
    });
    assert.equal(verifyUnconfigured.status, 409);

    const disableUnconfigured = await secondExhibitorClient.request('/api/auth/mfa/disable', {
      method: 'POST',
      body: { password: 'Password123!' },
    });
    assert.equal(disableUnconfigured.status, 409);

    const mfaStart = await secondExhibitorClient.request('/api/auth/mfa/setup', { method: 'POST' });
    assert.equal(mfaStart.status, 200);
    const mfaConfirm = await secondExhibitorClient.request('/api/auth/mfa/verify-setup', {
      method: 'POST',
      body: { code: generateTotpToken(mfaStart.data.secret) },
    });
    assert.equal(mfaConfirm.status, 200);

    const setupWhileEnabled = await secondExhibitorClient.request('/api/auth/mfa/setup', {
      method: 'POST',
    });
    assert.equal(setupWhileEnabled.status, 409);

    // 7. Schedule Capacity State (open -> full -> 409 Conflict)
    const smallSess = await adminClient.request('/api/schedules', {
      method: 'POST',
      body: { title: 'FSM Capacity Workshop', speaker: 'Dr. Cap', capacity: 10 },
    });
    assert.equal(smallSess.status, 201);
    const smallSessId = smallSess.data.data._id;

    for (let i = 0; i < 10; i += 1) {
      const guest = createSessionClient();
      await guest.request('/api/auth/oauth', {
        method: 'POST',
        body: {
          provider: 'github',
          name: `Seat User ${i}`,
          email: `seat.${i}.${Date.now()}@eventsphere.test`,
        },
      });
      const fillSeat = await guest.request(`/api/schedules/${smallSessId}/register`, {
        method: 'POST',
      });
      assert.equal(fillSeat.status, 200);
    }

    const overCapacity = await attendeeClient.request(`/api/schedules/${smallSessId}/register`, {
      method: 'POST',
    });
    assert.equal(overCapacity.status, 409);

    await adminClient.request(`/api/schedules/${smallSessId}`, { method: 'DELETE' });
  });

  it('supports clean logout followed by fresh non-cached CSRF token and immediate re-login', async () => {
    const cycleClient = createSessionClient();
    const csrfRes = await cycleClient.request('/api/auth/csrf-token');
    assert.equal(csrfRes.status, 200);
    assert.equal(csrfRes.headers.get('cache-control'), 'no-store');
    assert.ok(cycleClient.cookies.get('eventsphere_csrf'));

    const firstLogin = await cycleClient.request('/api/auth/demo', {
      method: 'POST',
      body: { role: 'exhibitor' },
    });
    assert.equal(firstLogin.status, 200);
    assert.ok(cycleClient.cookies.has('eventsphere_session'));

    const logoutRes = await cycleClient.request('/api/auth/logout', { method: 'POST' });
    assert.equal(logoutRes.status, 200);

    const secondLogin = await cycleClient.request('/api/auth/demo', {
      method: 'POST',
      body: { role: 'attendee' },
    });
    assert.equal(secondLogin.status, 200);
    assert.equal(secondLogin.data.user.role, 'attendee');
  });

  it('blocks public admin role self-assignment and prevents OAuth account takeover of existing users', async () => {
    const adminSignup = await createSessionClient().request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Rogue Admin',
        email: 'rogue.admin@eventsphere.test',
        password: 'Password-123',
        role: 'admin',
      },
    });
    assert.equal(adminSignup.status, 403);

    const adminOAuth = await createSessionClient().request('/api/auth/oauth', {
      method: 'POST',
      body: {
        provider: 'google',
        email: 'rogue.oauth@eventsphere.test',
        role: 'admin',
      },
    });
    assert.equal(adminOAuth.status, 403);

    const exhibitorOAuth = await createSessionClient().request('/api/auth/oauth', {
      method: 'POST',
      body: {
        provider: 'google',
        email: 'rogue.exh.oauth@eventsphere.test',
        role: 'exhibitor',
      },
    });
    assert.equal(exhibitorOAuth.status, 403);

    const existingTakeover = await createSessionClient().request('/api/auth/oauth', {
      method: 'POST',
      body: {
        provider: 'google',
        email: 'admin@eventsphere.io',
        role: 'attendee',
      },
    });
    assert.equal(existingTakeover.status, 409);

    const crossProviderTakeover = await createSessionClient().request('/api/auth/oauth', {
      method: 'POST',
      body: {
        provider: 'github',
        email: 'social.google@eventsphere.test',
        role: 'attendee',
      },
    });
    assert.equal(crossProviderTakeover.status, 409);
  });

  it('prevents exhibitor company-name BOLA spoofing and sanitizes nested object-array XSS', async () => {
    const spoofCreate = await adminClient.request('/api/auth/users', {
      method: 'POST',
      body: {
        name: 'Company Spoofer',
        email: 'spoofer@evil.test',
        password: 'Password123!',
        role: 'exhibitor',
        company: 'Acme Robotics',
      },
    });
    assert.equal(spoofCreate.status, 201);

    const spoofer = createSessionClient();
    const spoofLogin = await spoofer.request('/api/auth/login', {
      method: 'POST',
      body: { email: 'spoofer@evil.test', password: 'Password123!' },
    });
    assert.equal(spoofLogin.status, 200);

    // Cannot overwrite Acme Robotics' existing Exhibitor profile even with identical company name
    const hijackExhibitor = await spoofer.request(`/api/exhibitors/${createdExhibitorId}`, {
      method: 'PATCH',
      body: { tagline: 'Hijacked by Spoofer' },
    });
    assert.equal(hijackExhibitor.status, 403);

    // Non-admin exhibitor cannot create exhibitor listing either
    const nonAdminExhCreate = await spoofer.request('/api/exhibitors', {
      method: 'POST',
      body: { company: 'Acme Robotics', tagline: 'Duplicate Spoof' },
    });
    assert.equal(nonAdminExhCreate.status, 403);

    // Cannot view Acme Robotics' leads by matching company name
    const leadCapture = await exhibitorClient.request('/api/leads', {
      method: 'POST',
      body: { name: 'Lead Target', company: 'Buyer Inc', score: 'Hot' },
    });
    assert.equal(leadCapture.status, 201);

    const spooferLeads = await spoofer.request('/api/leads');
    assert.equal(spooferLeads.status, 200);
    assert.equal(
      spooferLeads.data.data.some((l) => l.name === 'Lead Target'),
      false
    );

    // Deep nested XSS sanitization on exhibitor documents
    const nestedXss = await exhibitorClient.request(`/api/exhibitors/${createdExhibitorId}`, {
      method: 'PATCH',
      body: {
        documents: [{ name: '<img src=x onerror=alert(1)>SafetySpec.pdf', status: 'pending' }],
      },
    });
    assert.equal(nestedXss.status, 200);
    assert.equal(nestedXss.data.data.documents[0].name.includes('<img'), false);
    assert.ok(nestedXss.data.data.documents[0].name.includes('SafetySpec.pdf'));
  });

  it('syncs exhibitor rejection to booth release, supports schedule unregistration, and enforces broadcast RBAC', async () => {
    const syncApp = await adminClient.request('/api/exhibitors', {
      method: 'POST',
      body: { company: 'Sync Lifecycle Robotics', status: 'pending' },
    });
    assert.equal(syncApp.status, 201);
    const syncExId = syncApp.data.data._id;

    const boothsList = await anonClient.request('/api/booths');
    const freeBooth = boothsList.data.data.find((b) => b.status === 'available');
    assert.ok(freeBooth);

    const assignBoothRes = await adminClient.request(`/api/booths/${freeBooth._id}/assign`, {
      method: 'POST',
      body: { companyName: 'Sync Lifecycle Robotics' },
    });
    assert.equal(assignBoothRes.status, 200);

    await adminClient.request(`/api/exhibitors/${syncExId}`, {
      method: 'PATCH',
      body: { floorPlanId: freeBooth.boothNumber, booth: `Hall A • Booth ${freeBooth.boothNumber}` },
    });

    const rejectWithBooth = await adminClient.request(`/api/exhibitors/${syncExId}`, {
      method: 'PATCH',
      body: {
        status: 'rejected',
        rejectionReason: 'Floor allocation withdrawn during safety review',
      },
    });
    assert.equal(rejectWithBooth.status, 200);
    assert.equal(rejectWithBooth.data.data.floorPlanId, 'TBD');

    const refreshedBooths = await anonClient.request('/api/booths');
    const releasedCheck = refreshedBooths.data.data.find((b) => b._id === freeBooth._id);
    assert.equal(releasedCheck.status, 'available');

    // Schedule register -> unregister roundtrip
    const schedCreate = await adminClient.request('/api/schedules', {
      method: 'POST',
      body: { title: 'Unregister Sync Session', speaker: 'Dr. Sync', capacity: 25 },
    });
    assert.equal(schedCreate.status, 201);
    const sid = schedCreate.data.data._id;

    const regSess = await attendeeClient.request(`/api/schedules/${sid}/register`, { method: 'POST' });
    assert.equal(regSess.status, 200);
    assert.equal(regSess.data.data.registeredCount, 1);

    const unregSess = await attendeeClient.request(`/api/schedules/${sid}/register`, { method: 'DELETE' });
    assert.equal(unregSess.status, 200);
    assert.equal(unregSess.data.data.registeredCount, 0);

    await adminClient.request(`/api/schedules/${sid}`, { method: 'DELETE' });

    // REST Broadcast RBAC
    const nonAdminBroadcast = await attendeeClient.request('/api/registrations/broadcast', {
      method: 'POST',
      body: { message: 'Unauthorized broadcast' },
    });
    assert.equal(nonAdminBroadcast.status, 403);

    const adminBroadcast = await adminClient.request('/api/registrations/broadcast', {
      method: 'POST',
      body: { message: 'Keynote Hall A doors opening now' },
    });
    assert.equal(adminBroadcast.status, 200);
    assert.equal(adminBroadcast.data.data.event, 'EMERGENCY_BROADCAST');
  });

  it('persists attendee session reminder preferences and restricts Admin/Exhibitor creation & deletion strictly to Admins', async () => {
    // 1. Schedule reminder persistence (mute / unmute / validation)
    const sched = await adminClient.request('/api/schedules', {
      method: 'POST',
      body: { title: 'Reminder Persistence Keynote', speaker: 'Dr. Remind', capacity: 40 },
    });
    assert.equal(sched.status, 201);
    const sid = sched.data.data._id;

    const badReminder = await attendeeClient.request(`/api/schedules/${sid}/reminder`, {
      method: 'PATCH',
      body: { enabled: 'yes' },
    });
    assert.equal(badReminder.status, 400);

    const muteRes = await attendeeClient.request(`/api/schedules/${sid}/reminder`, {
      method: 'PATCH',
      body: { enabled: false },
    });
    assert.equal(muteRes.status, 200);
    assert.equal(muteRes.data.reminderEnabled, false);
    assert.ok(muteRes.data.data.mutedReminderAttendees.length >= 1);

    const enableRes = await attendeeClient.request(`/api/schedules/${sid}/reminder`, {
      method: 'PATCH',
      body: { enabled: true },
    });
    assert.equal(enableRes.status, 200);
    assert.equal(enableRes.data.reminderEnabled, true);
    assert.equal(enableRes.data.data.mutedReminderAttendees.length, 0);

    await adminClient.request(`/api/schedules/${sid}`, { method: 'DELETE' });

    // 2. Non-admin cannot view/create/delete users or delete exhibitors
    const attUsersRes = await attendeeClient.request('/api/auth/users');
    assert.equal(attUsersRes.status, 403);

    const exhDelForbidden = await exhibitorClient.request(`/api/exhibitors/${createdExhibitorId}`, {
      method: 'DELETE',
    });
    assert.equal(exhDelForbidden.status, 403);

    // 3. Admin creates a new Admin account directly
    const newAdminEmail = `co.admin.${Date.now()}@eventsphere.io`;
    const newAdminRes = await adminClient.request('/api/auth/users', {
      method: 'POST',
      body: {
        name: 'Co Organizer',
        email: newAdminEmail,
        password: 'AdminPass123!',
        role: 'admin',
        company: 'EventSphere Ops',
      },
    });
    assert.equal(newAdminRes.status, 201);
    assert.equal(newAdminRes.data.user.role, 'admin');
    const coAdminId = newAdminRes.data.user.id;

    // Newly minted Admin can sign in via /api/auth/login
    const coAdminClient = createSessionClient();
    const coAdminLogin = await coAdminClient.request('/api/auth/login', {
      method: 'POST',
      body: { email: newAdminEmail, password: 'AdminPass123!' },
    });
    assert.equal(coAdminLogin.status, 200);
    assert.equal(coAdminLogin.data.user.role, 'admin');

    // Admin cannot delete or demote themselves
    const selfDelete = await coAdminClient.request(`/api/auth/users/${coAdminId}`, {
      method: 'DELETE',
    });
    assert.equal(selfDelete.status, 409);

    const selfDemote = await coAdminClient.request(`/api/auth/users/${coAdminId}/role`, {
      method: 'PATCH',
      body: { role: 'attendee' },
    });
    assert.equal(selfDemote.status, 409);

    // 4. Admin creates Exhibitor + assigns booth + deletes Exhibitor -> releases booth & downgrades login
    const tempExhEmail = `temp.exh.${Date.now()}@bots.io`;
    const tempUserRes = await adminClient.request('/api/auth/users', {
      method: 'POST',
      body: {
        name: 'Temp Exhibitor User',
        email: tempExhEmail,
        password: 'ExhPass123!',
        role: 'exhibitor',
        company: 'Temp Bots LLC',
      },
    });
    assert.equal(tempUserRes.status, 201);

    const tempExhRes = await adminClient.request('/api/exhibitors', {
      method: 'POST',
      body: {
        company: 'Temp Bots LLC',
        email: tempExhEmail,
        status: 'approved',
      },
    });
    assert.equal(tempExhRes.status, 201);
    const tempExhId = tempExhRes.data.data._id;

    const availList = (await anonClient.request('/api/booths')).data.data;
    const slot = availList.find((b) => b.status === 'available');
    assert.ok(slot);

    await adminClient.request(`/api/booths/${slot._id}/assign`, {
      method: 'POST',
      body: { companyName: 'Temp Bots LLC', hall: slot.hall },
    });
    await adminClient.request(`/api/exhibitors/${tempExhId}`, {
      method: 'PATCH',
      body: { floorPlanId: slot.boothNumber, booth: `${slot.hall} • Booth ${slot.boothNumber}` },
    });

    const delExhRes = await adminClient.request(`/api/exhibitors/${tempExhId}`, {
      method: 'DELETE',
    });
    assert.equal(delExhRes.status, 200);

    const afterDelBooth = (await anonClient.request('/api/booths')).data.data.find((b) => b._id === slot._id);
    assert.equal(afterDelBooth.status, 'available');

    // Clean up newly created accounts
    const delTempUser = await adminClient.request(`/api/auth/users/${tempUserRes.data.user.id}`, {
      method: 'DELETE',
    });
    assert.equal(delTempUser.status, 200);

    const delCoAdmin = await adminClient.request(`/api/auth/users/${coAdminId}`, {
      method: 'DELETE',
    });
    assert.equal(delCoAdmin.status, 200);

    // Deleted co-admin session is immediately invalidated
    const staleCoAdminMe = await coAdminClient.request('/api/auth/me');
    assert.equal(staleCoAdminMe.status, 401);
  });

  it('serves distinct floor plans, prefixes, pricing, and bookings across Halls A, B, C, and D', async () => {
    const hallA = await anonClient.request(`/api/booths?hall=${encodeURIComponent('Hall A (Robotics)')}`);
    const hallB = await anonClient.request(`/api/booths?hall=${encodeURIComponent('Hall B (Autonomous Mobility)')}`);
    const hallC = await anonClient.request(`/api/booths?hall=${encodeURIComponent('Hall C (Edge AI)')}`);
    const hallD = await anonClient.request(`/api/booths?hall=${encodeURIComponent('Hall D (Innovation & Mixed Tech)')}`);

    assert.equal(hallA.status, 200);
    assert.equal(hallB.status, 200);
    assert.equal(hallC.status, 200);
    assert.equal(hallD.status, 200);
    assert.equal(hallA.data.count, 48);
    assert.equal(hallB.data.count, 48);
    assert.equal(hallC.data.count, 48);
    assert.equal(hallD.data.count, 48);

    assert.ok(hallA.data.data.every((b) => b.boothNumber.startsWith('A-')));
    assert.ok(hallB.data.data.every((b) => b.boothNumber.startsWith('B-')));
    assert.ok(hallC.data.data.every((b) => b.boothNumber.startsWith('C-')));
    assert.ok(hallD.data.data.every((b) => b.boothNumber.startsWith('D-')));

    const b04 = hallB.data.data.find((b) => b.boothNumber === 'B-04');
    const c02 = hallC.data.data.find((b) => b.boothNumber === 'C-02');
    assert.equal(b04.bookedCompany, 'KUKA Robotics AG');
    assert.equal(c02.bookedCompany, 'Tenstorrent Silicon');
    assert.notEqual(b04.price, c02.price);
  });

  it('allows Admin to create, update, release, and delete floor plan booths while blocking non-admins', async () => {
    const hallName = 'Hall A (Robotics)';
    const boothPayload = {
      hall: hallName,
      boothNumber: 'A-49',
      type: 'corner',
      price: 7400,
      power: '60A 208V Dedicated',
      dimensions: '15ft x 15ft (225 sq ft)',
    };

    // Non-admin blocked from creating a booth
    const exhCreateRes = await exhibitorClient.request('/api/booths', {
      method: 'POST',
      body: boothPayload,
    });
    assert.equal(exhCreateRes.status, 403);

    // Admin creates Booth A-49
    const createRes = await adminClient.request('/api/booths', {
      method: 'POST',
      body: boothPayload,
    });
    assert.equal(createRes.status, 201);
    const createdBooth = createRes.data.data;
    assert.equal(createdBooth.boothNumber, 'A-49');
    assert.equal(createdBooth.price, 7400);

    // Duplicate booth number in same hall rejected
    const dupRes = await adminClient.request('/api/booths', {
      method: 'POST',
      body: boothPayload,
    });
    assert.equal(dupRes.status, 409);

    // Non-admin blocked from updating booth specs
    const exhPatchRes = await exhibitorClient.request(`/api/booths/${createdBooth._id}`, {
      method: 'PATCH',
      body: { price: 100 },
    });
    assert.equal(exhPatchRes.status, 403);

    // Admin updates Booth A-49 tier, price, and power
    const updateRes = await adminClient.request(`/api/booths/${createdBooth._id}`, {
      method: 'PATCH',
      body: { type: 'island', price: 13200, power: '100A 3-Phase Optical' },
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.data.data.type, 'island');
    assert.equal(updateRes.data.data.price, 13200);

    // Reserve booth and verify deletion is blocked until released
    const reserveRes = await adminClient.request(`/api/booths/${createdBooth._id}/reserve`, {
      method: 'POST',
      body: { companyName: 'Quantum Test Rig', hall: hallName },
    });
    assert.equal(reserveRes.status, 200);
    assert.equal(reserveRes.data.data.status, 'booked');

    const blockedDeleteRes = await adminClient.request(`/api/booths/${createdBooth._id}`, {
      method: 'DELETE',
    });
    assert.equal(blockedDeleteRes.status, 409);

    // Admin releases booked booth back to available
    const releaseRes = await adminClient.request(`/api/booths/${createdBooth._id}/release`, {
      method: 'POST',
      body: { hall: hallName },
    });
    assert.equal(releaseRes.status, 200);
    assert.equal(releaseRes.data.data.status, 'available');

    // Non-admin blocked from deleting booth
    const exhDelRes = await exhibitorClient.request(`/api/booths/${createdBooth._id}`, {
      method: 'DELETE',
    });
    assert.equal(exhDelRes.status, 403);

    // Admin deletes now-available Booth A-49
    const delRes = await adminClient.request(`/api/booths/${createdBooth._id}`, {
      method: 'DELETE',
    });
    assert.equal(delRes.status, 200);
  });

  it('rotates Groq API keys automatically when earlier keys are exhausted or invalid, and serves /api/chat', async () => {
    resetGroqKeyCooldowns();

    // Unit-level multi-key exhaustion failover test (Key 1 -> 429, Key 2 -> 401, Key 3 -> 200)
    const attemptedAuthHeaders = [];
    const mockFetch = async (_url, init = {}) => {
      const auth = init.headers?.Authorization || '';
      attemptedAuthHeaders.push(auth);
      if (auth.includes('key_1')) {
        return {
          ok: false,
          status: 429,
          headers: new Map([['retry-after', '60']]),
          text: async () => JSON.stringify({ error: { message: 'Rate limit exceeded' } }),
        };
      }
      if (auth.includes('key_2')) {
        return {
          ok: false,
          status: 401,
          headers: new Map(),
          text: async () => JSON.stringify({ error: { message: 'Invalid API Key' } }),
        };
      }
      return {
        ok: true,
        status: 200,
        headers: new Map(),
        text: async () =>
          JSON.stringify({
            model: 'openai/gpt-oss-20b',
            choices: [{ message: { role: 'assistant', content: 'Hall A, Hall B, and Hall C have booths.' } }],
          }),
      };
    };

    const failoverResult = await sendWithGroqFailover({
      messages: [{ role: 'user', content: 'Which halls are available?' }],
      keys: ['gsk_test_key_1', 'gsk_test_key_2', 'gsk_test_key_3'],
      models: ['openai/gpt-oss-20b'],
      fetchImpl: mockFetch,
    });
    assert.equal(failoverResult.ok, true);
    assert.equal(failoverResult.keySlot, 3);
    assert.equal(failoverResult.failovers, 2);
    assert.equal(attemptedAuthHeaders.length, 3);
    assert.ok(failoverResult.reply.includes('Hall A'));

    // Next call immediately skips cooled-down keys 1 & 2 and hits key 3 first
    attemptedAuthHeaders.length = 0;
    const cachedSkipResult = await sendWithGroqFailover({
      messages: [{ role: 'user', content: 'Check Booth pricing' }],
      keys: ['gsk_test_key_1', 'gsk_test_key_2', 'gsk_test_key_3'],
      models: ['openai/gpt-oss-20b'],
      fetchImpl: mockFetch,
    });
    assert.equal(cachedSkipResult.ok, true);
    assert.equal(cachedSkipResult.keySlot, 3);
    assert.equal(attemptedAuthHeaders.length, 1);

    resetGroqKeyCooldowns();

    // API validation + response test on /api/chat
    const emptyChatRes = await anonClient.request('/api/chat', {
      method: 'POST',
      body: { messages: [] },
    });
    assert.equal(emptyChatRes.status, 400);

    const chatRes = await anonClient.request('/api/chat', {
      method: 'POST',
      body: {
        messages: [{ role: 'user', content: 'What halls have booths in EventSphere?' }],
        currentPath: '/floor-plan',
      },
    });
    assert.equal(chatRes.status, 200);
    assert.equal(chatRes.data.success, true);
    assert.ok(typeof chatRes.data.reply === 'string' && chatRes.data.reply.length > 10);
  });

  it('initiates real Google/GitHub OAuth 2.0 redirects with anti-CSRF nonce and verifies callback exchange', async () => {
    const prevGoogleId = process.env.GOOGLE_CLIENT_ID;
    const prevGoogleSecret = process.env.GOOGLE_CLIENT_SECRET;
    const prevGithubId = process.env.GITHUB_CLIENT_ID;
    const prevGithubSecret = process.env.GITHUB_CLIENT_SECRET;

    try {
      process.env.GOOGLE_CLIENT_ID = 'google-test-client-id.apps.googleusercontent.com';
      process.env.GOOGLE_CLIENT_SECRET = 'google-test-client-secret';
      process.env.GITHUB_CLIENT_ID = 'github-test-client-id';
      process.env.GITHUB_CLIENT_SECRET = 'github-test-client-secret';

      const statusRes = await fetch(`${baseUrl}/api/auth/oauth/providers`);
      const statusData = await statusRes.json();
      assert.equal(statusRes.status, 200);
      assert.equal(statusData.providers.google, true);
      assert.equal(statusData.providers.github, true);

      // Start Google OAuth with an untrusted origin attempt -> must coerce to allowlisted origin
      const googleStartRes = await fetch(
        `${baseUrl}/api/auth/oauth/google/start?role=admin&origin=${encodeURIComponent('https://evil.attacker.test')}`,
        { redirect: 'manual' }
      );
      assert.equal(googleStartRes.status, 302);
      const googleLoc = new URL(googleStartRes.headers.get('location'));
      assert.equal(googleLoc.origin, 'https://accounts.google.com');
      assert.equal(googleLoc.searchParams.get('client_id'), process.env.GOOGLE_CLIENT_ID);
      assert.ok(googleLoc.searchParams.get('state'));

      const setCookies = googleStartRes.headers.getSetCookie?.() || [];
      const nonceCookieRaw = setCookies.find((c) => c.startsWith('eventsphere_oauth_nonce='));
      assert.ok(nonceCookieRaw);
      const nonceValue = nonceCookieRaw.split(';')[0].split('=')[1];

      // Start GitHub OAuth under simulated Vercel deployment host header -> must resolve to production alias
      const prevVercel = process.env.VERCEL;
      const prevProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
      process.env.VERCEL = '1';
      process.env.VERCEL_PROJECT_PRODUCTION_URL = 'eventspheremanagement-iota.vercel.app';
      const ghStartRes = await fetch(
        `${baseUrl}/api/auth/oauth/github/start?role=attendee&origin=${encodeURIComponent('https://eventspheremanagement-iota.vercel.app')}`,
        {
          redirect: 'manual',
          headers: { 'x-forwarded-host': 'eventspheremanagement-j0k3pow1u-humaam.vercel.app' },
        }
      );
      if (prevVercel === undefined) delete process.env.VERCEL;
      else process.env.VERCEL = prevVercel;
      if (prevProdUrl === undefined) delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
      else process.env.VERCEL_PROJECT_PRODUCTION_URL = prevProdUrl;

      assert.equal(ghStartRes.status, 302);
      const ghLoc = new URL(ghStartRes.headers.get('location'));
      assert.equal(ghLoc.origin, 'https://github.com');
      assert.equal(ghLoc.searchParams.get('client_id'), process.env.GITHUB_CLIENT_ID);
      assert.equal(
        ghLoc.searchParams.get('redirect_uri'),
        'https://eventspheremanagement-iota.vercel.app/api/auth/oauth/github/callback'
      );

      // Mismatched nonce cookie must fail cleanly with oauth_error redirect
      let redirectedTo = '';
      const badReq = {
        params: { provider: 'google' },
        query: { code: 'auth_code_123', state: googleLoc.searchParams.get('state') },
        cookies: { eventsphere_oauth_nonce: 'tampered_nonce' },
        protocol: 'http',
        get: (h) => (h.toLowerCase() === 'host' ? new URL(baseUrl).host : ''),
      };
      const makeMockRes = () => {
        const headers = {};
        const cookies = {};
        const cleared = [];
        return {
          headers,
          cookies,
          cleared,
          redirectUrl: '',
          statusCode: 200,
          cookie(name, val, opts) {
            cookies[name] = { val, opts };
          },
          clearCookie(name) {
            cleared.push(name);
          },
          redirect(arg1, arg2) {
            if (typeof arg1 === 'number') {
              this.statusCode = arg1;
              this.redirectUrl = arg2;
            } else {
              this.statusCode = 302;
              this.redirectUrl = arg1;
            }
            redirectedTo = this.redirectUrl;
          },
        };
      };

      const badRes = makeMockRes();
      await handleOAuthCallback(badReq, badRes);
      assert.ok(badRes.redirectUrl.includes('/?oauth_error='));

      // Valid Google callback provisions attendee user (never admin even if requested) & issues session cookie
      const validReq = {
        params: { provider: 'google' },
        query: { code: 'google_valid_code', state: googleLoc.searchParams.get('state') },
        cookies: { eventsphere_oauth_nonce: nonceValue },
        protocol: 'http',
        get: (h) => (h.toLowerCase() === 'host' ? new URL(baseUrl).host : ''),
      };
      const validRes = makeMockRes();
      await handleOAuthCallback(validReq, validRes, {
        fetchImpl: async (url) => {
          if (String(url).includes('oauth2.googleapis.com/token')) {
            return { ok: true, json: async () => ({ access_token: 'g_tok_123' }) };
          }
          if (String(url).includes('openidconnect.googleapis.com/v1/userinfo')) {
            return {
              ok: true,
              json: async () => ({
                email: 'oauth.real.user@gmail.com',
                email_verified: true,
                name: 'Real Google User',
                picture: 'https://lh3.googleusercontent.com/a/avatar-test',
              }),
            };
          }
          return { ok: false, json: async () => ({}) };
        },
      });
      assert.equal(validRes.statusCode, 302);
      const validRedirect = new URL(validRes.redirectUrl);
      assert.equal(validRedirect.origin, 'http://localhost:5173');
      assert.equal(validRedirect.pathname, '/');
      assert.equal(validRedirect.searchParams.get('oauth_next'), '/dashboard/attendee');
      assert.equal(validRedirect.searchParams.get('oauth_avatar'), '1');
      assert.equal(validRedirect.searchParams.get('oauth_provider'), 'google');
      assert.ok(validRes.cookies.eventsphere_session?.val);
      assert.ok(validRes.cookies.eventsphere_csrf?.val);
      assert.ok(!redirectedTo.includes('evil.attacker.test'));
    } finally {
      if (prevGoogleId === undefined) delete process.env.GOOGLE_CLIENT_ID;
      else process.env.GOOGLE_CLIENT_ID = prevGoogleId;
      if (prevGoogleSecret === undefined) delete process.env.GOOGLE_CLIENT_SECRET;
      else process.env.GOOGLE_CLIENT_SECRET = prevGoogleSecret;
      if (prevGithubId === undefined) delete process.env.GITHUB_CLIENT_ID;
      else process.env.GITHUB_CLIENT_ID = prevGithubId;
      if (prevGithubSecret === undefined) delete process.env.GITHUB_CLIENT_SECRET;
      else process.env.GITHUB_CLIENT_SECRET = prevGithubSecret;
    }
  });

  it('deduplicates concurrent connectDB attempts and reconnects cleanly after idle disconnect', async () => {
    let connectCalls = 0;
    let seedCalls = 0;
    let resolveConnect;

    const mockMongoose = {
      connection: { readyState: 0, host: 'mock-atlas', name: 'eventsphere' },
      async connect() {
        connectCalls += 1;
        await new Promise((resolve) => {
          resolveConnect = resolve;
        });
        mockMongoose.connection.readyState = 1;
        return mockMongoose;
      },
    };
    const mockSeed = async () => {
      seedCalls += 1;
    };

    // Concurrent requests while disconnected should share one connect() call
    const p1 = connectDB({ mongooseClient: mockMongoose, seedFn: mockSeed });
    const p2 = connectDB({ mongooseClient: mockMongoose, seedFn: mockSeed });
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(connectCalls, 1);
    resolveConnect();

    const [conn1, conn2] = await Promise.all([p1, p2]);
    assert.equal(conn1.readyState, 1);
    assert.equal(conn2.readyState, 1);
    assert.equal(seedCalls, 1);

    // Connected fast-path should not reconnect
    await connectDB({ mongooseClient: mockMongoose, seedFn: mockSeed });
    assert.equal(connectCalls, 1);

    // Simulate serverless idle socket drop (readyState resets to 0) -> must reconnect cleanly
    mockMongoose.connection.readyState = 0;
    const p3 = connectDB({ mongooseClient: mockMongoose, seedFn: mockSeed });
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(connectCalls, 2);
    resolveConnect();
    const conn3 = await p3;
    assert.equal(conn3.readyState, 1);
    assert.equal(seedCalls, 1);
  });

  it('declares secondary query indexes on core Mongoose models for fast lookups', async () => {
    const [
      { default: Exhibitor },
      { default: Registration },
      { default: Ticket },
      { default: Lead },
      { default: Meeting },
      { default: Schedule },
    ] = await Promise.all([
      import('../models/Exhibitor.js'),
      import('../models/Registration.js'),
      import('../models/Ticket.js'),
      import('../models/Lead.js'),
      import('../models/Meeting.js'),
      import('../models/Schedule.js'),
    ]);

    for (const Model of [Exhibitor, Registration, Ticket, Lead, Meeting, Schedule]) {
      assert.ok(Model.schema.indexes().length >= 2, `${Model.modelName} should define query indexes`);
    }
  });

  it('prevents non-admin attendees from self-minting VIP passes directly', async () => {
    const attendeeVipAttempt = await attendeeClient.request('/api/registrations', {
      method: 'POST',
      body: { expoId: 'expo-robotics-2026', passType: 'vip' },
    });
    assert.equal(attendeeVipAttempt.status, 201);
    assert.equal(attendeeVipAttempt.data.data.passType, 'general');

    const adminVipIssue = await adminClient.request('/api/registrations', {
      method: 'POST',
      body: { expoId: 'expo-robotics-2026', passType: 'vip' },
    });
    assert.equal(adminVipIssue.status, 201);
    assert.equal(adminVipIssue.data.data.passType, 'vip');
  });

  it('builds EventSphere-themed SMTP HTML emails safely and dispatches welcome/recovery mails', async () => {
    const {
      buildWelcomeEmail,
      buildPasswordResetEmail,
      sendWelcomeEmail,
      sendPasswordResetEmail,
      sendPasswordChangedEmail,
    } = await import('../utils/mailer.js');

    const welcomeTpl = buildWelcomeEmail({
      name: '<script>alert(1)</script> Kai Ro',
      role: 'attendee',
      provider: 'google',
      badgePassId: 'PASS-461046',
    });
    assert.ok(welcomeTpl.html.includes('#1f2319'));
    assert.ok(welcomeTpl.html.includes('#282c20'));
    assert.ok(welcomeTpl.html.includes('#d2ff00'));
    assert.ok(!welcomeTpl.html.includes('<script>'));
    assert.ok(welcomeTpl.html.includes('&lt;script&gt;'));
    assert.ok(welcomeTpl.html.includes('#PASS-461046'));

    const resetTpl = buildPasswordResetEmail({ name: 'Kai Ro', resetCode: '482913' });
    assert.ok(resetTpl.html.includes('482913'));
    assert.ok(resetTpl.html.includes('#d2ff00'));

    const sent = [];
    const fakeTransporter = {
      async sendMail(msg) {
        sent.push(msg);
      },
    };
    const envStub = { SMTP_USER: 'security@eventsphere.io', SMTP_FROM: 'EventSphere <no-reply@eventsphere.io>' };

    assert.equal(
      await sendWelcomeEmail(
        { to: 'kai@example.com', name: 'Kai Ro', role: 'attendee', provider: 'local', badgePassId: 'PASS-99' },
        { env: envStub, transporter: fakeTransporter }
      ),
      true
    );
    assert.equal(
      await sendPasswordResetEmail(
        { to: 'kai@example.com', name: 'Kai Ro', resetCode: '482913' },
        { env: envStub, transporter: fakeTransporter }
      ),
      true
    );
    assert.equal(
      await sendPasswordChangedEmail(
        { to: 'kai@example.com', name: 'Kai Ro' },
        { env: envStub, transporter: fakeTransporter }
      ),
      true
    );
    assert.equal(sent.length, 3);
    assert.equal(sent[0].to, 'kai@example.com');
    assert.ok(sent[1].subject.includes('Password Reset'));
    assert.ok(sent[2].subject.includes('Password Updated'));
  });

  it('verifies real badge passes without leaking PII and restricts check-in mutations', async () => {
    // Public lookup of existing seeded QR seed returns pass metadata without private name/email
    const publicLookup = await anonClient.request('/api/registrations/verify-pass', {
      method: 'POST',
      body: { code: '0x9E7F4A2B' },
    });
    assert.equal(publicLookup.status, 200);
    assert.equal(publicLookup.data.valid, true);
    assert.equal(publicLookup.data.data.passType, 'vip');
    assert.equal(publicLookup.data.data.holderName, undefined);
    assert.equal(publicLookup.data.data.email, undefined);

    // Public lookup of demo exhibitor badgePassId works cleanly (# prefix normalized)
    const badgeLookup = await anonClient.request('/api/registrations/verify-pass', {
      method: 'POST',
      body: { code: '#EXH-772104' },
    });
    assert.equal(badgeLookup.status, 200);
    assert.equal(badgeLookup.data.valid, true);
    assert.equal(badgeLookup.data.data.passType, 'exhibitor');

    // Unknown code returns 404
    const missingLookup = await anonClient.request('/api/registrations/verify-pass', {
      method: 'POST',
      body: { code: 'DOES-NOT-EXIST-999' },
    });
    assert.equal(missingLookup.status, 404);
    assert.equal(missingLookup.data.valid, false);

    // Unauthenticated check-in mutation is rejected with 401
    const unauthCheckIn = await anonClient.request('/api/registrations/verify-pass', {
      method: 'POST',
      body: { code: 'EXH-772104', checkIn: true, gate: 'Gate-01' },
    });
    assert.equal(unauthCheckIn.status, 401);

    // Non-owner exhibitor cannot check in someone else's VIP pass (returns 403)
    const otherCheckIn = await exhibitorClient.request('/api/registrations/verify-pass', {
      method: 'POST',
      body: { code: 'VIP-948210', checkIn: true, gate: 'Gate-01' },
    });
    assert.equal(otherCheckIn.status, 403);

    // Admin/Organizer can check in a pass and persist status + gateUsed
    const adminCheckIn = await adminClient.request('/api/registrations/verify-pass', {
      method: 'POST',
      body: { code: 'EXH-772104', checkIn: true, gate: 'Gate-02 (VIP East)' },
    });
    assert.equal(adminCheckIn.status, 200);
    assert.equal(adminCheckIn.data.data.checkInStatus, true);
    assert.equal(adminCheckIn.data.data.gateUsed, 'Gate-02 (VIP East)');
    assert.ok(adminCheckIn.data.data.holderName);
  });

  it('supports signed-in attendee applying to become an exhibitor, mandatory admin rejection reason, resubmit, and role promotion on approval', async () => {
    const applicantClient = createSessionClient();
    const signupRes = await applicantClient.request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Tariq Mansoor',
        email: `tariq.applicant.${Date.now()}@hyperion-ai.test`,
        password: 'Password123!',
        role: 'attendee',
        company: 'Hyperion Autonomy Labs',
      },
    });
    assert.equal(signupRes.status, 201);
    assert.equal(signupRes.data.user.role, 'attendee');

    // Unauthenticated call is blocked (401)
    const unauthApply = await anonClient.request('/api/exhibitors/apply', {
      method: 'POST',
      body: { company: 'Ghost Robotics Co' },
    });
    assert.equal(unauthApply.status, 401);

    // Incomplete compulsory application fails (400)
    const missingFieldsRes = await applicantClient.request('/api/exhibitors/apply', {
      method: 'POST',
      body: { company: 'Hyperion Autonomy Labs', description: 'Too short' },
    });
    assert.equal(missingFieldsRes.status, 400);

    // Valid compulsory application succeeds (201 pending)
    const validApply = await applicantClient.request('/api/exhibitors/apply', {
      method: 'POST',
      body: {
        company: 'Hyperion Autonomy Labs',
        contact: 'Tariq Mansoor',
        email: signupRes.data.user.email,
        category: 'Autonomous Mobility',
        hall: 'Hall B (Autonomous Mobility)',
        tier: 'Gold Pavilion',
        city: 'Austin, TX',
        country: 'United States',
        products: ['Hyperion AMR Fleet Controller', 'VisionDock LIDAR Array'],
        description:
          'We showcase autonomous warehouse fulfillment robots with real-time fleet orchestration and sub-cm spatial mapping.',
        website: 'https://hyperion-ai.test',
        complianceAccepted: true,
      },
    });
    assert.equal(validApply.status, 201);
    assert.equal(validApply.data.data.status, 'pending');
    const appId = validApply.data.data._id;

    // Duplicate pending submission from same user is blocked (409)
    const dupApply = await applicantClient.request('/api/exhibitors/apply', {
      method: 'POST',
      body: {
        company: 'Hyperion Autonomy Labs',
        contact: 'Tariq Mansoor',
        email: signupRes.data.user.email,
        category: 'Autonomous Mobility',
        hall: 'Hall B (Autonomous Mobility)',
        tier: 'Gold Pavilion',
        city: 'Austin, TX',
        country: 'United States',
        products: ['Hyperion AMR'],
        description: 'Duplicate submission while pending review should be blocked cleanly.',
      },
    });
    assert.equal(dupApply.status, 409);

    // Admin rejection without a reason is rejected (400)
    const rejectMissingReason = await adminClient.request(`/api/exhibitors/${appId}`, {
      method: 'PATCH',
      body: { status: 'rejected', rejectionReason: 'no' },
    });
    assert.equal(rejectMissingReason.status, 400);

    // Admin rejection WITH reason succeeds (200) and applicant can read exact reason via /mine
    const rejectWithReason = await adminClient.request(`/api/exhibitors/${appId}`, {
      method: 'PATCH',
      body: {
        status: 'rejected',
        rejectionReason: 'Please include NEMA safety certifications and updated booth power requirements.',
      },
    });
    assert.equal(rejectWithReason.status, 200);
    assert.equal(rejectWithReason.data.data.status, 'rejected');

    const mineRejected = await applicantClient.request('/api/exhibitors/mine');
    assert.equal(mineRejected.status, 200);
    assert.equal(mineRejected.data.data.status, 'rejected');
    assert.ok(mineRejected.data.data.rejectionReason.includes('NEMA safety certifications'));

    // Applicant revises and resubmits (200 pending, clears rejectionReason)
    const resubmitRes = await applicantClient.request('/api/exhibitors/apply', {
      method: 'POST',
      body: {
        company: 'Hyperion Autonomy Labs',
        contact: 'Tariq Mansoor',
        email: signupRes.data.user.email,
        category: 'Autonomous Mobility',
        hall: 'Hall B (Autonomous Mobility)',
        tier: 'Gold Pavilion',
        city: 'Austin, TX',
        country: 'United States',
        products: ['Hyperion AMR Fleet Controller', 'NEMA-4X Certified LIDAR Pod'],
        description:
          'Updated showcase including UL-3100 and NEMA-4X certified industrial AMR robotics units for Hall B live demonstrations.',
      },
    });
    assert.equal(resubmitRes.status, 200);
    assert.equal(resubmitRes.data.data.status, 'pending');
    assert.equal(resubmitRes.data.data.rejectionReason, '');

    // Admin approves -> promotes user role from attendee to exhibitor automatically
    const approveRes = await adminClient.request(`/api/exhibitors/${appId}`, {
      method: 'PATCH',
      body: { status: 'approved' },
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.data.data.status, 'approved');

    const meAfterApprove = await applicantClient.request('/api/auth/me');
    assert.equal(meAfterApprove.status, 200);
    assert.equal(meAfterApprove.data.user.role, 'exhibitor');

    // Enforces hall lock: applicant approved for Hall B cannot hold or reserve in Hall A or Hall D
    const hallABooths = await anonClient.request(`/api/booths?hall=${encodeURIComponent('Hall A (Robotics)')}`);
    const openHallA = hallABooths.data.data.find((b) => b.status === 'available');
    assert.ok(openHallA);

    const wrongHallHold = await applicantClient.request(`/api/booths/${openHallA._id}/hold`, {
      method: 'POST',
      body: { hall: 'Hall A (Robotics)' },
    });
    assert.equal(wrongHallHold.status, 403);

    const wrongHallReserve = await applicantClient.request(`/api/booths/${openHallA._id}/reserve`, {
      method: 'POST',
      body: { hall: 'Hall A (Robotics)' },
    });
    assert.equal(wrongHallReserve.status, 403);

    // Allowed to reserve an available booth inside their assigned hall (Hall B)
    const hallBBooths = await anonClient.request(`/api/booths?hall=${encodeURIComponent('Hall B (Autonomous Mobility)')}`);
    const openHallB = hallBBooths.data.data.filter((b) => b.status === 'available');
    assert.ok(openHallB.length >= 2);

    const rightHallReserve = await applicantClient.request(`/api/booths/${openHallB[0]._id}/reserve`, {
      method: 'POST',
      body: { hall: 'Hall B (Autonomous Mobility)' },
    });
    assert.equal(rightHallReserve.status, 200);

    // Blocked from reserving a second booth once allocated
    const secondBoothAttempt = await applicantClient.request(`/api/booths/${openHallB[1]._id}/reserve`, {
      method: 'POST',
      body: { hall: 'Hall B (Autonomous Mobility)' },
    });
    assert.equal(secondBoothAttempt.status, 409);
  });
});
