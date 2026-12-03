# EventSphere Management OS — User Guide & Walkthrough Tutorials

- **Live Primary App:** [https://eventspheremanagement-iota.vercel.app/](https://eventspheremanagement-iota.vercel.app/)
- **Secondary Mirror:** [https://eventsphere-lime-mu.vercel.app/](https://eventsphere-lime-mu.vercel.app/)

This guide covers end-to-end workflows for **Attendees**, **Exhibitors**, and **Organizers (Admins)** across EventSphere.

---

## 1. Account Onboarding & Security

### Signing Up (`/register`)
1. Open `/register` and choose your role: **Attendee**, **Exhibitor**, or **Organizer**.
   - **Organizer (`admin`) accounts** require a server-configured `ORGANIZER_INVITE_CODE` (unless `ALLOW_ADMIN_SIGNUP=true` in development) so uninvited public signups cannot elevate privileges.
2. Optionally upload a **Profile Avatar** (`PNG`, `JPG`, `WebP`, or `GIF`), enter your name, company, email, and strong password (`8+` characters with uppercase, lowercase, and a number or symbol).
3. Accept the credential and digital badge consent checkbox and submit **Sign up**.

### Signing In & Demo Access (`/login`)
- Sign in with your email and password, use a configured social sign-in option, or (when `ALLOW_DEMO_LOGIN=true` in local development) click **1-Tap Demo Access** after picking **Attendee**, **Exhibitor**, or **Organizer** on the role selector.
- **Forgot / Reset Password:** Click **Forgot password?**, request a 6-digit recovery code (`POST /api/auth/forgot-password`), enter the code and a new password, and sign in.
- **Two-Factor Authentication (MFA):** Click your avatar menu in the header (or inside your dashboard sidebar) to enroll or disable RFC-6238 TOTP authenticator MFA.

---

## 2. Attendee Guide (`/dashboard/attendee`)

1. **Discover & Register for Expos (`/expos`):**
   - Filter expos by industry, city, or search keywords and inspect dates, themes, and booth availability.
   - Register for an event pass (`/passports`) and inspect your rotating QR seed & simulated NFC turnstile verification.
2. **Browse Schedules & Manage Session Reminders (`/schedule` & Dashboard):**
   - Filter sessions by day, stage, track, or format (`Keynote`, `Panel Debate`, `Technical Workshop`, `Fireside Chat`).
   - Click **Save Session** to bookmark and reserve a seat (`POST /api/schedules/:id/register`), or export saved sessions as an `.ics` calendar file.
   - Inside `/dashboard/attendee` under **Schedule & Reminders**, toggle **Reminder ON / Mute** (`PATCH /api/schedules/:id/reminder`) — your preference is saved in the database and triggers browser notifications when permitted.
3. **Search Exhibitors & Book B2B Meetings (`/exhibitors` & `/floor-plan`):**
   - Search exhibitors by category, booth code, or product keywords.
   - Open an exhibitor card to send a **B2B Meeting Request** or view its booth position on the 2D floor plan (`/floor-plan`).
4. **Feedback & Support (`Feedback & Support` tab):**
   - Rate your experience (`1–5` stars), pick a category, and submit suggestions or issue tickets directly to organizers (`POST /api/tickets`).

---

## 3. Exhibitor Guide (`/dashboard/exhibitor`)

1. **Apply to an Expo:**
   - Newly registered exhibitor accounts can submit an expo application with company details, target expo, showcased products/services, and required compliance documents (`POST /api/exhibitors`).
2. **Reserve & Manage a Booth (`/floor-plan` & Dashboard):**
   - Inspect available booths on the floor grid (`/floor-plan`) and place an atomic **10-minute Mutex Hold** (`POST /api/booths/:id/hold`) before finalizing reservation (`POST /api/booths/:id/reserve`) so two companies never double-book the same booth.
   - Update your company tagline, contact info, compliance documents, showcased products, and booth staff details from `/dashboard/exhibitor` (`PATCH /api/exhibitors/:id`).
3. **Lead Capture CRM, B2B Meetings & Neighbor Collaboration:**
   - Log walk-up leads, qualify them (`Hot`, `Warm`, `Cold`), and export leads to `.csv`.
   - Confirm or reschedule incoming attendee meeting requests (`PATCH /api/meetings/:id`).
   - Open the **Communication Hub** tab to message organizers or exchange contact cards with neighboring booths.

---

## 4. Admin / Organizer Guide (`/dashboard/organizer`)

1. **Expo CRUD:**
   - Create, edit, and delete expo events (title, theme, industry, venue, city, dates, status, and booth capacity).
2. **Exhibitor Approval & Floor Plan Allocation:**
   - Review pending exhibitor applications, transition status (`pending` → `approved` / `flagged` / `rejected`), and assign specific floor booths (`POST /api/booths/:id/assign`). Rejecting an exhibitor automatically releases any held/assigned booth.
3. **Schedule Builder:**
   - Create, edit, and delete conference sessions with speakers, stages, formats, tracks, and capacities (`POST/PUT/DELETE /api/schedules`). Changes broadcast live via Socket.io.
4. **Analytics, Audit Export, Broadcasts & Support Queue:**
   - Monitor live booth occupancy, exhibitor status counts, session seat utilization, pass registrations, and support tickets (`/api/expos/analytics`), and export an executive **Analytics CSV**.
   - Export telemetry audit logs as `.json` or dispatch venue-wide **Emergency Broadcasts** (`POST /api/registrations/broadcast`) over Socket.io.
   - Resolve incoming attendee/exhibitor support tickets (`PATCH /api/tickets/:id`).

---

## 5. Frequently Asked Questions (FAQ)

- Full interactive FAQs covering booth locking SLAs, NFC turnstile speed, CRM lead export, and privacy/GDPR compliance are available directly on the homepage (`/#faq`) and on the Architecture & Security page (`/security`).
