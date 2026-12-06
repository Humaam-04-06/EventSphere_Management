# EVENTSPHERE MANAGEMENT OS  
## **Developer Guide :-**

---

## GROUP MEMBERS

| Student ID | Member Name |
| :--- | :--- |
| `Students1632255` | **Syed Humaam Ahmed** |
| `Students1628265` | **Hassan** |
| `Students1628239` | **Nehan Naeem** |
| `Students1617389` | **Zoya Anwer** |
| `Students1617437` | **Alishba** |

- **CURRICULUM:** ACCP AI  
- **SEMESTER:** ADSE  
- **FACULTY:** Abdul Wadood Ahmed

---

## CERTIFICATE OF RECOGNITION

This certificate is proudly presented to the creators of **EventSphere Management OS** for their outstanding innovation and technical contribution to enterprise exposition and real-time trade show management.

This recognition honors their achievements and engineering discipline in building a production-ready MERN + `Socket.IO` platform — upholding high standards of code security, concurrency safety via atomic booth locks, real-time analytics, and accessible user experiences across Organizer, Exhibitor, and Attendee roles.

Such recognition serves as a testament to the hard work, professionalism, and commitment of the entire engineering team.

- **Faculty:** Abdul Wadood Ahmed

---

## ACKNOWLEDGEMENT

We would like to express our sincere gratitude to everyone who contributed to the successful completion of this **EventSphere Management OS** project.

Our heartfelt thanks go to **Abdul Wadood Ahmed** for his invaluable guidance, technical mentorship, and encouragement throughout the entire development lifecycle. His insights were instrumental in helping us elevate the architecture and execution of our system.

We are deeply grateful to our fellow group members — **Syed Humaam Ahmed**, **Hassan**, **Nehan Naeem**, **Zoya Anwer**, and **Alishba** — for their hard work, dedication, and seamless collaboration. We would also like to extend our gratitude to our families for their patience and unwavering support.

Finally, we thank everyone who provided the facilities, feedback, and testing environments necessary to complete this project successfully.

**Thank You!**

---

## SYNOPSIS

The project titled **“EventSphere Management OS”** is engineered to simplify, synchronize, and modernize the operations of global trade shows, conferences, and B2B industrial expositions. Built on the MERN stack (`MongoDB`, `Express`, `React 19`, `Node.js`) paired with `Socket.IO`, the main objective is to replace fragmented spreadsheets and manual floor plans with a unified, real-time operating system.

**EventSphere Management OS** empowers **Attendees** to obtain rotating QR/NFC digital passes, bookmark multi-track sessions with database-persisted reminders, explore exhibitor pavilions, and book 1-on-1 meetings. It allows **Exhibitors** to reserve physical floor booths using an atomic **10-minute mutex hold**, manage sales leads (`Hot`, `Warm`, `Cold`) with CSV exports, and coordinate booth staff. Simultaneously, **Organizers / Administrators** gain end-to-end CRUD control over expos, exhibitor approval pipelines, schedule authoring, emergency venue broadcasts, and audit logs.

Through centralized WebSocket synchronization and zero-trust session/RBAC security, EventSphere elevates operational accuracy, speed, and engagement across every stakeholder role.

---

## CATEGORIES

**EventSphere Management OS** structures its functionality across distinct operational categories:

1. **Exposition & Floor Inventory Categories:** Covers multi-hall floor management across `Hall A (Robotics)`, `Hall B (Autonomous Mobility)`, and `Hall C (Edge AI)`, supporting `Standard` (`10ft × 10ft`), `Corner` (`15ft × 15ft`), and `Island` (`20ft × 20ft`) booths with electrical (`30A`–`100A 3-Phase`) and dedicated fiber allocations.
2. **Pass & Credential Tiers:** Offers `VIP Platinum All-Access`, `Exhibitor Lead-Capture Pass`, and `Keynote & Media Pass` tiers backed by revolving QR tokens and simulated DESFire EV3 turnstile ingress verification.
3. **Role Portal Workspaces:** Dedicated RBAC-protected workspaces at `/dashboard/organizer`, `/dashboard/exhibitor`, and `/dashboard/attendee`, supported by the floating **Groq AI Concierge Chatbot**.

---

## DISTRIBUTION

The **Distribution & Multi-Hall Floor Network** ensures fast, transparent venue coordination across physical and cloud boundaries:

- **Physical Hall Allocation:** Dedicated concourses track floor load (`350–650 lbs/sq ft`), marshalling gates, freight docks, turnstile checkpoints, and stage auditoriums per venue (`Moscone Center`, `McCormick Place`, `ExCeL London`, `Messe Frankfurt`, `Marina Bay Sands`).
- **Real-Time Socket.IO Distribution Rooms:** Clients subscribe to `expo_<expoId>_<hall>` rooms (`join_expo_floor`) to receive sub-second updates on `booth_locked`, `booth_booked`, `booth_released`, `schedule_created`, `exhibitor_updated`, and `turnstile_ingress` broadcasts.
- **Vercel Multi-Services Cloud Distribution:** Production deployment at `https://eventspheremanagement-iota.vercel.app/` serves Express `/api/*` serverless endpoints and the Vite-built React SPA from unified edge routing (`vercel.json`).

---

## PROBLEM STATEMENT — EVENTSPHERE MANAGEMENT OS

Modern trade shows and enterprise summits handle thousands of concurrent attendees, hundreds of high-power exhibitor booths, frequent schedule adjustments, and strict gate security. Relying on disconnected forms, manual spreadsheets, and static PDF floor maps leads to costly double-bookings, delayed check-ins, orphaned sales leads, and poor real-time visibility.

To overcome these issues, **EventSphere Management OS** delivers an automated, concurrency-safe web platform that enables attendees to self-manage passes and agendas, exhibitors to lock booths atomically with zero collisions and capture NFC/QR leads, and organizers to orchestrate expos, approvals, broadcasts, and analytics from one command center.

---

## STANDARDS PLAN

To guarantee code quality, security, and long-term maintainability across **EventSphere Management OS**:

1. **Concise Architectural Comments:** Key modules document finite state machines (`stateMachines.js`), atomic queries (`holdBooth`), and security invariants.
2. **Unified Code Structure & State Machines:** Mirror status transitions across client (`client/src/lib/stateMachines.js`) and server (`server/config/stateMachines.js`).
3. **Zero-Trust Security Conventions:** Bcrypt (`12` rounds), `HttpOnly` JWT session cookies, double-submit CSRF tokens (`X-CSRF-Token`), Helmet CSP/HSTS headers, NoSQL/XSS sanitization, and tenant BOLA ownership verification.
4. **Automated Verification:** Every backend controller and RBAC boundary is covered by `server/tests/api.test.js` (`npm test`) and verified against Vite production builds (`npm run build`).

---

## DOCUMENTATION

Structured project documentation provides clarity for onboarding developers and reviewers. Below is the complete section-by-section developer reference combining **real codebase implementations** with **rendered production screenshots**.

### Certificate of Completion

Acknowledges the successful completion of the **EventSphere Management OS** full-stack system and honors the development team and faculty guide **Abdul Wadood Ahmed**.

### Table of Contents

1. [Guide: Dashboards (Attendee, Exhibitor & Organizer)](#guide--dashboards--)
2. [Guide: Navbars (TopHeader & Floating Dock)](#guide--navbars-all-pages--)
3. [Guide: Home Page (3D Hero, Telemetry & FAQs)](#guide--home-page--)
4. [Guide: Footer](#guide--footer--)
5. [Guide: Expos & Exhibitors Showcase](#guide--expos--exhibitors--)
6. [Guide: Chatbot (Groq AI Concierge)](#guide--chatbot--)
7. [Guide: Services (Passports & Schedule)](#guide--services-passports--schedule--)
8. [Guide: System Status & Pass Verification](#guide--system-status--pass-verification--)
9. [Guide: Login (MFA, Recovery & OAuth)](#guide--login--)
10. [Guide: Register (Onboarding & Validation)](#guide--register--)
11. [Guide: Floor Plan & Atomic Mutex Engine](#guide--floor-plan--atomic-mutex-tracking--)
12. [System Architecture & API Quick Reference](#system-architecture--api-quick-reference)

---

## Guide :-

### **Dashboards :-**
> *"Track progress, analyze trends, achieve more goals."*

#### 1. Attendee Workspace (`client/src/pages/dashboard/AttendeeDashboard.jsx`)

```jsx
const WORKSPACE_TABS = [
  { id: 'overview', label: 'All Overview' },
  { id: 'passport', label: 'Passport & Materials' },
  { id: 'schedule', label: 'Schedule & Reminders' },
  { id: 'exhibitors', label: 'Exhibitor Finder' },
  { id: 'feedback', label: 'Feedback & Support' },
];

export default function AttendeeDashboard() {
  const { user } = useAuthSession();
  const attendeeEmail = user?.email || 'elena.vance@deeptech.io';
  const [activeTab, setActiveTab] = useState('overview');
  const [qrToken, setQrToken] = useState(user?.badgePassId || '0x9E7F4A2B7C1D88E3');
  const qrCells = useMemo(() => buildQrMatrix(qrToken, 7), [qrToken]);
```

![Attendee Dashboard](screenshots/26-attendee-overview.png)

![Attendee Passport and QR Verification](screenshots/27-attendee-passport.png)

#### 2. Exhibitor Hub Workspace (`client/src/pages/dashboard/ExhibitorDashboard.jsx`)

```jsx
const WORKSPACE_TABS = [
  { id: 'overview', label: 'All Overview' },
  { id: 'crm', label: 'Lead Scanner CRM' },
  { id: 'booth', label: 'Booth & Profile' },
  { id: 'staff', label: 'Staff & Meetings' },
  { id: 'comm', label: 'Communication Hub' },
];

export default function ExhibitorDashboard() {
  const { user } = useAuthSession();
  const [activeTab, setActiveTab] = useState('overview');
  const [leads, setLeads] = useState(isDemoExhibitor ? INITIAL_LEADS : []);
  // Mutually Exclusive Modal FSM: 'none' | 'apply' | 'profile' | 'add_lead' | 'add_staff'
  const [activeModal, setActiveModal] = useState('none');
```

![Exhibitor Dashboard Overview](screenshots/21-exhibitor-overview.png)

![Exhibitor Lead Scanner CRM](screenshots/22-exhibitor-crm.png)

#### 3. Organizer Command Center (`client/src/pages/dashboard/OrganizerDashboard.jsx`)

```jsx
const WORKSPACE_TABS = [
  { id: 'overview', label: 'All Overview' },
  { id: 'expos', label: 'Expo Events' },
  { id: 'contracts', label: 'Contracts & Exhibitors' },
  { id: 'accounts', label: 'Admins & Accounts' },
  { id: 'inventory', label: 'Booth Inventory' },
  { id: 'schedule', label: 'Schedule Builder' },
  { id: 'analytics', label: 'Analytics & Turnstiles' },
];
```

![Organizer Dashboard Overview](screenshots/14-organizer-overview.png)

![Organizer Analytics and Turnstiles](screenshots/20-organizer-analytics.png)

---

### **NAVBARs (ALL PAGES) :-**
> *"Simple paths, smart links, seamless user experience."*

#### `client/src/components/navigation/TopHeader.jsx`

```jsx
export default function TopHeader() {
  const { authenticated } = useAuthSession();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-3 sm:px-6 md:px-12 py-2.5 sm:py-3.5 pointer-events-none bg-transparent transition-colors">
      <Link
        to="/"
        onMouseEnter={() => prefetchRoute('/')}
        className="flex items-center gap-2 sm:gap-3 pointer-events-auto cursor-pointer select-none group"
      >
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center shadow-md shrink-0 overflow-hidden">
          <BrandLogoMark className="w-8 h-8 sm:w-10 sm:h-10" />
        </div>
        <span className="text-base sm:text-xl md:text-2xl font-bold tracking-tight text-ink-primary flex items-center gap-1 font-display">
          EventSphere
          <span className="inline-block w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-brand animate-pulse" />
        </span>
      </Link>

      <div className="flex items-center gap-2 pointer-events-auto">
        {authenticated ? <UserAvatarMenu /> : <Link to="/login">Sign In</Link>}
        <Link to="/floor-plan" className="px-4 h-10 rounded-full bg-brand text-on-brand font-semibold text-xs inline-flex items-center">
          Book a Booth →
        </Link>
      </div>
    </header>
  );
}
```

#### `client/src/components/navigation/DockNavbar.jsx`

```jsx
  const navPages = [
    { id: 'home', label: 'Home', icon: faHouse, path: '/' },
    { id: 'expos', label: 'Expos & Summits', icon: faCompass, path: '/expos' },
    { id: 'floorplan', label: 'Floor Plan', icon: faLayerGroup, path: '/floor-plan' },
    { id: 'passports', label: 'Passports & Badges', icon: faIdBadge, path: '/passports' },
    { id: 'exhibitors', label: 'Exhibitor Hub', icon: faStore, path: '/exhibitors' },
    { id: 'schedule', label: 'Schedule', icon: faClock, path: '/schedule' },
    { id: 'security', label: 'Security OS', icon: faShieldHalved, path: '/security' },
    {
      id: 'dashboards',
      label: authenticated ? 'My Dashboard' : 'Sign In / Portal',
      icon: faGaugeHigh,
      path: authenticated && user ? getDashboardPathForRole(user.role) : '/login',
      matchPrefix: '/dashboard',
    },
  ];
```

![Top Header and Floating Dock Navbar](screenshots/01-home-hero-navbar.png)

---

### **Home Page :-**
> *"Welcome home — where ideas and innovation meet."*

#### `client/src/pages/HomePage.jsx`

```jsx
export default function HomePage() {
  const heroRef = useRef(null);
  const perf = getDevicePerformanceProfile();
  const shouldLoadCubes = perf.enableWebGL && !perf.prefersReducedMotion;
  const [canMountWebGL, setCanMountWebGL] = useState(false);

  return (
    <div className="relative w-full">
      <section id="home" ref={heroRef} className="relative w-full min-h-screen flex items-center justify-center overflow-hidden">
        {shouldLoadCubes && canMountWebGL && (
          <Suspense fallback={null}>
            <BackgroundCubesGrid variant="perspective" cubeSize={0.36} gridSize={76} gap={0.04} />
          </Suspense>
        )}

        <div className="relative z-20 max-w-5xl mx-auto text-center flex flex-col items-center">
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold font-display">
            <span>The Modern Operating System for</span>
            <LayoutTextFlip words={["Global Expos", "Trade Shows", "B2B Summits", "Industry Pavilions"]} duration={2800} />
          </h1>

          <p className="mt-6 text-base md:text-xl text-ink-secondary max-w-3xl">
            Unifying organizers, exhibitors, and attendees with interactive 2D floor plans,{' '}
            <PointerHighlight rectangleClassName="border-brand bg-brand/15 rounded-md">
              conflict-free booth reservations
            </PointerHighlight>
            , and synchronized multi-track agendas.
          </p>
        </div>
      </section>
    </div>
  );
}
```

![Home Page Hero Section](screenshots/01-home-hero-navbar.png)

![Home Page Telemetry and Highlights](screenshots/02-home-telemetry.png)

![Home Page Interactive FAQ](screenshots/03-home-faq.png)

---

### **Footer :-**
> *"Connecting people, ideas, and innovation since 2026."*

#### `client/src/components/sections/FooterSection.jsx`

```jsx
export default function FooterSection() {
  const footerRef = useRef(null);
  const [latencyMs, setLatencyMs] = useState(null);
  const [apiOnline, setApiOnline] = useState(true);

  useEffect(() => {
    const start = performance.now();
    api.checkHealth()
      .then((res) => {
        const elapsed = Math.max(1, Math.round(performance.now() - start));
        setApiOnline(res?.status === 'online');
        if (res?.status === 'online') setLatencyMs(elapsed);
      })
      .catch(() => setApiOnline(false));
  }, []);

  return (
    <footer ref={footerRef} className="relative w-full bg-surface-deep border-t border-subtle/60 pt-14 pb-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <span>Network: <strong>Global Cloud</strong></span>
        <Link to="/security">
          API Ping: <strong>{latencyMs ? `${latencyMs}ms` : apiOnline ? 'Online' : 'Offline'}</strong>
        </Link>
      </div>
    </footer>
  );
}
```

![Footer Section](screenshots/04-footer.png)

---

### **Expos & Exhibitors :-**
> *"Our story begins with passion, purpose, and vision."*

#### `client/src/pages/ExposPage.jsx` & `client/src/pages/ExhibitorsPage.jsx`

```jsx
const EXPOS_DATA = [
  {
    id: 'expo-robotics-2026',
    title: 'World Robotics & Autonomous Systems Expo 2026',
    industry: 'Robotics & AI',
    date: 'OCTOBER 14-17, 2026',
    venue: 'Moscone Convention Center',
    city: 'San Francisco, CA',
    halls: ['Hall A (Robotics)', 'Hall B (Autonomous Mobility)', 'Hall C (Edge AI)'],
  },
];

// Exhibitor Hub filters international pavilions & compliance-verified partners
const EXHIBITORS_DATA = [
  {
    id: 'ex-01',
    name: 'Unitree Robotics Inc.',
    category: 'Humanoid & Quadruped Robotics',
    tier: 'Platinum Anchor',
    floorPlanId: 'A-03',
    certifications: ['ISO 10218-1 Industrial Safety', 'CE Machine Directive', 'IP67 Ingress Rated'],
  },
];
```

![Expos Directory](screenshots/06-expos.png)

![Exhibitor Hub](screenshots/10-exhibitors.png)

---

### **Chatbot :-**
> *"Always here to help, anytime you need."*

#### `client/src/components/chat/EventSphereChatbot.jsx`

```jsx
const INITIAL_ASSISTANT_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hi! I am **EventSphere Concierge**. Ask me about live Hall A/B/C booth pricing & availability, exhibitors, keynote times, or VIP/QR passes.',
};

const QUICK_PROMPTS = [
  'Which halls have open booths?',
  'Show keynote schedule highlights',
  'Where is Unitree Robotics?',
  'How do VIP & QR passes work?',
];

const sendMessage = async (rawText) => {
  const trimmed = String(rawText ?? input).trim();
  if (!trimmed || sending) return;
  const res = await api.chat.send({
    messages: nextMessages.filter((m) => m.id !== 'welcome'),
    currentPath: location.pathname,
  });
  if (res?.success && res.reply) {
    setMessages((prev) => [...prev, { id: `bot-${Date.now()}`, role: 'assistant', content: res.reply }]);
  }
};
```

![EventSphere AI Concierge Chatbot](screenshots/05-ai-chatbot.png)

---

### **Services (Passports & Schedule) :-**
> *"Delivering quality solutions tailored to your needs."*

#### `client/src/pages/PassportsPage.jsx` & `client/src/pages/SchedulePage.jsx`

```jsx
const TIERS = [
  {
    id: 'vip',
    badgeId: '#8492-VIP',
    name: 'VIP Platinum All-Access',
    nfcSpec: 'NFC-424 DESFire EV3 (Hardware AES-GCM)',
  },
  {
    id: 'exhibitor',
    badgeId: '#4108-EXH',
    name: 'Exhibitor Lead-Capture Pass',
    nfcSpec: 'NFC-216 Fast-Scan Lead Retrieval',
  },
  {
    id: 'speaker',
    badgeId: '#2049-SPK',
    name: 'Keynote & Media Pass',
    nfcSpec: 'NFC-424 DESFire EV3 Enclave',
  },
];
```

![Digital Passports and Edge Entry](screenshots/08-passports.png)

![Conference Schedule](screenshots/09-schedule.png)

---

### **System Status & Pass Verification :-**
> *"Real-time platform health, credential verification, and session security."*

#### `client/src/pages/SecurityPage.jsx`

```jsx
const handleVerifyPass = async (overrideCode, shouldCheckIn = false) => {
  const res = await api.registrations.verifyPass({
    code: String(overrideCode ?? passCodeInput).trim(),
    checkIn: shouldCheckIn,
    gate: selectedGate,
  });
  if (res?.success && res?.valid && res?.data) {
    setPassResult(res.data);
  }
};
```

![System Status and Pass Verification](screenshots/11-security.png)

---

### **Login :-**
> *"Welcome back — access your world with ease."*

#### `client/src/pages/LoginPage.jsx`

```jsx
const authFsmReducer = (state, action) => {
  switch (action.type) {
    case 'RESET':
      return AUTH_FSM_INITIAL;
    case 'SUBMIT_CREDENTIALS':
      return { phase: 'submitting', mfaToken: '', error: '' };
    case 'REQUIRE_MFA':
      return { phase: 'mfa_challenge', mfaToken: action.mfaToken, error: '' };
    case 'SUBMIT_MFA':
      return { phase: 'verifying_mfa', mfaToken: state.mfaToken, error: '' };
    case 'AUTHENTICATE':
      return { phase: 'authenticated', mfaToken: '', error: '' };
    default:
      return state;
  }
};
```

![Login Portal](screenshots/13-login.png)

---

### **Register :-**
> *"Create your account — unlock endless possibilities now."*

#### `client/src/pages/RegisterPage.jsx`

```jsx
const evaluatePasswordStrength = (pw) => {
  if (!pw) return { score: 0, label: 'Min 8 characters', color: 'bg-surface' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 25, label: 'Weak', color: 'bg-status-danger' };
  if (score === 2) return { score: 50, label: 'Fair', color: 'bg-camel' };
  if (score === 3) return { score: 75, label: 'Strong', color: 'bg-sage' };
  return { score: 100, label: 'Enterprise Safe', color: 'bg-brand' };
};
```

![Register Page](screenshots/12-register.png)

---

### **Floor Plan & Atomic Mutex Tracking :-**
> *"Track your booths and floor inventory quickly with atomic accuracy."*

#### `server/controllers/boothController.js` & `client/src/pages/FloorPlanPage.jsx`

```js
export const holdBooth = async (req, res, next) => {
  const boothId = req.params.id;
  const holdDurationMinutes = parseInt(process.env.MUTEX_HOLD_MINUTES || '10', 10);
  const holdExpiresAt = new Date(Date.now() + holdDurationMinutes * 60 * 1000);
  const userId = req.user._id;

  await sweepExpiredDbHolds();
  const booth =
    (await Booth.findById(boothId).catch(() => null)) ||
    (await Booth.findOne({ boothNumber: boothId, ...(hall ? { hall } : {}) }));

  const now = new Date();
  const atomicHeld = await Booth.findOneAndUpdate(
    {
      _id: booth._id,
      $or: [
        { status: 'available' },
        { status: 'held', holdExpiresAt: { $lte: now } },
        { status: 'held', heldBy: userId },
      ],
    },
    { $set: { status: 'held', heldBy: userId, heldCompanyName: companyName, holdExpiresAt } },
    { new: true }
  );
  if (!atomicHeld) {
    return res.status(409).json({
      success: false,
      message: `Booth ${booth.boothNumber} was just locked or booked by another exhibitor.`,
    });
  }
  req.app.get('io')?.emit('booth_locked', {
    boothId: atomicHeld._id,
    hall: atomicHeld.hall,
    boothNumber: atomicHeld.boothNumber,
    holdExpiresAt,
  });
};
```

![Interactive Floor Plan Matrix](screenshots/07-floor-plan.png)

---

## System Architecture & API Quick Reference

### Directory Layout

```text
EventSphareManagement/
├── client/                     # React 19 + Vite 8 + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/         # UI primitives, auth shell, charts, chat, skeletons, navigation & sections
│   │   ├── lib/                # api.js, auth.js, stateMachines.js, socket.js, smoothScroll.js, performance.js, theme.js
│   │   └── pages/              # Public pages + Organizer, Exhibitor, Attendee dashboards
│   └── tests/                  # Frontend unit tests (node --test)
└── server/                     # Node.js + Express + Mongoose + Socket.IO backend
    ├── config/                 # db.js, security.js, stateMachines.js
    ├── controllers/            # Business logic, Groq chat failover & Socket broadcasts
    ├── middleware/             # authMiddleware (JWT), roleMiddleware (RBAC), securityMiddleware, errorHandler
    ├── models/                 # Mongoose schemas (User, Expo, Booth, Exhibitor, Schedule, Registration, Lead, Meeting, Ticket)
    ├── routes/                 # Express routers mounted under /api/*
    ├── scripts/                # backup.js (JSON snapshot retention)
    ├── seed/                   # Baseline catalog & MongoDB seed utility
    ├── socket/                 # socketHandler.js (rooms + cookie auth)
    ├── store/                  # Shared runtime memoryStore offline fallback
    └── tests/                  # Backend API, RBAC, security & concurrency suite (api.test.js)
```

### REST API Endpoints (`server/server.js`)

| Prefix | Router | Key Capabilities |
| :--- | :--- | :--- |
| `GET /api/health` | `server.js` | Service status, uptime, DB state, seeds `eventsphere_csrf` cookie |
| `/api/auth` | `authRoutes.js` | `csrf-token`, `register`, `login`, `demo`, `oauth`, `logout`, `forgot-password`, `reset-password`, `mfa/*`, `me`, `profile` |
| `/api/expos` | `expoRoutes.js` | Public read, Admin `analytics` aggregation + CRUD (`POST/PUT/DELETE`) |
| `/api/booths` | `boothRoutes.js` | Public read, atomic `hold`, `reserve`, `assign`, `release` mutex operations |
| `/api/exhibitors` | `exhibitorRoutes.js` | Public directory read, exhibitor `POST` application, owner/admin `PATCH` |
| `/api/schedules` | `scheduleRoutes.js` | Public read, Admin CRUD, attendee `POST/DELETE /:id/register`, `PATCH /:id/reminder` |
| `/api/registrations` | `registrationRoutes.js` | Pass registration, `/telemetry`, real `/verify-pass` lookup & check-in, Admin `/broadcast` |
| `/api/leads` | `leadRoutes.js` | Exhibitor/Admin CRM lead listing, creation, and qualification updates |
| `/api/meetings` | `meetingRoutes.js` | Scoped B2B meeting requests, creation, and status transitions |
| `/api/tickets` | `ticketRoutes.js` | Scoped support/feedback creation, listing, and Admin resolution |
| `/api/chat` | `chatRoutes.js` | Groq AI Concierge (`POST /api/chat`) with failover and deterministic fallback |

### Local Commands

```bash
npm run install:all   # Install monorepo dependencies
npm run seed          # Seed baseline expo, booth, schedule, and user records
npm run dev           # Run Express API (5000) + Vite client (5173) concurrently
npm test              # Execute backend + frontend verification suites
npm run build         # Production frontend bundle
```

---

## Thank You!
