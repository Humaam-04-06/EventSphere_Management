# EventSphere Management OS

A full-stack **MERN (`MongoDB`, `Express`, `React`, `Node.js`)** web application with **Socket.io** real-time synchronization for managing large-scale expos, trade shows, floor plans, exhibitor booths, and multi-track conference schedules.

---

## Core Portals & User Roles

### 1. Admin / Organizer Command (`/dashboard/organizer`)
- **Expo Management:** Create, edit, and delete expo events (title, theme, industry, venue, city, dates, booth capacity).
- **Exhibitor Approvals & Booth Allocation:** Review incoming exhibitor applications, approve or reject them, and assign or relocate booths on the interactive floor grid.
- **Schedule Builder:** Create, update, and remove conference sessions with speakers, stages, tracks, and capacities — broadcast in real time via Socket.io.
- **Live Analytics & CSV Export:** Live aggregated counts across halls, booth occupancy, exhibitor applications, session utilization, registered passes, and support tickets (`/api/expos/analytics`).
- **Support Queue & Broadcasts:** View and resolve exhibitor/attendee tickets and dispatch venue-wide Socket.io alerts.

### 2. Exhibitor Portal (`/dashboard/exhibitor`)
- **Apply to Expos:** Newly registered exhibitors can submit an application with company info, target expo, showcased products/services, and required compliance documents (`POST /api/exhibitors`).
- **Profile & Booth Management:** Update company tagline, email, mark, showcased products, compliance files, staff badges, and reserve booths via 10-minute mutex holds (`POST /api/booths/:id/hold`, `/reserve`, `/assign`).
- **Lead Capture CRM & B2B Meetings:** Log/score walk-up leads (`Hot` / `Warm` / `Cold`), export leads to CSV, confirm B2B meetings, contact neighboring exhibitors, and submit organizer support requests.

### 3. Attendee Interface (`/dashboard/attendee`)
- **Digital Passport & Turnstile Simulation:** Personalized digital pass displaying user identity, avatar photo, revolving QR seed, and turnstile verification simulation.
- **Schedule & Reminders:** Register for sessions and workshops, toggle reminder alerts (integrating Web Notification API when permitted), and export calendar `.ics` files from `/schedule`.
- **Exhibitor Finder & Feedback:** Search/filter exhibitors by category, booth, or product, send inquiry/meeting requests, and submit ratings and feedback tickets.

### 4. Account Authentication & User Avatars (`/login`, `/register`)
- Role-aware JWT authentication (`bcryptjs` password hashing, strict RBAC route middleware, protected React routes).
- **Profile Avatar Upload:** Users can upload/crop an avatar image from their device during Sign Up (`RegisterPage`) or anytime afterward from the Header `<UserAvatarMenu />` and inside any dashboard sidebar (`PATCH /api/auth/profile`).
- **Password Recovery:** 3-step Forgot/Reset Password flow supporting optional Nodemailer SMTP delivery (via `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS`) with a local development recovery preview code fallback.

---

## Project Structure

```
EventSphareManagement/
├── client/                 # React 19 + Vite + Tailwind CSS frontend
│   └── src/
│       ├── components/     # Auth shell, avatar menu, protected routes, UI sections
│       ├── lib/            # API client (api.js), auth/avatar state (auth.js), Socket.io, theme
│       └── pages/          # Public pages + Organizer / Exhibitor / Attendee dashboards
├── server/                 # Node.js + Express + Mongoose + Socket.io backend
│   ├── config/             # MongoDB connection & auto-seed setup
│   ├── controllers/        # Business logic + real-time Socket broadcasts
│   ├── middleware/         # JWT protect, RBAC authorize, global errorHandler
│   ├── models/             # Mongoose schemas (User, Expo, Booth, Exhibitor, Schedule, ...)
│   ├── routes/             # REST endpoints mounted under /api/*
│   ├── scripts/            # Automated backup script (backup.js)
│   ├── seed/               # Baseline catalog & MongoDB seed utility
│   ├── socket/             # Socket.io room/event gateway
│   └── tests/              # Automated Node API & RBAC test suite (api.test.js)
└── package.json            # Monorepo orchestration scripts
```

---

## Quick Start

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment
Copy `server/.env.example` to `server/.env` and set `MONGO_URI` and `JWT_SECRET` (plus optional `SMTP_*` credentials if you want recovery emails sent over SMTP).

### 3. Seed & Run Development Servers
```bash
npm run seed
npm run dev
```
- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000/api/health`

Demo / seeded accounts (configured via `SEED_*_PASSWORD` env vars or default seeds below):
- **Organizer (`admin`):** `admin@eventsphere.io` / `EsAdm!2026#Vault9xQ`
- **Exhibitor (`exhibitor`):** `marcus@nvidia-robotics.com` / `EsExh!2026#Vault4kP`
- **Attendee (`attendee`):** `elena.vance@deeptech.io` / `EsAtt!2026#Vault7mN`

---

## Testing, Backups & Verification

### Run Automated Backend API & RBAC Tests
```bash
npm test
```
Covers registration, password hashing validation, device avatar upload/removal (`PATCH /api/auth/profile`), RBAC authorization (`401`/`403`), exhibitor self-approval protection, concurrent booth mutex lock (`409 Conflict`), Organizer CRUD/analytics, support tickets, and password reset.

### Run Automated Database Backup
```bash
npm run backup
```
Exports all collections (excluding password hashes and reset tokens) into `server/backups/eventsphere-backup-<timestamp>.json` while automatically retaining the latest 7 snapshots.

### Frontend Lint & Production Build
```bash
cd client
npm run lint
npm run build
```

---

## Documentation & Submission Deliverables

- **User Guide & Walkthroughs:** [User Guide & Tutorials](docs/USER_GUIDE.md)
- **Developer Architecture & API Reference:** [Developer Documentation](docs/DEVELOPER_DOCS.md)
- **Walkthrough Video:** Record a brief screen walkthrough demonstrating Sign Up + Avatar Upload, Organizer Expo/Schedule/Exhibitor Management, Exhibitor Booth Hold + Lead CRM, and Attendee Registration + Schedule Bookmarking & Reminders for final Aptech submission.
