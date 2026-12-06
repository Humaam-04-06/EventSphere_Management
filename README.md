<div align="center">
  <img src="client/public/favicon.svg" alt="EventSphere Management OS Logo" width="84" height="84" />
  <h1>EventSphere Management OS</h1>
  <p>
    A full-stack <strong>MERN (<code>MongoDB</code>, <code>Express</code>, <code>React 19</code>, <code>Node.js</code>)</strong> application with <strong>Socket.io</strong> real-time synchronization, atomic booth mutex locking, and adaptive multi-device rendering for managing global expos, trade shows, interactive floor plans, exhibitor booths, digital passports, and multi-track conference schedules.
  </p>
</div>

---

## Live Deployments (Vercel)

- **Primary Live App (Latest & Full-Stack Verified):** [https://eventspheremanagement-iota.vercel.app/](https://eventspheremanagement-iota.vercel.app/)
  - Deployed latest (`Thu, 03 Dec 2026 09:12:39 GMT`) with both the React frontend and Express backend (`/api/health` responding `200 OK`).
- **Secondary Vercel Deployment:** [https://eventsphere-lime-mu.vercel.app/](https://eventsphere-lime-mu.vercel.app/)
  - Hosts the latest frontend bundle (`Thu, 03 Dec 2026 09:12:03 GMT`). *(Note: backend `/api/health` currently returns `500` on this alias—use the primary link above for full live API + UI functionality.)*

---

## Key Architecture & Engineering Highlights

- **10-Minute Atomic Booth Mutex Engine:** Prevents double-bookings during concurrent exhibitor reservations (`POST /api/booths/:id/hold`, `/reserve`, `/assign`, `/release`), returning `409 Conflict` on lock collisions and broadcasting live availability over **Socket.io**.
- **Hybrid MongoDB + Runtime `memoryStore` Fallback:** Automatically connects to MongoDB (`MONGO_URI`) and auto-seeds initial catalog data if collections are empty ([db.js](server/config/db.js)). If MongoDB is temporarily offline, the server degrades cleanly into the shared in-memory store (`server/store/memoryStore.js`) without crashing.
- **Groq-Powered AI Concierge (`POST /api/chat`):** Interactive floating assistant (`EventSphereChatbot`) with automatic multi-key and multi-model failover (`GROQ_API_KEYS`, `GROQ_MODEL`) plus deterministic offline responses when no external keys are set.
- **Security & Hardening (`server/middleware/securityMiddleware.js`):**
  - `helmet` HTTP security headers & Content Security Policy (CSP)
  - Double-submit **CSRF cookie protection** (`eventsphere_csrf` / `X-CSRF-Token` seeded via `/api/health`)
  - **JWT authentication**, `bcryptjs` password hashing, and strict Role-Based Access Control (`admin`, `exhibitor`, `attendee`)
  - NoSQL/XSS payload sanitization, `express-rate-limit` throttling, strict CORS allowlist (`CLIENT_URL`, Vercel preview/prod URLs), and **HMAC-SHA256 replay-protected webhooks** (`/api/webhooks/turnstile`)
- **Adaptive Cross-Device Performance (`client/src/lib/performance.js`):**
  - Classifies client hardware (`perf-high`, `perf-balanced`, `perf-low`, `perf-touch`) to scale WebGL/Three.js (`maxDpr`, `cubeGridSize`) and disable expensive `backdrop-blur` filters on low-spec or touch devices.
  - Uses **Lenis** smooth wheel scrolling synchronized with GSAP `ScrollTrigger` and reference-counted modal scroll locks on desktop, while using native hardware scroll on mobile/low-spec devices.
  - Built-in JSON gzip response compression on the backend alongside frontend `GET` request deduplication & response caching in `client/src/lib/api.js`.

---

## Public Views & Role-Based Portals

### Public Routes
| Route | Description |
| :--- | :--- |
| `/` | Landing showcase with interactive 3D hero grid, live telemetry, venue carousel, floor plan preview, digital passport preview, multi-track agenda timeline, and FAQ |
| `/expos` | Active expos directory, logistics info, and pass registration |
| `/floor-plan` | Interactive 2D exhibition hall map with live booth filtering & mutex holds |
| `/passports` | Smart attendee passport previews, deterministic QR passes, and PDF downloads |
| `/schedule` | Multi-stage conference agenda, search/live filters, bookmarking, and `.ics` calendar export |
| `/exhibitors` | Verified exhibitor hub with category filters, B2B meeting requests, and RFP submissions |
| `/security` | Live security operations telemetry and turnstile verification simulation |
| `/login`, `/register` | Role-aware authentication, password recovery, and profile avatar upload |

### Role-Based Dashboards
- **Admin / Organizer Command (`/dashboard/organizer`):** Manage expos, approve/reject exhibitor applications, assign/relocate booths on the interactive floor grid, build/update schedules with real-time Socket.io broadcasts, monitor analytics (`/api/expos/analytics`), and resolve support tickets.
- **Exhibitor Portal (`/dashboard/exhibitor`):** Submit expo applications (`POST /api/exhibitors`), manage company profile/products/staff badges, place 10-minute mutex holds on booths, log & score walk-up leads (`Hot` / `Warm` / `Cold`) with CSV export, and manage B2B meetings.
- **Attendee Interface (`/dashboard/attendee`):** Interactive digital passport with revolving QR matrix and turnstile check-in simulation, session registration & reminder alerts, exhibitor discovery, and feedback tickets.

---

## Project Structure

```text
EventSphareManagement/
├── client/                         # React 19 + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/               # Auth shell & social auth dialog
│   │   │   ├── charts/             # Interactive telemetry charts (Recharts)
│   │   │   ├── chat/               # Groq AI Concierge chatbot widget
│   │   │   ├── common/             # Shared modals, header avatar menu, route guards, scroll helpers
│   │   │   ├── dashboard/          # Organizer/Exhibitor/Attendee dashboard components
│   │   │   ├── motion-primitives/  # Dock & animated primitives
│   │   │   ├── navigation/         # Top header & floating magnification dock
│   │   │   ├── originkit/          # Countdown bar & kinetic UI effects
│   │   │   ├── sections/           # Lazy-loaded landing page sections
│   │   │   ├── skeletons/          # Route/section loading skeletons
│   │   │   └── ui/                 # 3D cubes grid, timeline, carousel, modal, cards
│   │   ├── lib/                    # API client + cache (api.js), auth.js, socket.js, smoothScroll.js, performance.js, theme.js
│   │   └── pages/                  # Public pages & role-based dashboards (dashboard/)
│   ├── tests/                      # Client unit tests (node --test)
│   ├── vite.config.js
│   └── package.json
├── server/                         # Node.js + Express + Mongoose + Socket.io backend
│   ├── config/                     # MongoDB connector (db.js) & security helpers (security.js)
│   ├── controllers/                # Auth, Expo, Booth, Schedule, Exhibitor, Lead, Meeting, Registration, Ticket, Chat
│   ├── middleware/                 # JWT protect/authorize, CSRF, rate limiter, sanitizer, errorHandler
│   ├── models/                     # Mongoose schemas (User, Expo, Booth, Exhibitor, Schedule, Registration, Lead, Meeting, Ticket)
│   ├── routes/                     # REST endpoints mounted under /api/*
│   ├── scripts/                    # Automated database snapshot backup (backup.js)
│   ├── seed/                       # Baseline catalog & MongoDB seed utility (seedData.js)
│   ├── socket/                     # Socket.io gateway (socketHandler.js)
│   ├── store/                      # Shared hybrid runtime memoryStore fallback
│   ├── tests/                      # Automated backend API & RBAC suite (api.test.js)
│   ├── .env.example                # Environment template
│   └── server.js                   # Express + HTTP + Socket.io entrypoint
├── docs/                           # User Guide & Developer Docs
├── package.json                    # Monorepo scripts (concurrently)
├── vercel.json                     # Vercel multi-service configuration (client + server)
└── README.md
```

---

## Full Steps to Run the Project Locally

### Prerequisites
- **Node.js** `v18+` (includes built-in `node --test` runner; `v20+` LTS recommended)
- **npm** `v9+`
- **MongoDB** (optional for quick UI/fallback testing, **recommended** for persistence): either a local MongoDB Community Server running on `mongodb://localhost:27017/eventsphere` or a cloud **MongoDB Atlas** connection string.

### Step 1: Clone the Repository
```bash
git clone https://github.com/Humaam-04-06/EventSphere_Management.git
cd EventSphere_Management
```
*(If your local checkout directory is named `EventSphareManagement`, `cd EventSphareManagement`.)*

### Step 2: Install All Dependencies (Root, Client, and Server)
Run the monorepo installer from the repository root:
```bash
npm run install:all
```
This installs `concurrently` at the root as well as all packages in both `client/` and `server/`.

### Step 3: Configure Environment Variables
1. Create `server/.env` from the example template:
   - **Windows (PowerShell):**
     ```powershell
     Copy-Item server\.env.example server\.env
     ```
   - **macOS / Linux:**
     ```bash
     cp server/.env.example server/.env
     ```
2. Generate strong cryptographic secrets for `JWT_SECRET` and `WEBHOOK_SECRET`:
   ```bash
   node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(64).toString('hex'))"
   node -e "console.log('WEBHOOK_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
   ```
3. Update `server/.env` with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:5173
   MONGO_URI=mongodb://localhost:27017/eventsphere
   JWT_SECRET=<your_64_byte_hex_secret>
   WEBHOOK_SECRET=<your_32_byte_hex_secret>

   # Demo sign-in helpers (set to false in production)
   ALLOW_DEMO_LOGIN=true

   # Optional: Protect public organizer registration
   # ORGANIZER_INVITE_CODE=your_admin_invite_secret
   # ALLOW_ADMIN_SIGNUP=false

   # Optional: SMTP for forgot-password email delivery
   # SMTP_HOST=smtp.gmail.com
   # SMTP_PORT=587
   # SMTP_USER=your-email@example.com
   # SMTP_PASS=your-app-password
   # SMTP_FROM="EventSphere Security <no-reply@eventsphere.io>"

   # Optional: Groq AI Chatbot (supports multiple comma-separated keys for failover)
   # GROQ_API_KEYS=gsk_key_1,gsk_key_2
   # GROQ_MODEL=openai/gpt-oss-20b
   ```
4. **Optional Client Overrides (`client/.env`):** By default in development, the client connects automatically to `http://localhost:5000/api` and `http://localhost:5000` (and `/api` + same-origin sockets in production). Only set `VITE_API_URL` / `VITE_SOCKET_URL` if hosting frontend and backend on separate origins.

### Step 4: Seed Initial Database Data
Populate baseline expos, halls, booths, schedules, exhibitors, and starter accounts into MongoDB:
```bash
npm run seed
```
> **Tip:** If MongoDB is not running locally when you start the server, EventSphere will log a warning and automatically operate in hybrid `memoryStore` mode with seeded sample data so you can still explore the app.

### Step 5: Run the Application (Development Mode)
Start both the Express + Socket.io backend and the Vite React frontend together from the root directory:
```bash
npm run dev
```
Or start each service in a separate terminal:
```bash
# Terminal 1 - Backend API & Socket.io server (port 5000)
npm run server

# Terminal 2 - Vite React frontend (port 5173)
npm run client
```

### Step 6: Open & Verify in Your Browser
- **Frontend Application:** [http://localhost:5173](http://localhost:5173)
- **Backend Health Check:** [http://localhost:5000/api/health](http://localhost:5000/api/health) (should return `200 OK` JSON with `status: "online"`)

---

## Demo / Seeded Login Accounts

Configurable via `SEED_ADMIN_PASSWORD`, `SEED_EXHIBITOR_PASSWORD`, and `SEED_ATTENDEE_PASSWORD` in `server/.env`:

| Role | Email | Default Password | Dashboard Route |
| :--- | :--- | :--- | :--- |
| **Organizer (`admin`)** | `admin@eventsphere.io` | `EsAdm!2026#Vault9xQ` | `/dashboard/organizer` |
| **Exhibitor (`exhibitor`)** | `marcus@nvidia-robotics.com` | `EsExh!2026#Vault4kP` | `/dashboard/exhibitor` |
| **Attendee (`attendee`)** | `elena.vance@deeptech.io` | `EsAtt!2026#Vault7mN` | `/dashboard/attendee` |

---

## Testing, Linting, Builds & Backups

### Run Full Automated Test Suite (Server + Client)
```bash
npm test
```
Or individually:
```bash
npm test --prefix server    # API, auth, RBAC, Groq failover & 409 booth mutex tests
npm test --prefix client    # Frontend state machines, auth, theme, scroll-lock & performance tests
```

### Frontend Lint & Production Build
```bash
cd client
npm run lint
npm run build
```
Preview the production bundle locally:
```bash
cd client
npm run preview
```

### Database Backup Snapshot
```bash
npm run backup
```
Exports collections (excluding sensitive password hashes and reset tokens) to `server/backups/eventsphere-backup-<timestamp>.json`, keeping the latest 7 snapshots.

---

## Vercel Deployment Architecture

The repository includes a root [vercel.json](vercel.json) configured for Vercel's multi-service routing:
- `/api` and `/api/(.*)` rewrite directly to `server/server.js` (`@express` service)
- All other routes `/(.*)` rewrite to the Vite SPA in `client/`

When deploying to Vercel, ensure all production secrets (`MONGO_URI`, `JWT_SECRET`, `WEBHOOK_SECRET`, `CLIENT_URL`, optional `GROQ_API_KEYS`, and `NODE_ENV=production`) are set in your Vercel Project Environment Variables.

---

## Additional Documentation

- **Design Guide (Word DOCX, PDF & Markdown):** [docs/EventSphere_Design_Guide.docx](docs/EventSphere_Design_Guide.docx) | [docs/EventSphere_Design_Guide.pdf](docs/EventSphere_Design_Guide.pdf) | [docs/DESIGN_GUIDE.md](docs/DESIGN_GUIDE.md)
- **Developer Guide (Word DOCX, PDF & Markdown):** [docs/EventSphere_Developer_Guide.docx](docs/EventSphere_Developer_Guide.docx) | [docs/EventSphere_Developer_Guide.pdf](docs/EventSphere_Developer_Guide.pdf) | [docs/DEVELOPER_DOCS.md](docs/DEVELOPER_DOCS.md)
- **User Guide & Walkthroughs:** [docs/USER_GUIDE.md](docs/USER_GUIDE.md)
