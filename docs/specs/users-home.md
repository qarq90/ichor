# Home page (users app) — specification

| | |
|---|---|
| Apps | `web/users` (`/`) now; `mobile/users` later, with the same features (CLAUDE.md §16) |
| Users | Everyone: signed-out visitors, donors, and people requesting blood |
| Status | **On hold.** Decisions D1–D8 recorded on 7 Dec 2026 (§0.2). A build of this spec was rolled back the same day because it felt generic and plain; the page is back to its earlier static version (§0.1) until a new design is chosen. The shared compatibility functions and eligibility constants it needed were kept. |
| Related | [Profile and Settings spec](users-profile-settings.md), which the personal strip links to. Shared patterns are restated here so this spec stands alone. |

Eligibility shown on this page is guidance for a student project, not medical advice. The UI shows that disclaimer wherever eligibility appears (CLAUDE.md §8).

---

## 0. Context and decisions

### 0.1 What already exists

`app/page.tsx` renders, with data from `data/home.ts`:

- **Hero:** "Blood, when it's needed.", a one-line description, **Request blood** (`/requests/new`) and **Become a donor** (`/donate`).
- **Get started:** four cards: Find a blood bank, Donation camps, Can I donate?, Compatibility.
- **How a request works:** three steps: raise a request, donors are alerted, the blood bank verifies.
- **Privacy note:** phone numbers and exact locations are never shown, and documents are encrypted, with a link to `/privacy`.

There is no data fetching, no signed-in variation and no live content.

### 0.2 Decisions

| # | Topic | Decision |
|---|---|---|
| D1 | Output | This spec, then build the web page from it. |
| D2 | Signed in vs signed out | **One page for everyone.** Signed-in users also get a **personal strip** at the top. `/dashboard` stays the full personal view; the strip never grows into a second dashboard. |
| D3 | Live data | **Urgent requests near me**, **upcoming camps** and **impact numbers**. No stock levels on the home page. |
| D4 | Request blood when signed out | **Sign in, then the form.** The button goes to sign-in and comes back to `/requests/new`. |
| D5 | New sections | **Emergency help**, **For donors**, **Compatibility preview** and **FAQ highlights**, as well as the existing sections. |
| D6 | Location for "near me" | **City only.** Signed-in donors use the city on their profile; everyone else picks a city. The page never asks for browser location by itself. |
| D7 | Real time | Signed-in users get socket updates for urgent requests (CLAUDE.md §10); signed-out visitors get the list refreshed every 60 seconds. |
| D8 | Platforms | **One spec for web and mobile; web is built first.** |

### 0.3 Where decisions meet existing plans

| Topic | Issue | How this spec handles it |
|---|---|---|
| Urgent requests shown to signed-out visitors (D3) | Requests carry patient and medical details (CLAUDE.md §13). | A separate, **public, redacted** list: blood group, units, urgency, area and time posted only (§2.4). Nothing that could identify the patient. |
| Upcoming camps (D3) | Camps aren't in the MVP data model (CLAUDE.md §12). | The section is specified, but **hidden until a camps API exists**. No placeholder appears before then. |
| Impact numbers (D3) | Small numbers in one city could point to real people ("1 donation today"). | City-wide totals over the last 30 days only, shown only above a minimum (§2.8). |
| Compatibility preview (D5) | The rules must not be re-implemented in the page. | Uses `compatibleDonorsFor` and `compatibleRecipientsFor` from `@haema/shared` (CLAUDE.md §8). Those functions don't exist yet; they're built, with the 64-pair table test, before this section. |

---

## 1. Layout

### 1.1 Order of sections

| # | Section | Shown to | Data |
|---|---|---|---|
| 1 | Personal strip | Signed in | API (§2.1) |
| 2 | Hero | Everyone | Static |
| 3 | Emergency help | Everyone | Static, plus blood bank numbers from the API |
| 4 | Urgent requests near me | Everyone | API, live (§2.4) |
| 5 | Get started | Everyone | Static (existing) |
| 6 | How a request works | Everyone | Static (existing) |
| 7 | For donors | Everyone; adapts for donors | Static |
| 8 | Compatibility preview | Everyone | `@haema/shared` |
| 9 | Upcoming camps | Everyone, once camps exist | API |
| 10 | Impact numbers | Everyone | API |
| 11 | FAQ highlights | Everyone | Static, from the FAQ content |
| 12 | Privacy note | Everyone | Static (existing) |

The personal strip goes above the hero because returning users come for their own status. Emergency help and urgent requests come straight after the hero because they're the most time-critical things on the page.

### 1.2 Patterns used throughout

- **P1. Live sections load on their own.** Each section that uses the API has its own TanStack Query hook in `lib/queries/home.ts`, its own skeleton while loading, and its own empty and error states. One failing section never blanks the page.
- **P2. Not connected yet.** Until an endpoint exists, the section shows the existing `NotConnected` state. It never shows made-up data (CLAUDE.md §16).
- **P3. Static content lives in `data/home.ts`**, typed in `types/home.ts`, as it does now.
- **P4. No personal data in public responses.** Every endpoint this page calls while signed out returns only the fields listed in this spec. The server builds these responses; the client never filters a fuller object.
- **P5. Server Components by default.** Static sections render on the server. Only the personal strip, the live lists, the city picker and the compatibility preview are client components.

---

## 2. Sections

### 2.1 Personal strip (signed in)

A row of up to three compact tiles under a greeting: **"Good evening, Asha"** (first name from Clerk, greeting based on the time in `Asia/Kolkata`).

| Tile | Shown when | Content | Links to |
|---|---|---|---|
| Eligibility | User has a donor profile | **You can donate** or **You can donate again from 14 Jan 2027**, from `checkEligibility` in `@haema/shared` | `/profile` |
| Availability | User has a donor profile | **Available**, **Not available** or **Paused until 21 Dec**. Read-only here; changing it happens on Profile. | `/profile` |
| My requests | User has open requests | **2 open requests**, with the latest status change, e.g. "Approved at City Blood Bank, 2 h ago" | `/requests` |
| Next appointment | User has an upcoming appointment | Date, time and blood bank | `/appointments` |

- At most three tiles show, in the order above. If more apply, the strip ends with **See your dashboard**.
- A signed-in user with no donor profile and no open requests sees one tile: **Become a donor**, leading to the donor part of onboarding.
- The strip never shows medical details beyond the eligibility line, and never the reasons, which stay on Profile.

### 2.2 Hero

Keeps the existing title, description and two buttons, with these changes:

- **Request blood:** signed in, goes to `/requests/new`. Signed out, goes to sign-in with a return to `/requests/new` (D4). The button text stays the same in both cases.
- **Become a donor:** signed out, goes to sign-up, then the donor part of onboarding. Signed in without a donor profile, goes to onboarding. **Hidden for existing donors**, whose strip already covers it.

### 2.3 Emergency help

A bordered block titled **Need blood urgently?**

- **Raise an urgent request**, which follows the same sign-in rule as the hero button.
- **Call a blood bank:** the phone numbers of up to three blood banks in the selected city, from `blood_banks`. These are the banks' public numbers, never a person's. **See all blood banks** links to `/blood-banks`.
- A line telling the reader to contact the hospital or emergency services first in a medical emergency.
- Any national helpline number is added only once the developer confirms the correct one. The spec doesn't name one.

### 2.4 Urgent requests near me

A list of open requests with urgency **critical** or **urgent** in the selected city, newest first, at most 5, with **See all requests** linking to `/requests`.

**Each row shows only:**

| Field | Example |
|---|---|
| Blood group | **O−** badge |
| Units | 2 units |
| Urgency | Critical / Urgent badge, using the existing request status and urgency labels |
| Area | The hospital's locality, e.g. "Andheri East". Not the hospital name for signed-out visitors. |
| Posted | "12 min ago" |

**Signed-in donors also see:**
- **You can help** on rows their blood group can give to (`canDonateTo` from `@haema/shared`), and those rows listed first.
- Approximate distance, e.g. "about 4 km", from their rounded location.
- **I can donate**, which opens the request page to respond. Nothing is offered from the home page itself.

**Never shown:** patient name or initials, age, diagnosis, documents, the requester's name or contact, or the exact hospital address.

**Live updates (D7):**
- Signed in: `request:new` and `request:updated` socket events invalidate the list's query key, so it refreshes (CLAUDE.md §10). Event names come from the shared constants.
- Signed out: the list refetches every 60 seconds and whenever the tab regains focus.
- A newly arrived row is announced to screen readers through a polite live region, at most once every 30 seconds.

**City picker (D6):** a small **in Mumbai ▾** control in the section header. For signed-in donors it defaults to their profile city. Otherwise it defaults to the last city picked, stored in localStorage, and shows **Choose your city** when none has been picked. The same city drives §2.3, §2.6 and §2.8.

**Empty state:** "No urgent requests in Mumbai right now", with **Become a donor** for visitors who aren't donors.

### 2.5 For donors

Three short points with an illustration from the existing set:

1. **One donation can help up to three people**, once it's separated into components.
2. **Check if you can donate** in under a minute, linking to `/eligibility`.
3. **You choose when you're alerted:** availability, pause and alert radius, linking to the Profile and Settings pages.

Then the eligibility basics from `constants/eligibility.ts` (age 18–65, weight at least 45 kg, 90 or 120 days between donations). The page reads these values from `@haema/shared` and never repeats them as text. The disclaimer sits underneath.

Call to action: **Become a donor** when signed out or not a donor; **Check your eligibility** for donors.

### 2.6 Compatibility preview

- A row of the eight blood groups as toggle buttons. Nothing is selected at first; a hint says "Pick a blood group".
- Choosing one shows two lists: **Can give to** (`compatibleRecipientsFor`) and **Can receive from** (`compatibleDonorsFor`).
- For a signed-in donor, their own group is preselected and labelled **Your group**.
- A note says this is red cell compatibility only, and that plasma follows different rules. Links to `/compatibility` for the full chart.
- Keyboard: the group buttons form a radio group with arrow-key movement, and the result updates a live region.

### 2.7 Upcoming camps (hidden until camps exist)

- The next three camps in the selected city: name, date, time, place, and spaces left if the organiser sets a limit.
- **Book a slot** opens the camp page. **See all camps** links to `/camps`.
- Empty state: "No camps planned in Mumbai yet", with **Find a blood bank** instead.
- Built only after the camps data model and API are agreed. Until then, the section isn't rendered at all.

### 2.8 Impact numbers

Three figures for the selected city over the last 30 days:

| Figure | Source |
|---|---|
| Donations recorded | `donations` |
| Requests fulfilled | `blood_requests` with status `fulfilled` |
| Active donors | Donors available and eligible today |

- Each figure is shown only if it is **at least 10**. Below that, the figure shows **Fewer than 10**. If all three would show that, the section is hidden for that city.
- The server computes the figures and caches them for an hour. The client never receives anything finer than these totals.
- Numbers count up once when the section scrolls into view, using the existing `<CountUp>`, and appear at their final value when reduced motion is on.
- A caption reads "Last 30 days in Mumbai, updated hourly".

### 2.9 FAQ highlights

- Four questions from the existing FAQ content, chosen by ID in `data/home.ts`: who can donate, how often, whether donating is safe, and how requests are verified.
- Each is a disclosure (collapsed by default) with a short answer, and **Read more** linking to that question on `/faq`.
- The text comes from the FAQ data, so it's never written twice.

### 2.10 Get started, How a request works, Privacy note

Unchanged, except that **Get started** drops the **Can I donate?** and **Compatibility** cards, because §2.5 and §2.6 now cover them, and gains **Book an appointment** (`/appointments`) and **Blood requests** (`/requests`).

---

## 3. Safety and privacy notes

| Control | Why |
|---|---|
| Public request list is redacted on the server (§2.4, P4) | CLAUDE.md §13: patient and requester details are never public. |
| Hospital locality, not name, when signed out (§2.4) | A rare group plus a named hospital can identify a patient. |
| Distance only to signed-in donors, from rounded locations (§2.4) | No exact location is used or shown. |
| Impact figures below 10 are hidden (§2.8) | Small counts can point to individuals. |
| No location prompt on page load (D6) | Location is asked for only on a user action, as elsewhere in the app. |
| Only blood banks' public numbers (§2.3) | No person's phone number appears on the page. |

---

## 4. States and edge cases

| # | Situation | Expected behaviour |
|---|---|---|
| E1 | Signed-out visitor who has never picked a city | Urgent requests, camps and impact show **Choose your city** in place of their content. Everything static shows as normal. |
| E2 | A donor with **I don't know** as their blood group | No **You can help** labels; the compatibility preview has nothing preselected; a note links to Profile. |
| E3 | A donor who is paused or unavailable | Urgent requests still show, without **You can help** or **I can donate**, plus a note: "You're paused until 21 Dec." |
| E4 | A request is fulfilled or cancelled while shown | `request:updated` removes it from the list (signed in), or the next refetch does (signed out). |
| E5 | The socket disconnects | The list falls back to refetching every 60 seconds until the socket reconnects. |
| E6 | The API is unreachable | Each live section shows its own error with **Try again**; static sections and the hero are unaffected. |
| E7 | An endpoint doesn't exist yet | That section shows **Not connected yet** (P2), never sample data. |
| E8 | A signed-in user without a donor profile | Strip shows **Become a donor**; requests show no donor-only parts. |
| E9 | Reduced motion is on | Count-up and any reveal animations are off; values appear immediately. |

---

## 5. Acceptance criteria

- **AC-H1:** A signed-out visitor sees no personal strip, and the public urgent-requests response contains only blood group, units, urgency, locality and time posted.
- **AC-H2:** A signed-in donor sees at most three strip tiles, and their eligibility matches `checkEligibility` from `@haema/shared`.
- **AC-H3:** Signed out, **Request blood** goes to sign-in and lands on `/requests/new` afterwards.
- **AC-H4:** When a critical request is created in the donor's city, it appears in a signed-in donor's list within 5 seconds without a reload, marked **You can help** if `canDonateTo` allows it.
- **AC-H5:** For every blood group, the compatibility preview matches the table in CLAUDE.md §8.
- **AC-H6:** An impact figure below 10 is never sent to the client as a number.
- **AC-H7:** The camps section isn't rendered while there is no camps API.
- **AC-H8:** With any one endpoint failing, every other section still renders.
- **AC-H9:** The page makes no geolocation request until the user acts.
- **AC-H10:** The page passes keyboard-only use: every control is reachable, the compatibility picker works with arrow keys, and focus is always visible.

---

## 6. Mobile notes (D8)

- The same sections, in the same order, on the Home tab.
- Push notifications for urgent requests are already covered by the notification settings; the home list itself updates over the socket as on web.
- **Call a blood bank** dials directly.

---

## 7. Out of scope

- Blood stock levels on the home page (D3); they stay on `/blood-banks`.
- Responding to a request from the home page; that happens on the request page.
- Blog posts and doctors on the home page.
- Any post-MVP feature (HemoQuest, Drop Trace, rare blood network) beyond the existing navigation links.

---

## Appendix A. Endpoints the page needs (sketch, not an API change)

New endpoints follow the server conventions in CLAUDE.md §6 and need review.

| Endpoint | Auth | Returns | Notes |
|---|---|---|---|
| `GET /api/v1/home/summary` | Signed in | Eligibility inputs, availability, open request count and latest change, next appointment | One call for the personal strip. |
| `GET /api/v1/requests/urgent?city=` | Public | Up to 5 redacted rows (§2.4) | Rate-limited. Signed-in callers also get `canHelp` and `distanceKm`, rounded to the nearest km. |
| `GET /api/v1/blood-banks?city=&limit=3` | Public | Name, public phone, locality | Existing planned resource. |
| `GET /api/v1/camps?city=&upcoming=true&limit=3` | Public | Name, date, time, place, spaces left | Waits on the camps data model (§0.3). |
| `GET /api/v1/stats/impact?city=` | Public | Three totals, or `null` for any below 10 | Cached for an hour on the server. |
