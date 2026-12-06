import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  EXHIBITOR_UI_TRANSITIONS,
  canExhibitorTransitionTo,
  REQUEST_MODAL_INITIAL,
  requestModalReducer,
  TURNSTILE_GATE_INITIAL,
  turnstileGateReducer,
  PIPELINE_INITIAL,
  pipelineReducer,
  SUBMISSION_INITIAL,
  submissionReducer,
} from '../src/lib/stateMachines.js';
import {
  DARK_THEME_FALLBACKS,
  getActiveTheme,
  resolveCssColor,
  resolveCssRgbTriplet,
} from '../src/lib/theme.js';
import {
  getDashboardPathForRole,
  getShortDisplayName,
  getStoredUser,
  getUserInitials,
  isAuthenticated,
  setAuthSession,
  updateStoredUser,
} from '../src/lib/auth.js';
import {
  validateCompanyName,
  validateEmail,
  validatePersonName,
  validatePhoneOptional,
  validateSixDigitCode,
  validateStrongPassword,
} from '../src/lib/validators.js';
import { buildQrMatrix, buildValidPdfBytes } from '../src/lib/downloads.js';
import api, { clearApiGetCache } from '../src/lib/api.js';
import {
  acquirePageScrollLock,
  getLenisInstance,
  initLenisSmoothScroll,
  registerScrollSync,
  releasePageScrollLock,
  shouldPreventLenisScroll,
} from '../src/lib/smoothScroll.js';
import {
  applyPerformanceDocumentClasses,
  computePreloaderDelay,
  getDevicePerformanceProfile,
  resetDevicePerformanceCache,
} from '../src/lib/performance.js';
import {
  normalizePrefetchPath,
  prefetchRoute,
  resetPrefetchCache,
} from '../src/lib/prefetch.js';

describe('EventSphere Frontend State Machines, Theme & Auth Helpers', () => {
  it('enforces valid exhibitor UI state transitions and blocks rejected -> approved jumps', () => {
    assert.deepEqual(EXHIBITOR_UI_TRANSITIONS.rejected, ['pending']);
    assert.equal(canExhibitorTransitionTo('pending', 'approved'), true);
    assert.equal(canExhibitorTransitionTo('rejected', 'approved'), false);
    assert.equal(canExhibitorTransitionTo('rejected', 'pending'), true);
    assert.equal(canExhibitorTransitionTo('approved', 'flagged'), true);
  });

  it('guards modal request lifecycle transitions through requestModalReducer', () => {
    let state = REQUEST_MODAL_INITIAL;
    // Submitting while closed must be a no-op
    assert.equal(requestModalReducer(state, { type: 'SUBMIT' }), state);

    state = requestModalReducer(state, { type: 'OPEN', target: { id: 'b-01' } });
    assert.equal(state.status, 'editing');
    assert.deepEqual(state.target, { id: 'b-01' });

    state = requestModalReducer(state, { type: 'SUBMIT' });
    assert.equal(state.status, 'submitting');

    state = requestModalReducer(state, { type: 'FAIL', error: 'Conflict' });
    assert.equal(state.status, 'editing');
    assert.equal(state.error, 'Conflict');

    state = requestModalReducer(state, { type: 'SUBMIT' });
    state = requestModalReducer(state, { type: 'SUCCEED', meta: { ok: true } });
    assert.equal(state.status, 'succeeded');
    assert.deepEqual(state.meta, { ok: true });

    state = requestModalReducer(state, { type: 'CLOSE' });
    assert.deepEqual(state, REQUEST_MODAL_INITIAL);
  });

  it('transitions turnstile, security handshake pipeline, and form submission FSMs deterministically', () => {
    let gate = TURNSTILE_GATE_INITIAL;
    gate = turnstileGateReducer(gate, { type: 'START_VERIFY' });
    assert.equal(gate.status, 'verifying');
    gate = turnstileGateReducer(gate, { type: 'TRIGGER_PASSBACK_LOCK' });
    assert.equal(gate.status, 'anti_passback_blocked');
    gate = turnstileGateReducer(gate, { type: 'GRANT_ACCESS' });
    assert.equal(gate.status, 'authorized');
    gate = turnstileGateReducer(gate, { type: 'RESET' });
    assert.equal(gate.status, 'idle');

    const sampleLatencies = { stage1: 3, stage2: 4, stage3: 5, stage4: 2, total: 14 };
    let pipe = pipelineReducer(PIPELINE_INITIAL, { type: 'START', latencies: sampleLatencies });
    assert.equal(pipe.phase, 'nfc_tap');
    pipe = pipelineReducer(pipe, { type: 'ADVANCE' });
    assert.equal(pipe.phase, 'crypto_challenge');
    pipe = pipelineReducer(pipe, { type: 'ADVANCE' });
    assert.equal(pipe.phase, 'mutex_check');
    pipe = pipelineReducer(pipe, { type: 'ADVANCE' });
    assert.equal(pipe.phase, 'turnstile_actuate');
    pipe = pipelineReducer(pipe, { type: 'ADVANCE' });
    assert.equal(pipe.phase, 'idle');

    let form = submissionReducer(SUBMISSION_INITIAL, { type: 'SUBMIT' });
    assert.equal(form.status, 'submitting');
    form = submissionReducer(form, { type: 'FAIL', error: 'Validation error' });
    assert.equal(form.status, 'idle');
    assert.equal(form.error, 'Validation error');
    form = submissionReducer(form, { type: 'SUBMIT' });
    form = submissionReducer(form, { type: 'SUCCEED' });
    assert.equal(form.status, 'succeeded');
    // Double submit after success stays locked until RESET
    assert.equal(submissionReducer(form, { type: 'SUBMIT' }), form);
  });

  it('enforces dark-only theme resolution and CSS variable/RGB fallbacks', () => {
    assert.equal(getActiveTheme(), 'dark');
    assert.equal(resolveCssColor('--color-primary'), DARK_THEME_FALLBACKS['--color-primary']);
    assert.equal(resolveCssColor('var(--bg-app)'), DARK_THEME_FALLBACKS['--bg-app']);
    assert.equal(resolveCssRgbTriplet('--color-primary'), '210, 255, 0');
    assert.equal(resolveCssRgbTriplet('#ff6b00'), '255, 107, 0');
  });

  it('resolves dashboard paths, user initials, and in-memory auth session state', () => {
    assert.equal(getDashboardPathForRole('admin'), '/dashboard/organizer');
    assert.equal(getDashboardPathForRole('organizer'), '/dashboard/organizer');
    assert.equal(getDashboardPathForRole('exhibitor'), '/dashboard/exhibitor');
    assert.equal(getDashboardPathForRole('attendee'), '/dashboard/attendee');

    assert.equal(getUserInitials('Elena Vance'), 'EV');
    assert.equal(getUserInitials('EventSphere'), 'EV');
    assert.equal(getUserInitials(''), 'ES');
    assert.equal(getShortDisplayName('Dr. Elena Vance'), 'Elena');
    assert.equal(getShortDisplayName('Marcus Sterling'), 'Marcus');
    assert.equal(getShortDisplayName('', 'Account'), 'Account');

    setAuthSession({ id: 'u1', name: 'Elena Vance', role: 'attendee' });
    assert.equal(isAuthenticated(), true);
    assert.equal(getStoredUser().name, 'Elena Vance');

    updateStoredUser({ company: 'DeepTech Labs' });
    assert.equal(getStoredUser().company, 'DeepTech Labs');

    setAuthSession(null);
    assert.equal(isAuthenticated(), false);
    assert.equal(getStoredUser(), null);
  });

  it('validates login and signup inputs strictly via regex rules', () => {
    assert.equal(validateEmail('elena.vance@deeptech.io'), '');
    assert.notEqual(validateEmail('invalid-email'), '');
    assert.notEqual(validateEmail('user@localhost'), '');

    assert.equal(validateStrongPassword('EsAdm!2026#Vault9xQ'), '');
    assert.notEqual(validateStrongPassword('weakpass'), '');
    assert.notEqual(validateStrongPassword('alllowercase1!'), '');
    assert.notEqual(validateStrongPassword('NoDigitsOrSymbols'), '');

    assert.equal(validatePersonName('Dr.', 'First name'), '');
    assert.equal(validatePersonName("O'Connor", 'Last name'), '');
    assert.notEqual(validatePersonName('1234', 'First name'), '');

    assert.equal(validateCompanyName('NVIDIA Robotics Labs'), '');
    assert.notEqual(validateCompanyName('A'), '');

    assert.equal(validatePhoneOptional(''), '');
    assert.equal(validatePhoneOptional('+1 (415) 555-0192'), '');
    assert.notEqual(validatePhoneOptional('123'), '');
    assert.notEqual(validatePhoneOptional('abc-defg'), '');

    assert.equal(validateSixDigitCode('123456'), '');
    assert.notEqual(validateSixDigitCode('12ab56'), '');
    assert.notEqual(validateSixDigitCode('12345'), '');
  });

  it('builds valid single-page PDF 1.4 documents and rotating deterministic QR matrices', () => {
    const pdfBytes = buildValidPdfBytes({
      title: 'Unitree H1 Spec Sheet',
      subtitle: 'Hall A • Booth A-03',
      lines: ['Item 1', 'Item 2'],
    });
    const pdfText = new TextDecoder().decode(pdfBytes);
    assert.ok(pdfText.startsWith('%PDF-1.4\n'));
    assert.ok(pdfText.endsWith('%%EOF\n'));
    const startXrefMatch = /startxref\n(\d+)\n%%EOF/.exec(pdfText);
    assert.ok(startXrefMatch);
    const xrefPos = Number(startXrefMatch[1]);
    assert.equal(pdfText.slice(xrefPos, xrefPos + 4), 'xref');

    const m1 = buildQrMatrix('0x9E7F4A2B', 7);
    const m2 = buildQrMatrix('0x1C9955E4', 7);
    assert.equal(m1.length, 49);
    assert.equal(m2.length, 49);
    assert.equal(m1[0], true);
    assert.equal(m1[6], true);
    assert.equal(m1[42], true);
    assert.notDeepEqual(m1, m2);
  });

  it('builds EventSphere-themed rich multi-page PDFs with stats, stacked/bar charts, tables, and QR badges', () => {
    const manyRows = Array.from({ length: 34 }, (_, idx) => [
      `Exhibitor Corp ${idx + 1}`,
      `Hall ${(idx % 3) + 1} - B-${idx + 1}`,
      'Autonomous Robotics',
      idx % 2 === 0 ? 'Approved' : 'Pending',
    ]);

    const pdfBytes = buildValidPdfBytes({
      title: 'EventSphere Executive Expo Analytics Report',
      subtitle: 'Moscone North | Live Floor & Exhibitor Telemetry',
      category: 'ORGANIZER EXECUTIVE REPORT',
      qrToken: '0x9E7F4A2B',
      stats: [
        { label: 'Sessions', value: '1,240', sub: 'Registered', accent: 'lime' },
        { label: 'Booths', value: '36 / 48', sub: '75% Occupied', accent: 'sage' },
        { label: 'Exhibitors', value: '28 Approved', sub: '4 Pending', accent: 'amber' },
      ],
      charts: [
        {
          title: 'Floor Inventory Share',
          type: 'stacked',
          items: [
            { label: 'Booked', value: 36, color: '#d2ff00' },
            { label: 'Held', value: 4, color: '#ff6b00' },
            { label: 'Available', value: 8, color: '#b2c73a' },
          ],
        },
        {
          title: 'Hall Capacity Utilization',
          type: 'bar',
          items: [
            { label: 'Hall A (Robotics)', value: 14, max: 16, color: '#d2ff00' },
            { label: 'Hall B (Mobility)', value: 12, max: 16, color: '#b2c73a' },
          ],
        },
      ],
      tables: [
        {
          title: 'Exhibitor Ledger',
          headers: ['Company', 'Booth', 'Sector', 'Status'],
          colFractions: [0.35, 0.25, 0.25, 0.15],
          rows: manyRows,
        },
      ],
      lines: ['OPERATIONAL SUMMARY:', '- Verified EventSphere themed PDF export.'],
    });

    const pdfText = new TextDecoder().decode(pdfBytes);
    assert.ok(pdfText.startsWith('%PDF-1.4\n'));
    assert.ok(pdfText.endsWith('%%EOF\n'));
    // Must contain EventSphere electric lime (#d2ff00 -> 0.824 1.000 0.000) and multiple pages
    assert.ok(pdfText.includes('0.824 1.000 0.000 rg'));
    assert.ok(/\/Count\s+[2-9]/.test(pdfText));
    const startXrefMatch = /startxref\n(\d+)\n%%EOF/.exec(pdfText);
    assert.ok(startXrefMatch);
    const xrefPos = Number(startXrefMatch[1]);
    assert.equal(pdfText.slice(xrefPos, xrefPos + 4), 'xref');
  });

  it('executes auth.login and CSRF token prefetch cleanly without undeclared variable errors', async () => {
    const originalFetch = globalThis.fetch;
    const calls = [];
    globalThis.fetch = async (url, init = {}) => {
      calls.push({ url: String(url), method: init.method || 'GET', headers: init.headers || {} });
      if (String(url).endsWith('/auth/csrf-token')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ success: true, csrfToken: 'test-csrf-123' }),
        };
      }
      return {
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({
            success: true,
            user: { id: 'u1', email: 'marcus@nvidia-robotics.com', role: 'exhibitor' },
          }),
      };
    };

    try {
      const res = await api.auth.login({
        email: 'marcus@nvidia-robotics.com',
        password: 'EsExh!2026#Vault4kP',
      });
      assert.equal(res.success, true);
      assert.equal(res.user.role, 'exhibitor');
      assert.equal(calls.length, 2);
      assert.equal(calls[1].headers['X-CSRF-Token'], 'test-csrf-123');

      const chatRes = await api.chat.send({
        messages: [{ role: 'user', content: 'Which halls have open booths?' }],
        currentPath: '/floor-plan',
      });
      assert.equal(chatRes.success, true);
      assert.equal(calls.at(-1).url.endsWith('/chat'), true);

      // Verify GET deduplication, caching, and mutation invalidation
      clearApiGetCache();
      let catalogHits = 0;
      globalThis.fetch = async (url) => {
        if (String(url).includes('/expos')) {
          catalogHits += 1;
          return {
            ok: true,
            status: 200,
            text: async () => JSON.stringify({ success: true, data: [{ id: 'e1' }] }),
          };
        }
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({ success: true }),
        };
      };

      const [firstGet, secondGet] = await Promise.all([api.expos.getAll(), api.expos.getAll()]);
      assert.equal(firstGet.data.length, 1);
      assert.equal(secondGet.data.length, 1);
      assert.equal(catalogHits, 1);

      const thirdCachedGet = await api.expos.getAll();
      assert.equal(thirdCachedGet.data.length, 1);
      assert.equal(catalogHits, 1);

      await api.booths.release('b-1');
      await api.expos.getAll();
      assert.equal(catalogHits, 2);
      clearApiGetCache();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('prevents Lenis from hijacking nested scrollable regions safely', () => {
    assert.equal(getLenisInstance(), null);
    assert.equal(shouldPreventLenisScroll(null), false);

    const prevWindow = globalThis.window;
    const prevDocument = globalThis.document;
    globalThis.window = { getComputedStyle: () => ({ overflowY: 'visible' }) };
    globalThis.document = { body: { id: 'body' }, documentElement: { id: 'html' } };

    try {
      const chatList = {
        nodeType: 1,
        tagName: 'DIV',
        scrollHeight: 600,
        clientHeight: 300,
        parentElement: globalThis.document.body,
        hasAttribute: (attr) => attr === 'data-lenis-prevent',
      };
      const innerMsg = {
        nodeType: 1,
        tagName: 'P',
        scrollHeight: 20,
        clientHeight: 20,
        parentElement: chatList,
        hasAttribute: () => false,
      };
      assert.equal(shouldPreventLenisScroll(innerMsg), true);

      let syncCount = 0;
      const unsubscribe = registerScrollSync(() => {
        syncCount += 1;
      });
      assert.equal(typeof unsubscribe, 'function');
      unsubscribe();
      assert.equal(syncCount, 0);

      // Should cleanly return a no-op cleanup on low-spec / coarse pointer environments without loading Lenis
      resetDevicePerformanceCache();
      globalThis.window = {
        innerWidth: 390,
        devicePixelRatio: 1,
        matchMedia: (q) => ({ matches: q.includes('coarse') }),
      };
      const stop = initLenisSmoothScroll();
      assert.equal(typeof stop, 'function');
      stop();
      assert.equal(getLenisInstance(), null);

      // Reference-counted scroll lock locks documentElement without mutating body overflow
      const htmlEl = { style: { overflow: '' } };
      const bodyEl = { style: { overflow: '' } };
      globalThis.document = { body: bodyEl, documentElement: htmlEl };
      acquirePageScrollLock();
      acquirePageScrollLock();
      assert.equal(htmlEl.style.overflow, 'hidden');
      assert.equal(bodyEl.style.overflow, '');
      releasePageScrollLock();
      assert.equal(htmlEl.style.overflow, 'hidden');
      releasePageScrollLock();
      assert.equal(htmlEl.style.overflow, '');
      // Extra release is safely ignored
      releasePageScrollLock();
      assert.equal(htmlEl.style.overflow, '');
    } finally {
      resetDevicePerformanceCache();
      globalThis.window = prevWindow;
      globalThis.document = prevDocument;
    }
  });
});

describe('adaptive device performance profiling', () => {
  it('classifies low-spec hardware as low tier and disables WebGL/particles', () => {
    const prevWindow = globalThis.window;
    const prevDocument = globalThis.document;
    const prevNavigatorDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');

    try {
      resetDevicePerformanceCache();
      globalThis.window = {
        innerWidth: 1024,
        devicePixelRatio: 1,
        matchMedia: () => ({ matches: false }),
      };
      globalThis.document = undefined;
      Object.defineProperty(globalThis, 'navigator', {
        configurable: true,
        writable: true,
        value: {
          hardwareConcurrency: 2,
          deviceMemory: 1,
          connection: { saveData: false },
        },
      });

      const lowProfile = getDevicePerformanceProfile({ resetCache: true });
      assert.equal(lowProfile.tier, 'low');
      assert.equal(lowProfile.isLowSpec, true);
      assert.equal(lowProfile.enableWebGL, false);
      assert.equal(lowProfile.enableParticles, false);
      assert.equal(lowProfile.cubeGridSize, 0);

      Object.defineProperty(globalThis, 'navigator', {
        configurable: true,
        writable: true,
        value: {
          hardwareConcurrency: 8,
          deviceMemory: 8,
          connection: { saveData: false },
        },
      });
      globalThis.window = {
        innerWidth: 1440,
        devicePixelRatio: 2,
        matchMedia: () => ({ matches: false }),
      };

      const highProfile = getDevicePerformanceProfile({ resetCache: true });
      assert.equal(highProfile.tier, 'high');
      assert.equal(highProfile.isLowSpec, false);
      assert.equal(highProfile.enableWebGL, true);
      assert.equal(highProfile.enableParticles, true);
      assert.equal(highProfile.enableBackdropBlur, true);
      assert.equal(highProfile.cubeGridSize, 49);
      assert.equal(highProfile.maxDpr, 1.5);

      const classes = new Set();
      globalThis.document = {
        documentElement: {
          classList: {
            add: (...names) => names.forEach((n) => classes.add(n)),
            remove: (...names) => names.forEach((n) => classes.delete(n)),
          },
        },
        createElement: () => ({
          getContext: () => ({
            getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 1 }),
            getParameter: () => 'Apple GPU',
          }),
        }),
      };
      globalThis.window = {
        innerWidth: 390,
        devicePixelRatio: 2,
        matchMedia: (query) => ({ matches: query.includes('coarse') }),
      };
      resetDevicePerformanceCache();
      const mobileProfile = applyPerformanceDocumentClasses();
      assert.equal(mobileProfile.tier, 'balanced');
      assert.equal(mobileProfile.isCoarsePointer, true);
      assert.equal(mobileProfile.enableBackdropBlur, false);
      assert.equal(classes.has('perf-balanced'), true);
      assert.equal(classes.has('perf-touch'), true);
    } finally {
      resetDevicePerformanceCache();
      globalThis.window = prevWindow;
      globalThis.document = prevDocument;
      if (prevNavigatorDesc) {
        Object.defineProperty(globalThis, 'navigator', prevNavigatorDesc);
      } else {
        delete globalThis.navigator;
      }
    }
  });

  it('computes site preloader dismissal delay cleanly for fast, slow, and reduced-motion loads', () => {
    assert.equal(computePreloaderDelay({ elapsedMs: 100, minDurationMs: 420, reducedMotion: true }), 0);
    assert.equal(computePreloaderDelay({ elapsedMs: 60, minDurationMs: 420, reducedMotion: false }), 360);
    assert.equal(computePreloaderDelay({ elapsedMs: 600, minDurationMs: 420, reducedMotion: false }), 0);
  });

  it('normalizes and deduplicates route chunk prefetching cleanly while respecting saveData', () => {
    assert.equal(normalizePrefetchPath('/expos/?tab=all#top'), '/expos');
    assert.equal(normalizePrefetchPath(''), '/');

    resetPrefetchCache();
    let calls = 0;
    const loaders = {
      '/expos': async () => {
        calls += 1;
      },
    };

    const prevNavDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
    Object.defineProperty(globalThis, 'navigator', {
      value: { connection: { saveData: false } },
      configurable: true,
    });
    try {
      assert.equal(prefetchRoute('/expos?ref=nav', { loaders }), true);
      assert.equal(prefetchRoute('/expos', { loaders }), false);
      assert.equal(calls, 1);

      Object.defineProperty(globalThis, 'navigator', {
        value: { connection: { saveData: true } },
        configurable: true,
      });
      assert.equal(prefetchRoute('/floor-plan', { loaders: { '/floor-plan': async () => {} } }), false);
    } finally {
      resetPrefetchCache();
      if (prevNavDesc) {
        Object.defineProperty(globalThis, 'navigator', prevNavDesc);
      } else {
        delete globalThis.navigator;
      }
    }
  });

  it('wires exhibitor onboarding API helpers and role dashboard redirect cleanly', async () => {
    assert.equal(getDashboardPathForRole('exhibitor'), '/dashboard/exhibitor');
    assert.equal(normalizePrefetchPath('/become-exhibitor/'), '/become-exhibitor');

    const originalFetch = globalThis.fetch;
    const calls = [];
    globalThis.fetch = async (url, init = {}) => {
      calls.push({ url: String(url), method: init.method || 'GET', body: init.body || null });
      if (String(url).endsWith('/auth/csrf-token')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ success: true, csrfToken: 'csrf-exh-123' }),
        };
      }
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ success: true, data: { status: 'pending', company: 'Hyperion AI' } }),
      };
    };

    try {
      const mine = await api.exhibitors.getMine();
      assert.equal(mine.success, true);

      const applied = await api.exhibitors.apply({ company: 'Hyperion AI' });
      assert.equal(applied.success, true);
      assert.ok(calls.some((c) => c.url.endsWith('/exhibitors/mine') && c.method === 'GET'));
      assert.ok(calls.some((c) => c.url.endsWith('/exhibitors/apply') && c.method === 'POST'));
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
