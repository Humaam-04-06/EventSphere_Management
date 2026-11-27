import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';

const { server } = await import('../server.js');

let baseUrl = '';

const apiCall = async (endpoint, { method = 'GET', token = null, body = null } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${endpoint}`, {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  return { status: res.status, data };
};

describe('EventSphere Management OS API & RBAC Suite', () => {
  let attendeeToken = '';
  let exhibitorToken = '';
  let secondExhibitorToken = '';
  let adminToken = '';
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

  it('returns online health telemetry', async () => {
    const { status, data } = await apiCall('/api/health');
    assert.equal(status, 200);
    assert.equal(data.status, 'online');
  });

  it('registers users, enforces password validation, and blocks bad passwords', async () => {
    const shortPw = await apiCall('/api/auth/register', {
      method: 'POST',
      body: { name: 'Short Pw', email: 'short@test.io', password: '123', role: 'attendee' },
    });
    assert.equal(shortPw.status, 400);

    const attendeeRes = await apiCall('/api/auth/register', {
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
    assert.ok(attendeeRes.data.token);
    attendeeToken = attendeeRes.data.token;

    const badLogin = await apiCall('/api/auth/login', {
      method: 'POST',
      body: { email: 'test.attendee@eventsphere.test', password: 'WrongPassword!' },
    });
    assert.equal(badLogin.status, 401);

    const exhRes = await apiCall('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Exhibitor',
        email: 'test.exhibitor@acme-robotics.test',
        password: 'Password123!',
        role: 'exhibitor',
        company: 'Acme Robotics',
      },
    });
    assert.equal(exhRes.status, 201);
    exhibitorToken = exhRes.data.token;

    const exh2Res = await apiCall('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Competitor Exhibitor',
        email: 'rival@rival-robotics.test',
        password: 'Password123!',
        role: 'exhibitor',
        company: 'Rival Robotics',
      },
    });
    assert.equal(exh2Res.status, 201);
    secondExhibitorToken = exh2Res.data.token;

    const adminLogin = await apiCall('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@eventsphere.io', password: 'adminPassword123!' },
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.data.token;
  });

  it('uploads, persists, validates, and removes user avatar images', async () => {
    const unauth = await apiCall('/api/auth/profile', {
      method: 'PATCH',
      body: { profileImage: TINY_PNG_DATA_URL },
    });
    assert.equal(unauth.status, 401);

    const invalidMime = await apiCall('/api/auth/profile', {
      method: 'PATCH',
      token: attendeeToken,
      body: { profileImage: 'javascript:alert(1)' },
    });
    assert.equal(invalidMime.status, 400);

    const uploadRes = await apiCall('/api/auth/profile', {
      method: 'PATCH',
      token: attendeeToken,
      body: { profileImage: TINY_PNG_DATA_URL },
    });
    assert.equal(uploadRes.status, 200);
    assert.equal(uploadRes.data.user.profileImage, TINY_PNG_DATA_URL);

    const meRes = await apiCall('/api/auth/me', { token: attendeeToken });
    assert.equal(meRes.status, 200);
    assert.equal(meRes.data.user.profileImage, TINY_PNG_DATA_URL);

    const removeRes = await apiCall('/api/auth/profile', {
      method: 'PATCH',
      token: attendeeToken,
      body: { profileImage: '' },
    });
    assert.equal(removeRes.status, 200);
    assert.equal(removeRes.data.user.profileImage, '');
  });

  it('enforces RBAC on protected endpoints and prevents self-approval', async () => {
    const unauthHold = await apiCall('/api/booths/A-10/hold', {
      method: 'POST',
      body: { company: 'Ghost Co' },
    });
    assert.equal(unauthHold.status, 401);

    const attendeeCreateExpo = await apiCall('/api/expos', {
      method: 'POST',
      token: attendeeToken,
      body: { title: 'Unauthorized Expo', venue: 'Nowhere' },
    });
    assert.equal(attendeeCreateExpo.status, 403);

    const attendeeAnalytics = await apiCall('/api/expos/analytics', { token: attendeeToken });
    assert.equal(attendeeAnalytics.status, 403);

    const applyRes = await apiCall('/api/exhibitors', {
      method: 'POST',
      token: exhibitorToken,
      body: {
        company: 'Acme Robotics',
        category: 'Robotics & AI',
        products: ['Acme Arm V1'],
        tagline: 'Modular warehouse manipulation',
      },
    });
    assert.equal(applyRes.status, 201);
    assert.equal(applyRes.data.data.status, 'pending');
    createdExhibitorId = applyRes.data.data._id;

    // Non-admin cannot self-approve their application
    const selfApprove = await apiCall(`/api/exhibitors/${createdExhibitorId}`, {
      method: 'PATCH',
      token: exhibitorToken,
      body: { status: 'approved', tagline: 'Updated showcase overview' },
    });
    assert.equal(selfApprove.status, 200);
    assert.equal(selfApprove.data.data.status, 'pending');
    assert.equal(selfApprove.data.data.tagline, 'Updated showcase overview');

    // Competitor exhibitor cannot modify Acme Robotics' record
    const crossTenantEdit = await apiCall(`/api/exhibitors/${createdExhibitorId}`, {
      method: 'PATCH',
      token: secondExhibitorToken,
      body: { tagline: 'Tampered' },
    });
    assert.equal(crossTenantEdit.status, 403);
  });

  it('prevents concurrent booth double-booking via mutex hold locks', async () => {
    const boothsRes = await apiCall('/api/booths');
    assert.equal(boothsRes.status, 200);
    const availableBooth = boothsRes.data.data.find((b) => b.status === 'available');
    assert.ok(availableBooth, 'Expected an available booth in store');

    const hold1 = await apiCall(`/api/booths/${availableBooth._id}/hold`, {
      method: 'POST',
      token: exhibitorToken,
      body: { company: 'Acme Robotics' },
    });
    assert.equal(hold1.status, 200);
    assert.equal(hold1.data.data.status, 'held');

    const hold2 = await apiCall(`/api/booths/${availableBooth._id}/hold`, {
      method: 'POST',
      token: secondExhibitorToken,
      body: { company: 'Rival Robotics' },
    });
    assert.equal(hold2.status, 409);
  });

  it('supports Admin expo/schedule CRUD, exhibitor approval, tickets, and live analytics', async () => {
    const approveRes = await apiCall(`/api/exhibitors/${createdExhibitorId}`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'approved', booth: 'Hall A • Booth A-20' },
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.data.data.status, 'approved');

    const expoCreate = await apiCall('/api/expos', {
      method: 'POST',
      token: adminToken,
      body: { title: 'Test Robotics Expo', venue: 'Moscone West', totalBooths: 120 },
    });
    assert.equal(expoCreate.status, 201);
    createdExpoId = expoCreate.data.data._id;

    const scheduleCreate = await apiCall('/api/schedules', {
      method: 'POST',
      token: adminToken,
      body: {
        title: 'AI Safety Keynote',
        speaker: 'Dr. Test Speaker',
        location: 'Hall A',
        capacity: 300,
      },
    });
    assert.equal(scheduleCreate.status, 201);
    createdScheduleId = scheduleCreate.data.data._id;

    const sessReg = await apiCall(`/api/schedules/${createdScheduleId}/register`, {
      method: 'POST',
      token: attendeeToken,
    });
    assert.equal(sessReg.status, 200);
    assert.equal(sessReg.data.data.registeredCount, 1);

    const tktCreate = await apiCall('/api/tickets', {
      method: 'POST',
      token: attendeeToken,
      body: { category: 'Event Feedback', rating: 5, subject: 'Great summit schedule!' },
    });
    assert.equal(tktCreate.status, 201);
    createdTicketId = tktCreate.data.data._id;

    const tktResolve = await apiCall(`/api/tickets/${createdTicketId}`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'resolved' },
    });
    assert.equal(tktResolve.status, 200);
    assert.equal(tktResolve.data.data.status, 'resolved');

    const analyticsRes = await apiCall('/api/expos/analytics', { token: adminToken });
    assert.equal(analyticsRes.status, 200);
    assert.ok(analyticsRes.data.data.totalExpos >= 1);
    assert.ok(analyticsRes.data.data.scheduleStats.totalSessions >= 1);

    const delSched = await apiCall(`/api/schedules/${createdScheduleId}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(delSched.status, 200);

    const delExpo = await apiCall(`/api/expos/${createdExpoId}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(delExpo.status, 200);
  });

  it('completes forgot-password and reset-password flow end-to-end', async () => {
    const forgot = await apiCall('/api/auth/forgot-password', {
      method: 'POST',
      body: { email: 'test.attendee@eventsphere.test' },
    });
    assert.equal(forgot.status, 200);
    assert.ok(forgot.data.previewCode);

    const reset = await apiCall('/api/auth/reset-password', {
      method: 'POST',
      body: {
        email: 'test.attendee@eventsphere.test',
        resetCode: forgot.data.previewCode,
        newPassword: 'UpdatedPassword99!',
      },
    });
    assert.equal(reset.status, 200);

    const loginNew = await apiCall('/api/auth/login', {
      method: 'POST',
      body: { email: 'test.attendee@eventsphere.test', password: 'UpdatedPassword99!' },
    });
    assert.equal(loginNew.status, 200);
    assert.ok(loginNew.data.token);
  });

  it('authenticates via social providers (Google, GitHub, OnlyFans) and rejects unsupported providers', async () => {
    const invalidProvider = await apiCall('/api/auth/oauth', {
      method: 'POST',
      body: { provider: 'myspace', email: 'test@myspace.io' },
    });
    assert.equal(invalidProvider.status, 400);

    for (const provider of ['google', 'github', 'onlyfans']) {
      const oauthRes = await apiCall('/api/auth/oauth', {
        method: 'POST',
        body: {
          provider,
          role: 'exhibitor',
          name: `${provider} User`,
          email: `social.${provider}@eventsphere.test`,
          company: `${provider} Studio`,
        },
      });
      assert.equal(oauthRes.status, 200);
      assert.equal(oauthRes.data.provider, provider);
      assert.ok(oauthRes.data.token);
      assert.equal(oauthRes.data.user.role, 'exhibitor');

      const meRes = await apiCall('/api/auth/me', { token: oauthRes.data.token });
      assert.equal(meRes.status, 200);
      assert.equal(meRes.data.user.email, `social.${provider}@eventsphere.test`);
    }
  });
});
