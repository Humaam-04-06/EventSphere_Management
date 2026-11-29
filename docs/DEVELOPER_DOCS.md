# EventSphere Management OS — Developer & Architecture Documentation

## 1. System Architecture

EventSphere is a monorepo MERN application (`MongoDB`, `Express`, `React`, `Node.js`) paired with `Socket.io` for real-time floor plan locking, schedule synchronization, and venue broadcasts.

```
EventSphareManagement/
├── client/                     # React 19 + Vite 8 + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/         # UI primitives, auth shell, header/dock/sections
│   │   ├── lib/                # api.js, auth.js, stateMachines.js, socket.js, theme.js
│   │   └── pages/              # Public pages + Organizer, Exhibitor, Attendee dashboards
│   └── tests/                  # Frontend unit tests (node --test)
└── server/                     # Node.js + Express + Mongoose + Socket.io backend
    ├── config/                 # db.js, security.js, stateMachines.js
    ├── controllers/            # Business logic, validation & Socket emissions
    ├── middleware/             # authMiddleware (JWT), roleMiddleware (RBAC), securityMiddleware, errorHandler
    ├── models/                 # Mongoose schemas (9 collections)
    ├── routes/                 # Express routers mounted under /api/*
    ├── scripts/                # backup.js (JSON snapshot retention)
    ├── seed/                   # Baseline data seeder
    ├── socket/                 # socketHandler.js (rooms + cookie auth)
    └── tests/                  # Backend API, RBAC, security & concurrency suite (api.test.js)
```

---

## 2. Database Models (`server/models/`)

| Model | Purpose |
| :--- | :--- |
| `User` | Accounts (`attendee`, `exhibitor`, `admin`), bcrypt hashes, TOTP MFA secrets, profile images, reset tokens. |
| `Expo` | Expo metadata (title, theme, industry, venue, city, dates, status, booth capacity). |
| `Booth` | Floor plan inventory (`available`, `held`, `booked`), mutex lock timestamps, company assignment. |
| `Exhibitor` | Exhibitor applications, compliance documents, products, staff, status FSM, booth assignment. |
| `Schedule` | Multi-day/multi-track sessions, speakers, capacities, `registeredAttendees`, `mutedReminderAttendees`. |
| `Registration` | Attendee event passes, tier metadata, rotating QR seed, turnstile ingress check-ins. |
| `Lead` | Walk-up exhibitor leads with qualification status (`Hot`, `Warm`, `Cold`). |
| `Meeting` | Attendee-to-exhibitor B2B appointment requests and confirmation FSM. |
| `Ticket` | Attendee feedback ratings, exhibitor communications, neighbor contact exchanges, and organizer support queue. |

When MongoDB is unavailable during local or automated runs, controllers transparently fall back to `server/store/memoryStore.js` unless explicitly running strict database mode.

---

## 3. REST API Overview (`server/server.js`)

| Prefix | Router | Key Capabilities |
| :--- | :--- | :--- |
| `GET /api/health` | `server.js` | Service status, uptime, DB state, seeds initial `eventsphere_csrf` cookie. |
| `POST /api/webhooks/turnstile` | `server.js` | Signed HMAC-SHA256 turnstile webhook (`verifyWebhookSignature`). |
| `/api/auth` | `authRoutes.js` | `csrf-token`, `register`, `login`, `demo`, `oauth`, `logout`, `forgot-password`, `reset-password`, `mfa/*`, `me`, `profile`. |
| `/api/expos` | `expoRoutes.js` | Public read, Admin `analytics` aggregation + CRUD (`POST/PUT/DELETE`). |
| `/api/booths` | `boothRoutes.js` | Public read, atomic `hold`, `reserve`, `assign`, `release` mutex operations. |
| `/api/exhibitors` | `exhibitorRoutes.js` | Directory read (tenant-redacted publicly), exhibitor `POST` application, owner/admin `PATCH`. |
| `/api/schedules` | `scheduleRoutes.js` | Public read, Admin CRUD (`POST/PUT/DELETE`), attendee `POST/DELETE /:id/register`, `PATCH /:id/reminder`. |
| `/api/registrations` | `registrationRoutes.js` | Pass registration, public `/telemetry`, turnstile simulation, Admin `/broadcast`. |
| `/api/leads` | `leadRoutes.js` | Exhibitor/Admin CRM lead listing, creation, and qualification updates. |
| `/api/meetings` | `meetingRoutes.js` | Scoped meeting requests, creation, and exhibitor/attendee status transitions. |
| `/api/tickets` | `ticketRoutes.js` | Scoped support/feedback/communication creation, listing, and Admin status updates. |

---

## 4. Socket.io Real-Time Events (`server/socket/socketHandler.js`)

- **Rooms:** `join_expo_floor` and `leave_expo_floor` subscribe clients to `expo_<expoId>_<hall>`.
- **Server Broadcasts (Controller-driven after DB commit):**
  - `booth_locked`, `booth_booked`, `booth_released`
  - `expo_created`, `expo_updated`, `expo_deleted`
  - `exhibitor_created`, `exhibitor_updated`
  - `schedule_created`, `schedule_updated`, `schedule_deleted`
  - `turnstile_ingress` (including Admin-restricted `EMERGENCY_BROADCAST` alerts)

---

## 5. Security & State Machines

- **Session & CSRF:** Session JWTs are stored in `HttpOnly`, `SameSite` cookies (`eventsphere_session`). State-changing `/api` requests enforce double-submit CSRF tokens (`X-CSRF-Token` matching `eventsphere_csrf`).
- **Role & Ownership Enforcement:** `protect` + `authorize(...)` enforce RBAC; BOLA checks isolate tenant leads, tickets, meetings, and exhibitor contracts; public `admin` signup requires `ORGANIZER_INVITE_CODE` (timing-safe comparison) or explicit `ALLOW_ADMIN_SIGNUP=true`.
- **Sanitization & Headers:** Helmet CSP/HSTS headers, Express `x-powered-by` disabled, NoSQL `$`/`.` operator stripping, and recursive HTML tag sanitization (`noSqlAndXssSanitizer`).
- **Explicit Finite State Machines:** Server `server/config/stateMachines.js` and client `client/src/lib/stateMachines.js` mirror valid transitions across exhibitor statuses, expo lifecycle, tickets, meetings, booth holds/releases, and MFA setup.

---

## 6. Local Commands & Verification

```bash
# Install monorepo dependencies
npm run install:all

# Seed baseline expo/booth/schedule/user data
npm run seed

# Run both Express API (port 5000) and Vite client (port 5173)
npm run dev

# Run backend API/RBAC/security tests + frontend unit tests
npm test

# Export encrypted-field-redacted JSON database backup (retains latest 7)
npm run backup

# Frontend lint and production build
npm run lint --prefix client
npm run build
```
