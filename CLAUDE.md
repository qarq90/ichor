# CLAUDE.md — Haema

> Guidance for Claude (and any AI assistant) working in this repository.
> Read this fully before making changes. When in doubt, follow this file over general habits.

---

## 1. Project Overview

**Haema** is a blood management system built as a final-year project. It connects blood **donors**, **recipients** (people raising requests), and **blood bank admins** in real time.

Three client apps share one backend:

| App | Path | Audience | Tech |
|---|---|---|---|
| User Web | `/web/users` | Donors & recipients | Next.js (App Router) + ShadCN + Tailwind |
| Admin Web | `/web/admin` | Blood bank admins | Next.js (App Router) + ShadCN + Tailwind |
| User Mobile | `/mobile/users` | Donors & recipients | React Native + Expo (Expo Router) + NativeWind |
| API + Real-time | `/server` | All clients | Node.js + Express + Socket.io |
| DB package | `/packages/db` | Server only | Drizzle ORM + NeonDB (Postgres) |
| Shared package | `/packages/shared` | All apps | Zod schemas, types, constants, domain logic |

**Current phase: MVP.** Build only MVP features (see §9) unless explicitly asked otherwise. Do not scaffold "creative" / post-MVP features speculatively.

**UI design is done by the developer.** Do NOT invent visual designs, color palettes, layouts, or restyle existing components unless asked.

**Web theme (set by the developer):** a clean clinical **dashboard** style (modelled on a medical-records dashboard reference) in **red, black and white only** (neutral greys allowed), **Outfit** sans-serif. Layout: soft grey canvas (`bg-background`), white cards with large radii (`card-soft rounded-[2rem]` for sections, `rounded-3xl` for items, near-zero shadow), an **icon rail** on the left (round icon buttons; active = filled black) plus a top bar (search pill, bell, avatar) — see `components/shell/` (users) and `admin-shell.tsx` (admin). Controls are pills (`rounded-full` buttons) and grey-filled inputs. Typography is quiet: titles `font-medium` (no extra-bold), small grey sentence-case labels (no uppercase tracking). Tokens in `app/globals.css`: `brand` (red: primary actions, alerts, ECG lines), `brand-soft`, `ink` (text), `canvas`, `surface`. Reuse `PageShell` / `PageHeader`, `EmptyState` / `LoadingRows`, status badges (`request-labels.tsx` / `status-badge.tsx`), `StockGrid`, and ShadCN components. Frosted `chip-frost` tags are only for stats floating over illustrations (`BloodDropArt`). Older names (`glass*`, `tile-red`, `spotlight`, `border-live`, `text-shimmer`) are kept only as calm aliases — don't add new uses. Motion stays subtle: `animate-page-in`, `<Reveal>`, `<CountUp>`, `animate-ecg`; respect `prefers-reduced-motion`.

**Light / dark theme:** `html[data-theme="dark"]` (never a React-rendered class, so re-renders can't clobber it), set before paint by `themeInitScript` and switched by `ThemeProvider` / `<ThemeToggle>` in `context/theme-context.tsx`. Use theme tokens (`bg-background`, `bg-card`, `bg-muted`, `text-foreground`, `text-muted-foreground`, `border-border`) rather than `bg-white` for anything that should flip. Filled black elements (active rail item, chips) are `bg-ink text-white dark:bg-white dark:text-black`. Mobile has no theme yet: use plain NativeWind primitives there with `// TODO(ui):`.

---

## 2. Tech Stack

- **Package manager:** pnpm (workspaces) — never use npm or yarn
- **Monorepo tooling:** Turborepo
- **Language:** TypeScript everywhere, `strict: true`
- **Web:** Next.js (App Router, Server Components by default), ShadCN UI, Tailwind CSS
- **Mobile:** Expo SDK (managed workflow), Expo Router, NativeWind, `react-native-maps`, `expo-notifications`
- **Auth:** Clerk (`@clerk/nextjs`, `@clerk/clerk-expo`, `@clerk/express`)
- **Database:** NeonDB (serverless Postgres) via Drizzle ORM + `@neondatabase/serverless`
- **API:** Express (REST, JSON) in `/server`
- **Real-time:** Socket.io (server in `/server`, `socket.io-client` in apps)
- **Validation:** Zod (schemas live in `/packages/shared`)
- **Client state:** React Context API for app-level state (auth session helpers, socket, theme); TanStack Query for all server data
- **File storage:** Filebase (S3-compatible API over IPFS, via `@aws-sdk/client-s3`) — see §11 before storing user documents
- **Maps:** Leaflet + OpenStreetMap (web), `react-native-maps` (mobile)
- **Charts (admin):** Recharts (via ShadCN charts)

Do not add new major dependencies (state libraries, ORMs, UI kits, CSS frameworks) without asking first. Small utilities (e.g. `date-fns`, `clsx`) are fine.

---

## 3. Repository Structure

```
haema/
├── CLAUDE.md
├── package.json              # root scripts, pnpm workspaces
├── pnpm-workspace.yaml
├── turbo.json
├── .env.example
│
├── web/
│   ├── users/                # @haema/web-users
│   │   ├── app/              # routes (App Router)
│   │   ├── components/       # app-specific components
│   │   ├── components/ui/    # ShadCN generated components (do not hand-edit casually)
│   │   ├── lib/              # api client, query hooks, utils
│   │   ├── context/          # React Context providers
│   │   └── middleware.ts     # Clerk middleware
│   └── admin/                # @haema/web-admin (same layout as users)
│
├── mobile/
│   └── users/                # @haema/mobile
│       ├── app/              # Expo Router routes
│       ├── components/
│       ├── lib/              # api client, query hooks, push setup
│       └── context/
│
├── server/                   # @haema/server
│   └── src/
│       ├── index.ts          # Express + Socket.io bootstrap
│       ├── routes/           # one router per resource
│       ├── controllers/      # request handling (thin)
│       ├── services/         # business logic (thick, testable)
│       ├── middleware/       # auth, role guard, validate, error handler
│       ├── sockets/          # socket auth, rooms, event emitters
│       ├── lib/              # filebase, push, logger
│       └── jobs/             # scheduled tasks (expiry sweep, reminders)
│
└── packages/
    ├── db/                   # @haema/db
    │   ├── src/schema/       # Drizzle tables, one file per domain
    │   ├── src/index.ts      # db client export
    │   ├── drizzle/          # generated migrations (never hand-edit)
    │   └── seed.ts           # demo seed data
    └── shared/               # @haema/shared
        └── src/
            ├── schemas/      # Zod schemas (request/response DTOs)
            ├── types/        # inferred + shared TS types
            ├── constants/    # blood groups, components, enums, socket event names
            └── domain/       # compatibility, eligibility, expiry logic (pure functions)
```

**Rules:**
- Apps never import from other apps. Shared code goes in `/packages/shared`.
- `@haema/db` is imported **only** by `/server` (and seed scripts). Clients never talk to the DB directly — always through the API.
- Keep `/packages/shared` free of Node-only or React-only code so it runs in web, mobile, and server.

---

## 4. Commands

Run from the repo root unless noted.

```bash
pnpm install                          # install all workspaces
pnpm dev                              # run everything (turbo)
pnpm dev --filter @haema/server       # API + sockets only
pnpm dev --filter @haema/web-users    # user web only
pnpm dev --filter @haema/web-admin    # admin web only
pnpm dev --filter @haema/mobile       # Expo dev server

pnpm build                            # build all
pnpm lint                             # eslint all
pnpm typecheck                        # tsc --noEmit all
pnpm test                             # vitest all

pnpm --filter @haema/db db:generate   # generate migration from schema changes
pnpm --filter @haema/db db:migrate    # apply migrations to Neon
pnpm --filter @haema/db db:studio     # Drizzle Studio
pnpm --filter @haema/db db:seed       # seed demo data
```

Default local ports: server `4000`, web-users `3000`, web-admin `3001`.

**Before declaring a task done:** run `pnpm typecheck` and `pnpm lint` for affected packages, and `pnpm test` if domain logic changed.

---

## 5. Environment Variables

Never commit `.env` files. Keep `.env.example` updated whenever a new variable is added.

```bash
# server/.env
DATABASE_URL=                 # Neon pooled connection string
CLERK_SECRET_KEY=
CLERK_PUBLISHABLE_KEY=
FILEBASE_ACCESS_TOKEN=
FILEBASE_SECRET_KEY=
FILEBASE_API_ENDPOINT=https://s3.filebase.io
FILEBASE_BUCKET_NAME=
FILE_ENCRYPTION_KEY=          # base64, 32 bytes; see §11
CORS_ORIGINS=http://localhost:3000,http://localhost:3001
PORT=4000

# web/users/.env.local and web/admin/.env.local
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000

# mobile/users/.env
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=
EXPO_PUBLIC_API_URL=          # use LAN IP, not localhost, on a physical device
EXPO_PUBLIC_SOCKET_URL=
```

- Only `NEXT_PUBLIC_*` / `EXPO_PUBLIC_*` vars may be read in client code. Secrets (`CLERK_SECRET_KEY`, `FILEBASE_SECRET_KEY`, `FILE_ENCRYPTION_KEY`, `DATABASE_URL`) are server-only.
- One shared env file is copied to `server/.env`, `packages/db/.env`, `web/users/.env.local`, `web/admin/.env.local` and `mobile/users/.env` (all git-ignored). That is safe only because Next and Expo inline nothing but prefixed vars — never give a secret a `NEXT_PUBLIC_` / `EXPO_PUBLIC_` name. Real values never go in `.env.example`.
- Validate env at server startup with a Zod schema; crash early on missing vars.

---

## 6. Coding Conventions

### General
- TypeScript strict; no `any` (use `unknown` + narrowing). No `@ts-ignore` without a comment explaining why.
- Named exports over default exports (except where Next.js/Expo Router require defaults: pages, layouts).
- File names: `kebab-case.ts`; React components: `PascalCase` component names in `kebab-case.tsx` files.
- Use `async/await`, never raw `.then()` chains.
- Dates: store as UTC `timestamp with time zone`; format for display with `date-fns` in `Asia/Kolkata` by default.
- Keep functions small; put business rules in `/server/src/services` or `/packages/shared/src/domain`, not in route handlers or components.
- Comment *why*, not *what*.

### Validation
- Every API input is validated with a Zod schema from `@haema/shared` via the `validate()` middleware.
- The same schema powers client forms (`react-hook-form` + `zodResolver`). Never duplicate a schema.

### Web (Next.js)
- Server Components by default; add `"use client"` only for interactivity, hooks, sockets, or Clerk client hooks.
- Data fetching from the API goes through TanStack Query hooks in `lib/queries/` (client) or a typed `apiFetch` helper (server components).
- Use ShadCN components from `components/ui`. Add new ones with `pnpm dlx shadcn@latest add <component>` inside the app folder.
- Forms: `react-hook-form` + Zod + ShadCN `Form`.

### Mobile (Expo)
- Expo Router file-based routes. Group tabs under `app/(tabs)/`, auth under `app/(auth)/`.
- Styling with NativeWind `className` only; no `StyleSheet.create` unless a NativeWind limitation forces it.
- Store Clerk tokens with `expo-secure-store` (Clerk token cache).
- Mirror web feature logic by reusing `@haema/shared` — don't re-implement compatibility/eligibility.

### Server (Express)
- Layering: `route → middleware (auth, role, validate) → controller → service → db`.
- Controllers stay thin: parse, call service, send response.
- Services throw typed `AppError(statusCode, code, message)`; a single error-handler middleware formats responses.
- Response shape:
  ```ts
  // success
  { data: T }
  // paginated
  { data: T[], meta: { page, pageSize, total } }
  // error
  { error: { code: string, message: string, details?: unknown } }
  ```
- REST routes are plural nouns under `/api/v1`: `/api/v1/requests`, `/api/v1/inventory`, `/api/v1/blood-banks`, `/api/v1/appointments`, `/api/v1/donations`, `/api/v1/me`.
- Use DB transactions for multi-table writes (e.g. recording a donation creates a `donations` row, `inventory_units` rows, and updates `donor_profiles.lastDonationDate`).

### Database (Drizzle)
- Schema files in `packages/db/src/schema/` (one per domain), re-exported from `schema/index.ts`.
- Table names `snake_case` plural; columns `snake_case`; TS properties `camelCase`.
- Every table has `id` (uuid, default random), `created_at`, `updated_at`.
- Use Postgres enums for `blood_group`, `component`, `request_status`, `urgency`, `unit_status`, `appointment_status`, `role`.
- **Never edit generated migrations.** Change the schema → `db:generate` → review the SQL → `db:migrate`.
- Never run destructive migrations (drop column/table) without asking.

### Git
- Conventional commits: `feat(server): ...`, `fix(web-admin): ...`, `chore(db): ...`, `refactor(shared): ...`.
- Scopes: `server`, `web-users`, `web-admin`, `mobile`, `db`, `shared`, `repo`.
- Small, focused commits. Do not commit or push unless asked.

---

## 7. Authentication & Authorization (Clerk)

- Roles live in Clerk `publicMetadata.role`: `"user"` (default) or `"admin"`.
- A matching `users` row exists in the DB keyed by `clerk_id`. It is created on first authenticated call to `GET /api/v1/me` (upsert) — or via Clerk webhook if added later.
- **Server is the source of truth.** Every protected route uses `requireAuth()` and, for admin routes, `requireRole("admin")`. Never trust a role sent by the client.
- `/web/admin` middleware blocks non-admins at the edge *and* the API re-checks. Both are required.
- Clients send the Clerk session token as `Authorization: Bearer <token>` (web: `getToken()`, mobile: `useAuth().getToken()`).
- Socket.io connections pass the token in `handshake.auth.token`; the server verifies it before joining any rooms.
- A user can only read/modify their own profile, requests, appointments, and documents. Enforce ownership checks in services.

---

## 8. Domain Rules (Critical — do not get these wrong)

All live as pure, unit-tested functions in `packages/shared/src/domain/`.

### Blood groups
`A+ A- B+ B- AB+ AB- O+ O-` (constant `BLOOD_GROUPS`). Treat rare groups (e.g. Bombay `hh`) as out of MVP scope.

### Red cell / whole blood compatibility (donor → recipient)
| Recipient | Can receive from |
|---|---|
| O- | O- |
| O+ | O-, O+ |
| A- | O-, A- |
| A+ | O-, O+, A-, A+ |
| B- | O-, B- |
| B+ | O-, O+, B-, B+ |
| AB- | O-, A-, B-, AB- |
| AB+ | all groups |

Expose: `canDonateTo(donor, recipient)`, `compatibleDonorsFor(recipient)`, `compatibleRecipientsFor(donor)`.
Plasma compatibility is reversed (AB is universal plasma donor) — implement separately as `canDonatePlasmaTo` if/when plasma matching is needed; never reuse the red-cell table for plasma.

### Donor eligibility (India / NBTC-based, keep configurable in `constants/eligibility.ts`)
- Age: 18–65 years
- Weight: ≥ 45 kg (whole blood 350 ml) / ≥ 55 kg (450 ml) — MVP uses a single `MIN_WEIGHT_KG = 45`
- Minimum interval since last whole-blood donation: **90 days (male)**, **120 days (female)**
- `checkEligibility(profile, today)` returns `{ eligible: boolean, reasons: string[], nextEligibleDate?: Date }`

These are guidance values for a student project, not medical advice. Keep them in one config file and surface a disclaimer in the UI.

### Component shelf life (default `expiresAt` = `collectedAt` + value)
| Component | Shelf life |
|---|---|
| Whole blood | 35 days |
| Packed RBC | 42 days |
| Platelets | 5 days |
| Fresh frozen plasma | 365 days |

### Inventory rules
- `unit_status`: `available → reserved → issued`, or `available → expired` / `discarded`.
- Issue units **FEFO** (first-expiring, first-out).
- A scheduled job (`server/src/jobs/expiry-sweep.ts`) marks past-expiry units `expired` (hourly).
- "Low stock" threshold per group is configurable (default < 5 available units).

### Requests
- `urgency`: `normal | urgent | critical`.
- `request_status`: `pending → approved → fulfilled`, or `rejected` / `cancelled`.
- Only admins approve/reject/fulfil. Only the requester can cancel (while `pending`/`approved`).
- On creation: broadcast `request:new` to compatible donors in the same city (see §10).

---

## 9. MVP Scope

### User (web + mobile — feature parity)
1. Sign up / sign in (Clerk) + onboarding (blood group, DOB, gender, weight, city, location)
2. Eligibility checker
3. Raise blood request (+ upload requisition/prescription to Filebase)
4. Live feed of compatible open requests, sorted by distance; respond "I can donate"
5. Blood bank finder (map + list) with live stock per group
6. Book donation appointment
7. My requests, my donations history
8. Notifications (socket in-app; Expo push on mobile)
9. Availability toggle

### Admin (web)
1. Dashboard: stock by group, expiring soon, open requests, today's appointments
2. Inventory CRUD (add / issue / discard; expiry + low-stock indicators)
3. Request management (verify document, approve/reject, reserve/issue, fulfil)
4. Record donation (transactional; updates inventory + donor last donation date)
5. Appointment management
6. Donor directory (filter by group, city, eligibility)
7. Live updates via Socket.io

### Post-MVP (do NOT build unless asked)
Blood journey tracker, SOS expanding-radius alerts, IPFS-verified donation certificates, QR donor card, shortage prediction, gamification/badges, demand heatmap, eligibility reminders, rare blood registry, multilingual UI.

---

## 10. Real-time (Socket.io)

Event names are constants in `packages/shared/src/constants/socket-events.ts` — never hard-code strings.

| Event | Direction | Room(s) | Payload |
|---|---|---|---|
| `request:new` | server → client | `group:<compatible>` ∩ `city:<city>` (donors), `admin` | `BloodRequestDTO` |
| `request:updated` | server → client | `request:<id>`, `user:<requesterId>`, `admin` | `BloodRequestDTO` |
| `response:new` | server → client | `user:<requesterId>`, `admin` | `RequestResponseDTO` |
| `inventory:changed` | server → client | `admin`, `bank:<bankId>` | `{ bankId, bloodGroup, available }` |
| `appointment:updated` | server → client | `user:<donorId>`, `admin` | `AppointmentDTO` |
| `notification:new` | server → client | `user:<userId>` | `NotificationDTO` |

**Room joining on connect (after token verification):**
- Everyone: `user:<userId>`
- Donors with a profile: `group:<bloodGroup>`, `city:<city>`
- Admins: `admin`
- Clients may request `request:<id>` / `bank:<bankId>` rooms; server checks access first.

**Rules:**
- Emit events **from services after the DB write commits**, never before.
- Clients treat socket events as cache-invalidation signals: update/invalidate the relevant TanStack Query keys rather than keeping parallel state.
- Persist important events to the `notifications` table so offline users see them later; also trigger Expo push for `request:new` (critical/urgent) and `appointment:updated`.
- One shared `SocketProvider` (Context) per app; reconnect with a fresh Clerk token.

---

## 11. File Storage (Filebase)

- Filebase is S3-compatible: `@aws-sdk/client-s3` with `endpoint: FILEBASE_API_ENDPOINT`, `region: "us-east-1"`, `forcePathStyle: true`. The IPFS CID is read back via `HeadObject` → `Metadata.cid`.
- Uploads go **client → server → Filebase**. Clients never receive Filebase keys or the encryption key.
- **IPFS content is public to anyone who has its CID**, even in a private bucket. So every user document is **encrypted on the server before upload** (AES-256-GCM, `server/src/lib/file-crypto.ts`) with `FILE_ENCRYPTION_KEY`. Never upload a document any other way.
  - Blob layout `[version][iv][tag][ciphertext]`; fresh IV per file; the object key is bound as AAD.
  - Object keys are random (`documents/<uuid>`); S3 `ContentType` is always `application/octet-stream`. Never put filenames, MIME types, user IDs or other PII in keys or S3 metadata — they are stored in the clear.
  - Losing or changing `FILE_ENCRYPTION_KEY` makes every stored document unreadable. Rotation needs a new format version + re-encryption job; ask before touching it.
- Store `objectKey`, `cid`, `mimeType` and `sizeBytes` in the DB, never a gateway URL.
- Downloads always go through the API: ownership/admin check → `downloadDocument()` (decrypts) → respond with the stored `mimeType`. No presigned URLs or gateway links: they would hand out ciphertext.
- Validate on the server by magic bytes, not the client's Content-Type (`server/src/lib/file-type.ts`): `ALLOWED_DOCUMENT_TYPES` / `MAX_DOCUMENT_BYTES` (PDF, JPEG, PNG; 5 MB) from `@haema/shared`, which client forms reuse.
- All Filebase calls go through `server/src/lib/filebase.ts` (`uploadDocument`, `downloadDocument`, `deleteDocument`).

---

## 12. Data Model (MVP tables)

`users`, `donor_profiles`, `blood_banks`, `inventory_units`, `blood_requests`, `request_responses`, `appointments`, `donations`, `notifications`, `push_tokens`.

Key relationships:
- `users 1—1 donor_profiles`
- `blood_banks 1—* inventory_units`, `appointments`, `donations`
- `blood_requests 1—* request_responses`; `users 1—* blood_requests`
- `donations 1—* inventory_units` (units created from a donation reference `donation_id`)

Add indexes on: `inventory_units(bank_id, blood_group, status, expires_at)`, `blood_requests(status, blood_group, city)`, `donor_profiles(blood_group, city, is_available)`, `notifications(user_id, read)`.

Distance sorting in MVP: Haversine in SQL on `lat/lng` columns (no PostGIS needed).

---

## 13. Security & Privacy

This app handles **health data**. Treat it carefully.

- Never log tokens, full documents, phone numbers, or medical details. Log IDs only.
- Never expose a donor's phone number or exact location to other users. Requesters see only donor first name + approximate distance; contact happens after admin confirmation.
- Rate-limit `POST /requests`, file uploads, and auth-sensitive routes (`express-rate-limit`).
- Use `helmet` and a strict CORS allowlist from `CORS_ORIGINS`.
- Parameterized queries only (Drizzle handles this — never build raw SQL with string concatenation).
- Admin actions (approve, issue, discard, record donation) should write an `audit` entry (`actorId`, `action`, `entityId`, timestamp) — add the table when implementing these endpoints.

---

## 14. Testing

- **Vitest** for `/packages/shared` (domain logic — compatibility, eligibility, expiry MUST have tests) and `/server` services.
- **Supertest** for key API routes (auth guard, role guard, request lifecycle).
- Write tests alongside new domain logic; table-driven tests for the compatibility matrix (all 64 donor/recipient pairs).
- Don't mock Drizzle for service tests if a test Neon branch is available; otherwise mock at the service boundary.

---

## 15. Seed Data

`packages/db/seed.ts` should create realistic demo data:
- 5 blood banks across one city (e.g. Indian city names/addresses)
- 1 admin + ~50 users with donor profiles spread across all blood groups
- ~200 inventory units with varied components, some expiring within 3 days, some expired
- ~15 blood requests across all statuses and urgencies
- Appointments for today and the coming week

Seed must be idempotent (safe to re-run: truncate then insert in dev only; refuse to run when `NODE_ENV=production`).

---

## 16. How Claude Should Work Here

- **Ask before:** adding major dependencies, changing the DB schema in a breaking way, changing auth/role logic, altering the folder structure, or touching UI design.
- **Plan first** for multi-file features: list the files you'll touch (shared schema → db → service → route → client hook → screen), then implement in that order.
- **Keep web and mobile in parity** for user features; if you implement a feature on one, note what remains on the other.
- **Reuse before writing:** check `@haema/shared` for an existing schema, type, constant, or domain function first.
- **Don't** create placeholder/demo pages, mock data in components, or unrequested README/docs files.
- **Don't** silently change domain constants (compatibility table, eligibility intervals, shelf lives).
- After changes, report briefly: what changed, which packages, and any follow-up needed (migrations to run, env vars to add).
