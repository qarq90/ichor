Here's a fuller plan for Haema, built on the stack you picked. I've filled the gaps and flagged a few things that will cause trouble if you leave them as they are.

---

## 1. Architecture: three things to fix first

**1. You need a separate backend server.** Socket.io needs a long-running Node process. Next.js on Vercel (and most serverless hosts) can't hold WebSocket connections. You also have three clients that should share one API. So add:

```
/server   → Node + Express (or Hono) + Socket.io
```

This one server handles the REST API, the real-time events and the scheduled jobs. Host it on Render, Railway or Fly.io. The two Next.js apps and the Expo app all call it.

**2. Context API is fine for UI state, not for server data.** Use Context for auth, the theme and the selected blood bank. Use **TanStack Query** for anything fetched from the API, because it gives you caching, refetching and loading states for free. Context alone gets messy quickly.

**3. Pinata/IPFS is public by default.** Never upload medical reports or ID proofs as public files. Use Pinata's **private files** with signed, time-limited URLs for sensitive documents. Keep public IPFS for things that are meant to be shared, like donation certificates (see the creative features below).

---

## 2. Complete tech stack

| Layer | Choice | Why |
|---|---|---|
| Monorepo | **pnpm workspaces + Turborepo** | Shared code across all 3 apps |
| Language | **TypeScript** everywhere | Shared types between client and server |
| Web | Next.js (App Router), shadcn/ui, Tailwind | Your pick |
| Admin tables/charts | **TanStack Table**, shadcn Charts (Recharts) | Inventory grids, analytics |
| Mobile | Expo + **Expo Router**, **NativeWind** (Tailwind for RN) | File-based routing like Next |
| Backend | Express/Hono + Socket.io | Single API for all clients |
| Database | NeonDB (Postgres) + **Drizzle ORM** | Type-safe, works with Neon's serverless driver |
| Geo queries | **PostGIS** extension on Neon | "Donors within 5 km" queries |
| Validation | **Zod** (shared package) | Same schemas on client and server |
| Forms | react-hook-form + Zod | Web and mobile |
| Server state | TanStack Query | Web and mobile |
| Auth | Clerk (`@clerk/nextjs`, `@clerk/clerk-expo`, `@clerk/express`) | Roles via `publicMetadata` |
| Files | Pinata (private + public) | Reports, certificates, camp banners |
| Maps | Leaflet/react-leaflet (web), react-native-maps (mobile) | Free, no billing setup |
| Push | **Expo Notifications** | Emergency alerts |
| Email/SMS | Resend (email), MSG91 or Twilio (SMS/OTP) | Alerts when the app is closed |
| Jobs | node-cron in `/server` | Expiry checks, eligibility reminders |
| QR | `qrcode` (generate), `expo-camera` (scan) | Donor cards, bag labels |
| PDF | `@react-pdf/renderer` | Certificates, reports |
| i18n | next-intl / i18next | English + Hindi + one regional language |

### Revised repo structure
```
haema/
├── web/
│   ├── users/          Next.js (donor/recipient portal)
│   └── admin/          Next.js (blood bank staff + super admin)
├── mobile/
│   └── users/          Expo app
├── server/             Express + Socket.io + cron jobs
├── packages/
│   ├── db/             Drizzle schema, migrations, seed script
│   ├── validators/     Zod schemas
│   ├── types/          Shared TS types, socket event names
│   ├── utils/          Blood compatibility, eligibility logic
│   └── config/         Shared tsconfig, eslint, tailwind preset
├── turbo.json
└── pnpm-workspace.yaml
```

---

## 3. Roles (Clerk)

| Role | Uses | Can do |
|---|---|---|
| **Donor** | User web, mobile | Profile, book donations, respond to SOS |
| **Recipient/Requester** | User web, mobile | Raise blood requests, track them |
| **Blood bank staff** | Admin web | Inventory, appointments, fulfil requests |
| **Hospital staff** (optional) | Admin web | Request units for patients |
| **Super admin** | Admin web | Verify blood banks, manage everything |

One account can be both a donor and a requester. Use **Clerk Organizations** for blood banks, so each bank's staff only see that bank's data.

---

## 4. Essential features

### User web + mobile (same features, mobile-first)
- **Onboarding:** blood group, DOB, gender, weight, location, health questionnaire
- **Eligibility check:** the next eligible date, calculated from the last donation. Store the interval in config rather than hardcoding it, because it differs by gender and by country's guidelines.
- **Find blood banks and camps:** map plus list, filter by distance and blood group availability
- **Live stock view:** which banks nearby have O− right now
- **Book a donation appointment:** pick a bank or camp and a time slot
- **Raise a blood request:** patient details, blood group, component, units, urgency, hospital, prescription upload (private Pinata)
- **Track requests:** status timeline (Pending → Matched → Fulfilled)
- **Donation history:** each donation with its certificate
- **Notifications:** emergency requests nearby, appointment reminders, "you're eligible again"
- **Digital donor card:** a QR code for check-in at camps

### Admin web
- **Dashboard:** stock by blood group and component, units expiring soon, open requests
- **Inventory management:** track each blood unit individually (not just counts). Each unit has an ID, blood group, component (whole blood/RBC/platelets/plasma), collection date, expiry date and status (Available, Reserved, Issued, Expired, Discarded).
- **Donation intake:** scan the donor QR, run screening, record the donation, auto-create the unit
- **Request management:** approve, reserve units, issue, reject with a reason
- **Appointments and camps:** create camps, manage slots, check-in list
- **Donor directory:** search and filter, contact donors for shortages
- **Expiry alerts:** a cron job flags units expiring within 3 to 7 days
- **Reports:** monthly collections and issues by group, exportable as PDF/CSV
- **Super admin:** verify new blood banks, manage users, view audit logs

### Core data model
```
users · donor_profiles · blood_banks · bank_staff
blood_units · donations · appointments · camps · camp_slots
blood_requests · request_matches · notifications
files (cid, visibility, owner) · audit_logs · badges · user_badges
```

### Real-time events (Socket.io)
| Event | From → To |
|---|---|
| `request:new` | Server → nearby compatible donors and banks |
| `request:status` | Server → requester |
| `donor:responded` | Server → requester and bank ("3 donors on the way") |
| `inventory:updated` | Server → admin dashboards, user stock views |
| `unit:expiring` | Server → bank staff |
| `appointment:checked_in` | Admin → donor |

Use **Socket.io rooms**: `bank:<id>`, `user:<id>`, `request:<id>`, and geo rooms by city.

---

## 5. Creative features to impress

Pick 4 to 6 and do them well rather than doing all of them badly. ⭐ marks the ones that demo best.

1. ⭐ **Emergency SOS radar.** A requester hits SOS and the system alerts compatible donors within 2 km, then 5 km, then 10 km if nobody responds. The requester sees a live map of responding donors, Uber-style. This shows off PostGIS, Socket.io and push notifications together, so make it your headline demo.

2. ⭐ **"Your blood saved a life" tracking.** Track each unit from donor to patient. When a donor's unit is issued to a hospital, they get a notification: *"Your donation from 12 Oct was used at City Hospital today ❤️"*. No patient details are shared. It's emotionally powerful in a viva, and the unit-level inventory gives it to you almost for free.

3. ⭐ **Tamper-proof certificates on IPFS.** Generate a PDF certificate, pin it publicly on Pinata and store the CID. A `/verify/<cid>` page proves the certificate is genuine. This is a real use for IPFS, not just file storage.

4. ⭐ **Shortage forecasting.** Use a moving average or linear regression on past issues per blood group to predict stock-outs: *"B− likely to run out in 4 days"*. Add a one-click action that notifies eligible B− donors nearby.

5. **Rare blood registry.** Add a special registry for rare types like the **Bombay blood group (hh)**, which is especially relevant in India. Rare donors get priority alerts. It shows domain research.

6. **Gamification.** Donation streaks, badges (First Drop, Lifesaver ×5, Emergency Hero), levels, and college/city leaderboards. Add a referral system as well.

7. **Inter-bank stock balancing.** Admins get suggestions like *"Bank A has 12 O+ expiring in 5 days; Bank B is short. Suggest a transfer?"* This cuts waste and is good for the "impact" section of your report.

8. **Blood compatibility explorer.** An interactive chart of who can give to whom, including component-specific rules. It's simple to build and nice to show.

9. **Demand/supply heatmap.** An admin map showing where requests come from against where donors are. It's useful for planning camps.

10. **Camp organizer mode.** A college or NGO creates a camp, shares a link or QR code, and tracks registrations and turnout live.

11. **Eligibility AI assistant (optional).** A chatbot that answers "Can I donate after a tattoo?" from a curated FAQ. Keep its answers grounded in your FAQ data so it doesn't invent medical advice.

12. **Offline donor card.** The mobile QR card still works without internet, which matters at camps with weak signal.

13. **Multi-language support** (English, Hindi and one regional language). Easy points for accessibility.

---

## 6. Roadmap (about 12 weeks)

| Week | Work |
|---|---|
| 1 | Monorepo setup, Clerk roles, Neon + Drizzle schema, seed script |
| 2–3 | `/server` API: users, banks, units, requests; Zod validation |
| 4–5 | Admin web: dashboard, inventory, donation intake, requests |
| 6–7 | User web: onboarding, eligibility, find banks, requests, history |
| 8–9 | Mobile app: same flows, push notifications, QR card |
| 10 | Real-time with Socket.io, SOS radar, cron jobs |
| 11 | Creative features (certificates, forecasting, gamification) |
| 12 | Testing, realistic seed data, deployment, report, demo script |

## 7. Tips for scoring well
- **Seed realistic data:** about 200 donors, 5 banks and 6 months of history, so the charts and forecasting look real in the demo.
- **Keep audit logs** for every inventory change. Examiners love traceability.
- **Prepare three diagrams:** system architecture, ER diagram and SOS sequence flow.
- **Script the demo:** raise an SOS on the phone, show the donor alert, the admin issuing a unit, and the donor's "you saved a life" notification. That one story covers your whole stack.
- **Security talking points:** role-based access, private files, rate limiting on SOS (to prevent spam), and Clerk JWT checks on every API route.

Want me to put this on a Whiteboard?