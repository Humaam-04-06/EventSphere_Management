# EVENTSPHERE MANAGEMENT OS  
*(Design Guide)*

---

## GROUP MEMBERS

| Student ID | Member Name |
| :--- | :--- |
| `Student1632255` | **SYED HUMAAM AHMED** |
| `Student1628265` | **HASSAN** |
| `Student1628239` | **NEHAN NAEEM** |
| `Student1617389` | **ZOYA ANWER** |
| `Student1617437` | **ALISHBA** |

- **CURRICULUM:** ACCP AI  
- **SEMESTER:** ADSE  
- **FACULTY:** SIR ABDUL WADOOD *(Abdul Wadood Ahmed)*

---

## Checklist Of Validation

| Option | Validation |
| :--- | :---: |
| Do all text links lead to the appropriate web pages? | **YES** |
| Do all the image, card, and action links lead to the appropriate web pages? | **YES** |
| Are all images, badges, and navigation links clearly visible in web pages? | **YES** |
| Is the web application opening properly in all tested web browsers (Chrome, Edge, Firefox)? | **YES** |
| Are animations (WebGL 3D Cubes Grid, GSAP ScrollTrigger, Framer Motion Dock, Modals) loading well? | **YES** |
| Is the website responsive across desktop, tablet, and mobile viewports? | **YES** |
| Is the website taking too long to load? | **NO** |
| Is the navigation sequence correct through all the webpages and role dashboards on the site? | **YES** |
| Is the JavaScript / React code working as expected in all click and Socket.IO real-time events? | **YES** |

---

## TASK SHEET

| S.NO | TASKS | MEMBER NAME | START DATE | DAYS USED | STATUS |
| :---: | :--- | :--- | :---: | :---: | :---: |
| **1.** | Home Page & 3D Interactive Showcase | Humaam, Zoya | Day 01 | 2 | **COMPLETE** |
| **2.** | Expos Directory & Exhibitor Hub (`About` / Showcases) | Zoya, Hassan | Day 03 | 2 | **COMPLETE** |
| **3.** | Passports, NFC Turnstiles & Services Tiers | Hassan, Nehan | Day 05 | 2 | **COMPLETE** |
| **4.** | Live 2D Floor Plan & 10-Min Mutex Booking Engine | Humaam, Hassan, Zoya | Day 07 | 3 | **COMPLETE** |
| **5.** | Multi-Track Schedule & Security Command Views | Nehan, Hassan | Day 10 | 2 | **COMPLETE** |
| **6.** | Login, 2FA MFA QR, OAuth 2.0 & Password Recovery | Humaam, Zoya, Hassan, Alishba, Nehan | Day 12 | 2 | **COMPLETE** |
| **7.** | Signup, Avatar Upload & Onboarding Workflow | Humaam, Zoya, Hassan, Alishba, Nehan | Day 14 | 2 | **COMPLETE** |
| **8.** | Organizer / Admin Command Portal Module | Humaam, Zoya | Day 16 | 5 | **COMPLETE** |
| **9.** | Attendee Portal (Passport, Reminders & Feedback) | Hassan, Nehan | Day 21 | 3 | **COMPLETE** |
| **10.** | Exhibitor Portal (Lead CRM, Booths & Neighbor Hub) | Hassan, Nehan, Alishba | Day 24 | 4 | **COMPLETE** |
| **11.** | AI Concierge Chatbot (Groq Multi-Model + Live Context) | Humaam, Zoya, Alishba, Nehan, Hassan | Day 28 | 2 | **COMPLETE** |

- **CURRICULUM:** ACCP AI  
- **SEMESTER:** ADSE  
- **FACULTY:** Abdul Wadood Ahmed

---

## CERTIFICATE OF RECOGNITION

This certificate is proudly presented to the creators of **EventSphere Management OS** for their outstanding innovation and contribution to enterprise exhibition, trade show, and real-time conference management systems. The project reflects the team's dedication, creativity, and engineering professionalism in developing a responsive, secure, full-stack web platform backed by live WebSocket synchronization, mutex-protected floor inventory, and role-based operations portals. This recognition honors their continuous effort, technical excellence, and commitment to quality, setting a benchmark standard in modern event and expo management software.

**Faculty:** Abdul Wadood Ahmed

---

## ACKNOWLEDGEMENT

We would like to express our heartfelt gratitude to **Sir Abdul Wadood Ahmed** for his constant guidance, technical mentorship, and motivation throughout the design and development of **EventSphere Management OS**. His valuable insights inspired us to push every architectural and UI detail to production quality. We are also thankful to all our group members—**Syed Humaam Ahmed**, **Hassan**, **Nehan Naeem**, **Zoya Anwer**, and **Alishba**—for their cooperation, dedication, and collaborative teamwork that brought this platform to completion. Our deepest gratitude goes to our families for their patience, love, and encouragement during this journey. Finally, we extend our appreciation to everyone who provided the resources, tools, and environment that made this project possible.

---

## SYNOPSIS

**EventSphere Management OS** is a comprehensive full-stack MERN (`MongoDB`, `Express`, `React 19`, `Node.js`) and `Socket.IO` web application engineered to automate, unify, and modernize global trade shows, B2B summits, and multi-hall exhibitions.

It empowers **Attendees** to register for digital passes, generate cryptographically backed rotating QR/NFC badges, customize multi-track conference schedules with persistent reminders, discover exhibitors, request 1-on-1 B2B meetings, and submit verified feedback. It enables **Exhibitors** to apply to expos, claim and reserve booths using an atomic **10-minute mutex lock**, capture walk-up sales leads via CRM (`Hot`/`Warm`/`Cold`) with `.csv` export, manage staff passes, and coordinate with neighboring booths. Finally, it equips **Organizers / Admins** with complete lifecycle CRUD over expos, exhibitor compliance approvals, booth inventory allocation, live schedule publishing, emergency venue broadcasts, SMTP email delivery, and exportable analytics.

By replacing fragmented spreadsheets, manual floor plans, and uncoordinated check-in desks with a single synchronized operating system, EventSphere improves throughput, eliminates double-bookings, and delivers an engaging dark-obsidian glassmorphic user experience across desktop and mobile devices.

---

## CATEGORIES

**EventSphere Management OS** organizes exhibition services and platform capabilities into clear operational categories tailored to each stakeholder group:

1. **Public Expo & Floor Discovery**
   - **Global Expos & Summits (`/expos`):** Browse platinum trade shows, AI compute summits, biotech exhibitions, and EV mobility events filtered by industry, city, and live capacity.
   - **Interactive 2D Floor Plan (`/floor-plan`):** Real-time booth matrix across `Hall A (Robotics)`, `Hall B (Autonomous Mobility)`, and `Hall C (Edge AI)` supporting `Standard` (`10×10 ft`), `Corner` (`15×15 ft`), and `Island` (`20×20 ft`) booths with atomic mutex reservations.
2. **Identity, Digital Passports & Turnstile Security**
   - **Passports & NFC Badges (`/passports` & `/security`):** `VIP Platinum`, `Exhibitor Lead-Capture`, and `Keynote & Media` tiers featuring revolving QR payloads, real-time Badge & QR credential verification (`POST /api/registrations/verify-pass`), and live floor/pass telemetry.
   - **Hardened Authentication (`/login` & `/register`):** Double-submit CSRF protection, `HttpOnly` JWT sessions, Google & GitHub OAuth 2.0, RFC-6238 TOTP Two-Factor Authentication QR enrollment, password recovery codes via Gmail SMTP, and avatar upload support.
3. **Role-Specific Management Portals (`/dashboard/*`)**
   - **Organizer / Admin Command (`/dashboard/organizer`):** Expo CRUD, Exhibitor Approval FSM, Account Provisioning, Booth Inventory Allocation, Schedule Builder, and Live Turnstile & Analytics Telemetry.
   - **Exhibitor Hub (`/dashboard/exhibitor`):** Lead Scanner CRM, Mutex Booth & Profile Management, Booth Staff & B2B Meeting Scheduler, and Organizer/Neighbor Communication Hub.
   - **Attendee Workspace (`/dashboard/attendee`):** Personal Digital Pass & PDF Ticket Download, My Schedule & Persistent Reminder Toggles, Exhibitor Finder, and Event Feedback & Support Tickets.

---

## DISTRIBUTION

The **Distribution & Multi-Hall Floor Architecture** in EventSphere Management OS enables attendees, exhibitors, and logistics crews to navigate large multi-hall venues with zero ambiguity:

- **Segmented Exhibition Concourses (`Halls A, B & C`):** Every expo partitions inventory across specialized concourses—such as **Hall A (Robotics — Moscone North)**, **Hall B (Autonomous Mobility — Moscone West)**, and **Hall C (Edge AI)**—each with explicit floor-load ratings (`350–650 lbs/sq ft`), electrical drops (`30A 120V` up to `100A 3-Phase`), dedicated fiber lines, freight marshalling gates, and move-in windows.
- **Live Facility & Concourse Amenities:** Each hall surfaces critical venue distribution points including Keynote Stages, Freight Docks, VIP Lounges, Restroom Concourses, Executive Catering Pavilions, Paramedic Stations, Heavy Freight Lifts, and DESFire EV3 Turnstile Gates.
- **Real-Time Socket.IO Distribution & Cloud Deployment:** State changes triggered by booth holds, bookings, schedule updates, and organizer emergency broadcasts propagate immediately through `expo_<expoId>_<hall>` WebSocket rooms, deployed on **Vercel Multi-Services** with MongoDB Atlas persistence and memory-store continuity.

---

## ABOUT THE WEBSITE

The **EventSphere Management OS** website is an interactive, responsive, and high-performance web platform crafted with **React 19**, **Tailwind CSS**, **Three.js / WebGL**, **GSAP ScrollTrigger**, and **Framer Motion**. Designed around a cohesive carbon-obsidian aesthetic accented with high-contrast electric lime (`#d2ff00`), crisp typography (`Space Grotesk` / `Inter` / `JetBrains Mono`), floating glassmorphic navigation (`TopHeader` + macOS-inspired `DockNavbar`), and an adaptive hardware performance profiler (`perf-high` down to `perf-low`), the site loads fast across laptops, tablets, and mobile browsers while delivering real-time multi-role exhibition workflows.

---

## PROBLEM STATEMENT — EVENTSPHERE MANAGEMENT OS

Large trade shows, conferences, and industry expos coordinate thousands of delegates, hundreds of competing exhibitors, rigid booth power/freight logistics, shifting session timetables, and high-throughput entrance gates. Legacy event operations commonly rely on static PDF floor plans, disconnected email threads, manual spreadsheets for booth assignments, and paper attendance sheets—resulting in double-booked exhibitor spaces, lost sales leads, stale schedules, delayed check-ins, and weak operational visibility for organizers.

To resolve these bottlenecks, **EventSphere Management OS** provides a unified, automated platform that:
1. Prevents race conditions and double-bookings on popular floor booths using an atomic **10-minute mutex lock** backed by real-time Socket.IO broadcasts.
2. Synchronizes conference agendas, capacity counts, digital pass issuance, and turnstile entry checks into one real-time database.
3. Empowers organizers, exhibitors, and attendees with tailored, strictly role-isolated (`RBAC` + tenant ownership checks) dashboards, exportable `.csv`/`.ics`/`.pdf`/`.json` artifacts, SMTP notifications, and an integrated **Groq AI Concierge**.

---

## STANDARDS PLAN

To guarantee enterprise quality, reliability, security, and maintainability, the following engineering and documentation standards are enforced across EventSphere Management OS:

1. **Clear Modular Documentation & Comments:** Every backend controller, middleware guard, Mongoose schema, and React state reducer documents its intent, transitions, and side effects concisely.
2. **Explicit Finite State Machines (FSMs):** Status transitions for exhibitor applications (`pending` → `approved` / `flagged` / `rejected`), booths (`available` → `held` → `booked`), meetings, and tickets are strictly validated against shared server/client FSM tables (`stateMachines.js`).
3. **Security-by-Default Coding Standards:** Bcrypt (`12` rounds) password hashing, `HttpOnly` JWT cookies, double-submit CSRF tokens, Helmet security headers, NoSQL/XSS input sanitization, rate limiting, and zero plaintext secret leaks.
4. **Adaptive Frontend UI & Accessibility:** Responsive grids (`sm`, `md`, `lg`), keyboard-accessible modal portals with reference-counted scroll locks, semantic headings, and adaptive WebGL gating for low-spec hardware.
5. **Automated Test & Verification Suite:** All REST routes, RBAC rules, BOLA boundaries, CSRF validation, and concurrent booth lock behavior are verified via `npm test` (`server/tests/api.test.js` and `client/tests/`) alongside production builds (`npm run build`).

---

## DOCUMENTATION

Structured project documentation provides clarity for maintainers, reviewers, and faculty evaluation. For **EventSphere Management OS**, the complete design documentation covers:

### ER DIAGRAM

```mermaid
erDiagram
    USER ||--o{ REGISTRATION : "holds pass"
    USER ||--o{ EXHIBITOR : "owns application"
    USER ||--o{ BOOTH : "holds / books"
    USER ||--o{ SCHEDULE : "bookmarks / mutes"
    USER ||--o{ MEETING : "initiates / hosts"
    USER ||--o{ TICKET : "submits / receives"

    EXPO ||--o{ BOOTH : "contains inventory"
    EXPO ||--o{ EXHIBITOR : "hosts pavilion"
    EXPO ||--o{ SCHEDULE : "runs tracks"
    EXPO ||--o{ REGISTRATION : "issues passes"
    EXPO ||--o{ LEAD : "scopes capture"

    EXHIBITOR ||--o{ LEAD : "qualifies CRM"
    EXHIBITOR ||--o| BOOTH : "occupies assigned"

    USER {
        ObjectId _id PK
        String name
        String email UK
        String role "attendee | exhibitor | admin"
        String authProvider "local | google | github"
        String company
        String badgePassId
        Boolean mfaEnabled
    }

    EXPO {
        ObjectId _id PK
        String title
        String slug UK
        String industry
        String venue
        String city
        Date startDate
        Date endDate
        Number totalBooths
        Number availableBooths
        String status "upcoming | active | live | completed"
    }

    BOOTH {
        ObjectId _id PK
        Mixed expoId FK
        String hall
        String boothNumber UK
        String type "standard | corner | island"
        Number price
        String status "available | held | booked"
        Mixed heldBy FK
        Date holdExpiresAt
        Mixed bookedBy FK
    }

    EXHIBITOR {
        ObjectId _id PK
        Mixed userId FK
        String expoId FK
        String company
        String tier
        String hall
        String floorPlanId
        String status "pending | approved | flagged | rejected"
        Array products
        Array staff
    }

    SCHEDULE {
        ObjectId _id PK
        Mixed expoId FK
        String day
        String startTime
        String stage
        String track
        String title
        Number capacity
        Number registeredCount
        Array registeredAttendees
        Array mutedReminderAttendees
    }

    REGISTRATION {
        ObjectId _id PK
        Mixed userId FK
        Mixed expoId FK
        String passType "vip | exhibitor | speaker | general"
        String dynamicQrSeed
        String nfcTagId
        Boolean checkInStatus
        String gateUsed
    }

    LEAD {
        ObjectId _id PK
        Mixed exhibitorId FK
        Mixed attendeeId FK
        String name
        String company
        String score "Hot | Warm | Cold"
        String capturedMethod "nfc_tap | qr_scan | manual"
    }

    MEETING {
        ObjectId _id PK
        Mixed userId FK
        String exhibitorName
        String booth
        String attendeeName
        String time
        String topic
        String status "pending | confirmed | requested | cancelled"
    }

    TICKET {
        ObjectId _id PK
        Mixed userId FK
        String sender
        String target
        String category
        Number rating
        String subject
        String priority "low | medium | high"
        String status "open | resolved | answered | sent"
    }
```

### Certificate of Completion

Acknowledges the successful design, architecture, implementation, security hardening, and cloud deployment of **EventSphere Management OS** by the ACCP AI — ADSE project group under the supervision of Faculty **Abdul Wadood Ahmed**.

### Table of Contents

1. [Navigation Bar & Floating Dock](#navbar)
2. [Home Page & Interactive Showcase](#home)
3. [Expos Directory (About & Events Overview)](#expos-directory)
4. [Interactive 2D Floor Plan & Booth Allocation](#floor-plan)
5. [Digital Passports & Services Tiers](#passports--services)
6. [Conference Schedule](#conference-schedule)
7. [Exhibitor Hub & Pavilions](#exhibitor-hub)
8. [System Status & Pass Verification (`/security`)](#system-status--pass-verification)
9. [Footer](#footer)
10. [Login Page](#login-page)
11. [Register Page](#register-page)
12. [Organizer / Admin Portal Pages](#organizer--admin-portal)
13. [Exhibitor Portal Pages](#exhibitor-portal)
14. [Attendee Portal Pages](#attendee-portal)
15. [AI Assistant Chatbot](#chatbox)

---

## SCREEN-BY-SCREEN DESIGN SHOWCASE

### NAVBAR

Used to navigate effortlessly across every public view and authenticated role portal using the top fixed brand/session bar (`TopHeader`) paired with the floating bottom magnification dock (`DockNavbar`).

![Navbar and Hero Navigation](screenshots/01-home-hero-navbar.png)

---

### HOME

The primary landing experience featuring the interactive 3D WebGL perspective cubes backdrop, dynamic flipping headlines, pointer-highlighted calls to action, live platform telemetry, horizontal feature showcase, interactive FAQ accordion, and CTA gateway.

![Home Page Hero](screenshots/01-home-hero-navbar.png)

![Home Page Telemetry and Highlights](screenshots/02-home-telemetry.png)

![Home Page FAQs](screenshots/03-home-faq.png)

---

### EXPOS DIRECTORY

Full directory of upcoming and live flagship expositions with industry, city, and keyword filtering plus rich event modal cards.

![Expos Directory](screenshots/06-expos.png)

---

### FLOOR PLAN

Interactive 2D exhibition concourse (`Hall A`, `Hall B`, `Hall C`) where exhibitors and organizers inspect booth dimensions, 3-phase power specs, live occupancy (`available` / `held` / `booked`), and trigger 10-minute atomic mutex holds.

![Interactive 2D Floor Plan](screenshots/07-floor-plan.png)

---

### PASSPORTS & SERVICES

Credential showcase and simulated turnstile verification gateway covering `VIP Platinum All-Access`, `Exhibitor Lead-Capture`, and `Keynote & Media` passes with dynamic QR seeds and DESFire EV3 turnstile scanning.

![Digital Passports and Services](screenshots/08-passports.png)

---

### CONFERENCE SCHEDULE

Multi-day, multi-track agenda explorer supporting format filters (`Keynote`, `Technical Workshop`, `Panel Debate`, `Fireside Chat`), one-click seat reservation, and calendar export.

![Multi-Track Schedule](screenshots/09-schedule.png)

---

### EXHIBITOR HUB

Curated partner directory grouped by international delegations and pavilions with product tags, compliance certifications, demo slots, and 1-on-1 B2B meeting request modals.

![Exhibitor Hub](screenshots/10-exhibitors.png)

---

### SYSTEM STATUS & PASS VERIFICATION

Real backend health telemetry (`/api/health`), live booth hold counters, Socket.IO connection indicator, an interactive **Badge & QR Pass Verifier** backed by `POST /api/registrations/verify-pass`, current browser session/2FA status, live floor/pass activity stream, and accurate platform security architecture briefs.

![System Status and Pass Verification](screenshots/11-security.png)

---

### FOOTER

Persistent multi-column directory featuring live API latency telemetry, network status badge, quick links across routes and role portals, and platform trust indicators.

![Footer Section](screenshots/04-footer.png)

---

### LOGIN PAGE

Secure sign-in gateway featuring StainedGlass reveal animation, password visibility toggle, 6-digit password recovery workflow via SMTP email, RFC-6238 TOTP MFA challenge, and Google / GitHub OAuth 2.0 integration.

![Login Page](screenshots/13-login.png)

---

### REGISTER PAGE

Streamlined attendee onboarding with client-side image compression avatar upload, real-time password strength meter, GDPR/badge consent verification, and social OAuth quick registration.

![Register Page](screenshots/12-register.png)

---

### ORGANIZER / ADMIN PORTAL

#### ORGANIZER OVERVIEW
Central command dashboard summarizing total revenue potential, booth utilization donut charts, pending approvals, and real-time operational alerts.

![Organizer Overview](screenshots/14-organizer-overview.png)

#### ORGANIZER EXPO EVENTS
Create, inspect, edit, and delete global expositions with live booth allocation counters and lifecycle status controls.

![Organizer Expo Events](screenshots/15-organizer-expos.png)

#### ORGANIZER CONTRACTS & EXHIBITORS
Review submitted exhibitor applications, verify compliance documents, transition status (`pending` / `approved` / `flagged` / `rejected`), and assign floor booths.

![Organizer Contracts and Exhibitors](screenshots/16-organizer-contracts.png)

#### ORGANIZER ADMINS & ACCOUNTS
Audit registered attendees, exhibitors, and administrators, search user accounts, and review provisioning policies.

![Organizer Admins and Accounts](screenshots/17-organizer-accounts.png)

#### ORGANIZER BOOTH INVENTORY
Manage physical booth slots across halls, inspect held mutex timers, assign or release booths immediately, and add custom booth SKUs.

![Organizer Booth Inventory](screenshots/18-organizer-inventory.png)

#### ORGANIZER SCHEDULE BUILDER
Author, update, or remove conference sessions, speakers, stages, and room capacities with instant WebSocket synchronization.

![Organizer Schedule Builder](screenshots/19-organizer-schedule.png)

#### ORGANIZER ANALYTICS & TURNSTILES
Monitor live gate check-ins, download executive analytics CSVs or audit JSON snapshots, dispatch venue-wide Emergency Broadcasts, and resolve support tickets.

![Organizer Analytics and Turnstiles](screenshots/20-organizer-analytics.png)

---

### EXHIBITOR PORTAL

#### EXHIBITOR OVERVIEW
Unified workspace showing active booth status, captured leads breakdown chart, confirmed B2B meetings, and quick navigation tiles.

![Exhibitor Overview](screenshots/21-exhibitor-overview.png)

#### EXHIBITOR LEAD SCANNER CRM
Capture walk-up attendee leads, classify qualification tiers (`Hot`, `Warm`, `Cold`), attach technical notes, filter results, and export leads to `.csv`.

![Exhibitor Lead Scanner CRM](screenshots/22-exhibitor-crm.png)

#### EXHIBITOR BOOTH & PROFILE
Reserve or inspect floor booth slots across halls, maintain company tagline/products, and verify compliance document approvals.

![Exhibitor Booth and Profile](screenshots/23-exhibitor-booth.png)

#### EXHIBITOR STAFF & MEETINGS
Manage booth personnel badges (`Active` staff roster) and approve, decline, or reschedule incoming attendee 1-on-1 B2B meeting requests.

![Exhibitor Staff and Meetings](screenshots/24-exhibitor-staff.png)

#### EXHIBITOR COMMUNICATION HUB
Send direct inquiries to EventSphere organizers and exchange contact cards cleanly with neighboring pavilion booths.

![Exhibitor Communication Hub](screenshots/25-exhibitor-comm.png)

---

### ATTENDEE PORTAL

#### ATTENDEE OVERVIEW
Personal summit command center highlighting active digital badge status, bookmarked sessions, scheduled B2B meetings, and quick actions.

![Attendee Overview](screenshots/26-attendee-overview.png)

#### ATTENDEE PASSPORT & MATERIALS
View dynamic rotating QR credentials, run turnstile pass verification checks, switch pass tiers, and download printable `.pdf` event passes.

![Attendee Passport and Materials](screenshots/27-attendee-passport.png)

#### ATTENDEE SCHEDULE & REMINDERS
Manage reserved conference sessions, enroll in open technical workshops, export `.ics` calendar files, and toggle database-persisted **Reminder ON / Mute** states.

![Attendee Schedule and Reminders](screenshots/28-attendee-schedule.png)

#### ATTENDEE EXHIBITOR FINDER
Search approved exhibitors by name, pavilion, or booth code and send 1-on-1 B2B meeting requests directly from the workspace.

![Attendee Exhibitor Finder](screenshots/29-attendee-exhibitors.png)

#### ATTENDEE FEEDBACK & SUPPORT
Submit 1–5 star ratings across event categories, log support tickets, and track organizer resolutions in real time.

![Attendee Feedback and Support](screenshots/30-attendee-feedback.png)

---

### CHATBOX

Always-accessible floating **EventSphere AI Concierge** powered by Groq multi-model failover with live floor booth inventory context, schedule lookup, and clickable deep-link routes.

![EventSphere AI Concierge Chatbot](screenshots/05-ai-chatbot.png)
