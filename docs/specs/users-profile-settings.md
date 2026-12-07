# Profile and Settings pages (users app) — specification

| | |
|---|---|
| Apps | `web/users` (`/profile`, `/settings/*`) now; `mobile/users` later, with the same features (CLAUDE.md §16) |
| Users | Donors and people requesting blood. One account can be both. |
| Status | All decisions (D1–D20) recorded on 7 Dec 2026 (§0.2). The pages are empty shells today; no API or schema exists for them. |
| Related | [Staff settings spec](admin-staff-settings.md) for the admin app. Shared patterns are restated here so this spec stands alone. |

Eligibility rules in this spec are guidance for a student project, not medical advice. The UI shows that disclaimer wherever eligibility appears (CLAUDE.md §8).

---

## 0. Context and decisions

### 0.1 What already exists

- **`/profile` and `/settings`:** title-only pages wrapped in `SignedInOnly`. Signed-out visitors see the sign-in prompt.
- **`/onboarding`:** title only. Onboarding (blood group, DOB, gender, weight, city, location) is MVP feature 1 and collects the data this spec edits.
- **Theme:** light/dark toggle in the sidebar, stored in localStorage as `haema-theme` and applied before paint through `data-theme`.
- **Sign-in:** Clerk, with email and password plus Google, Apple and Facebook.

### 0.2 Decisions

| # | Topic | Decision |
|---|---|---|
| D1 | Output | This spec, then build the web pages from it. |
| D2 | Split | **Profile** is about the person: details, eligibility, history. **Settings** is about the app: notifications, privacy, display, account. |
| D3 | Profile visibility | **Private.** Only the user sees their profile. Others still see only a donor's first name and approximate distance (CLAUDE.md §13). |
| D4 | Blood group | **Editable at any time, after a confirmation.** Safeguards are in §2.3. |
| D5 | Availability | A switch at the top of Profile, with **Pause until a date**, after which it turns itself back on. |
| D6 | Location | **City plus a map pin rounded to about 1 km.** The exact address is never stored. |
| D7 | Critical alerts | **Can be turned off, after a warning.** They're on by default. Turning availability off also stops them. |
| D8 | Alert radius | **5, 10, 25 or 50 km**, default 10 km. |
| D9 | Contact after a bank confirms a donor | **The donor chooses:** share my phone, or not. Default: don't share. See §0.3 on messaging. |
| D10 | Health details | **DOB, gender and weight are editable**, and eligibility recalculates at once. Last donation date is read-only once a bank has recorded a donation. |
| D11 | Delete account | **Delete the account and personal data; keep donation records with the person removed.** Open requests must be cancelled first. |
| D12 | Download my data | **Yes.** |
| D13 | Profile contents | Eligibility, donation history and my requests, **plus badges and the QR donor card** (see §0.3). |
| D14 | Photo | **Clerk's image**, from the social sign-in or uploaded through Clerk, with **initials** when there isn't one. |
| D15 | Display settings | **Theme (light, dark, system), text size, date and time format, and high contrast.** |
| D16 | Platforms | **One spec for web and mobile; web is built first.** |
| D17 | Donation interval for "Other" and "Prefer not to say" | **120 days**, the longer interval. This is a new rule in `constants/eligibility.ts` in `@haema/shared`, with a unit test. |
| D18 | Quiet hours | **Yes.** They silence non-critical alerts; critical alerts follow the donor's own choice for them (§3.1). |
| D19 | Documents on fulfilled requests when an account is deleted | **The blood bank keeps them for its retention period**, unlinked from the person, then they're deleted. Documents on cancelled or rejected requests are deleted at once. |
| D20 | Phone number | **An optional field on Profile**, verified with a code through Clerk. Needed only to share it with a requester. |

### 0.3 Where decisions meet existing plans

| Topic | Issue | How this spec handles it |
|---|---|---|
| Badges and QR donor card (D13) | CLAUDE.md §9 lists both as post-MVP, and it says not to build post-MVP features unless asked. | Specified in their own section (§2.7), marked **post-MVP**, built after everything else. No placeholders appear on the page before then. |
| "In-app only" contact (D9) | Haema has no messaging between donors and requesters, and none is planned. | The choice is worded as **"Keep my number private — the blood bank passes on messages."** If in-app messaging is added later, this option becomes "In-app messages only". |
| Blood group editable at any time (D4) | A wrong group could send alerts to donors who can't give to that patient. | Safeguards in §2.3: confirmation, a "self-reported" label until a bank confirms it, re-checking at the next donation, withdrawal of incompatible offers, and an audit entry for every change. |
| Health details (D10) | DOB, gender and weight decide eligibility. | Editing is allowed, but nothing a blood bank records (donations, screening) can be overwritten by the user. |

---

## 1. Information architecture

### 1.1 Routes

| Route | Contents |
|---|---|
| `/profile` | One page: header with availability, eligibility, my details, donation history, my requests, and, post-MVP, badges and donor card |
| `/settings` | Redirects to `/settings/notifications` |
| `/settings/notifications` | Alert types, radius, channels |
| `/settings/privacy` | Contact sharing, what others see, download my data |
| `/settings/display` | Theme, text size, date and time format |
| `/settings/account` | Sign-in methods, sessions, delete account |

Every route is wrapped in `SignedInOnly`, with its own sign-in prompt wording.

### 1.2 Why this layout

- **Profile is one scrolling page.** Users mostly come to check one thing: "can I donate yet?" or "what's happening with my request?". Those sit near the top.
- **Settings is split into four routes**, as in the staff spec, so each section saves on its own and the audit log can name the section.
- **The availability switch is on Profile, not in Settings** (D5), because it's the thing donors change most often.

### 1.3 Patterns used throughout

- **P1. Saving.** Each Profile card and each Settings section has its own **Save changes** button, enabled only when something has changed, and **Discard**. There's no autosave. Leaving with unsaved changes asks for confirmation. The availability switch is the exception: it saves at once, because it's a single on/off action.
- **P2. Values set by a blood bank.** A field a blood bank controls, such as the last donation date once a donation is recorded, is disabled with a **Set by your blood bank** label and the bank's name. It's still visible and reachable by keyboard.
- **P3. Confirmation modals.** For changes that affect matching or safety, a modal names the change, explains the effect in plain words, shows before → after, and puts focus on **Cancel**. The confirm button names the action, e.g. **Change to B+**.
- **P4. Audit.** Every saved change writes an audit entry: user, field, before → after, UTC time and session. Phone numbers are stored masked, never in full (CLAUDE.md §13). Only the server writes audit entries.
- **P5. Server checks.** The server validates every value again. A request that breaks a rule returns `422` and changes nothing.

---

## 2. Profile (`/profile`)

### 2.1 Header

| Element | Detail |
|---|---|
| Photo | Clerk's `imageUrl` (D14), or initials on a neutral circle. The **Change photo** link opens Clerk's profile-image flow. |
| Name | From Clerk. The **Edit** link opens Clerk's account flow. |
| Blood group | A large badge, e.g. **O−**, with **Self-reported** or **Confirmed by City Blood Bank** under it (§2.3). |
| Availability | A switch: **Available to donate** / **Not available**. Shown only if the user is a donor (has a donor profile). |
| Pause | A **Pause until…** link next to the switch opens a date picker. The date must be 1–180 days from today. While paused, the switch shows **Paused until 21 Dec** and a **Resume now** button. On that date the user becomes available again and gets an in-app notice. |

**Availability rules**
- When unavailable or paused, the user gets **no** request alerts, critical ones included (D7), and doesn't appear in matching.
- Turning availability off needs no confirmation. Turning it off while the user has offered to donate for an open request asks: "You've offered to donate for 1 open request. Turning availability off withdraws that offer and tells the blood bank. Continue?"
- Changes save at once and are audited.

### 2.2 Eligibility card

- Shows **You can donate** or **You can donate again from 14 Jan 2027**, with the reasons from `checkEligibility(profile, today)` in `@haema/shared`, e.g. "Your last donation was 62 days ago; the minimum is 90." The page never computes this itself.
- Shows the disclaimer: "This is a guide, not medical advice. The blood bank checks again before you donate."
- Links to `/eligibility` for the full checker.
- Recalculates as soon as a detail on §2.3 is saved.
- Hidden for users without a donor profile, who instead see **Become a donor**, which leads to the donor part of onboarding.

### 2.3 My details

| Field | Control | Validation | Notes |
|---|---|---|---|
| Blood group | Select of the 8 `BLOOD_GROUPS` plus **I don't know** | Required for donors | See the safeguards below. |
| Date of birth | Date input | Must be a real date; age 16–100 | Donors must be 18–65 to be eligible; outside that range the eligibility card explains why, but the date still saves. |
| Gender | Radio | Male, Female, Other, Prefer not to say | Used only for the donation interval: 90 days for male, 120 for female, and 120 for Other and Prefer not to say (D17). The label explains why it's asked. |
| Weight | Number with "kg" | Integer 30–250 | Below `MIN_WEIGHT_KG` (45) the eligibility card says so. |
| Last donation date | Date input | Not in the future | Editable **only until a bank records a donation**. After that it's set by the bank (P2) and shows the latest recorded donation. |
| City | Searchable select | Required | |
| Location pin | Map with a draggable pin, plus **Use my location** | Must fall inside the chosen city | Saved rounded to **2 decimal places** (about 1.1 km, D6). The map shows a circle, not a pin, after saving, so it's clear the exact spot isn't kept. Browser location is asked for only after the button is pressed. |
| Phone (optional) | Phone input, default +91 | E.164; verified with a one-time code through Clerk | Optional (D20). Needed only if the user chooses to share it (§3.2). Never shown to anyone else unless they do. |

**Blood group safeguards (D4)**

1. **Confirmation modal (P3):**
   > **Change your blood group from O+ to B+?**
   > Haema uses your blood group to decide which patients you're asked to help. A wrong group could mean you're asked to donate for someone who can't receive your blood. The blood bank always tests before using a donation, but a wrong match wastes time in an emergency.
   > [Cancel] [Change to B+]
2. **If a bank has confirmed the current group**, the modal adds: "City Blood Bank confirmed O+ at your donation on 3 Oct 2026. If you change it, your group shows as self-reported until a bank checks it again." The bank's confirmation is then cleared.
3. **Offers to donate are re-checked.** Any open offer for a request the new group can't donate to is withdrawn, and the blood bank is told. The modal lists these before the user confirms.
4. **Requests the user raised are not changed.** A request's blood group is the patient's, not the user's. The modal says so if the user has open requests.
5. **Every change is audited**, and the next blood bank to record a donation sees "Blood group changed by the user on 7 Dec 2026".
6. **I don't know** is allowed. The user is then not matched for any request until a bank confirms the group.

### 2.4 Donation history

- A list, newest first: date, blood bank, component, and units created. Read-only; donations are recorded by banks only.
- Paginated at 20 per page.
- Empty state: an `empty` illustration with "No donations yet" and **Find a donation camp**.

### 2.5 My requests

- Requests the user raised: patient initials, blood group, units, urgency, status and last update, newest first. Each row links to the request page.
- Status labels and colours reuse the request status badges (CLAUDE.md §1).
- Empty state: "You haven't raised any requests" with **Request blood**.

### 2.6 What the user does not see

- Other donors' details.
- Anything about the patients they donated for (outcomes appear only through the post-MVP "Drop Trace" feature).

### 2.7 Badges and donor card — **post-MVP** (D13)

Built only after every other part of this spec. Until then, nothing about them appears on the page.

| Element | Detail |
|---|---|
| Badges | HemoQuest badges earned, each with its name, date and how it was earned. Locked badges show what's needed. |
| QR donor card | A card with the user's first name, blood group and a QR code that a blood bank scans at check-in. The QR holds a signed, short-lived token, never the user ID or any personal data. **Download** gives a PNG; **Add to wallet** on mobile. |

---

## 3. Settings

### 3.1 Notifications (`/settings/notifications`)

**Alert types**

| Type | Default | Can be turned off? | Shown to |
|---|---|---|---|
| Critical requests near me | On | **Yes, with a warning** (D7) | Donors |
| Other requests near me | On | Yes | Donors |
| Updates on my requests (approved, donors responding, fulfilled) | On | Yes, with a warning | Requesters |
| Appointment reminders | On | Yes | Anyone with an appointment |
| "You can donate again" | On | Yes | Donors |

**Warning for turning off critical requests**
> **Stop alerts for critical requests near you?**
> These go out when a patient near you urgently needs your blood group. If you turn them off, you won't hear about them, even when you're available. You can turn them back on at any time.
> [Cancel] [Turn off critical alerts]

**Warning for turning off updates on my requests**
> **Stop updates on your blood requests?**
> You won't be told when a request is approved, when donors respond or when the blood is ready. Check the request page for updates instead.
> [Cancel] [Turn off request updates]

**Channels**

| Channel | Web | Mobile |
|---|---|---|
| In-app (inbox and pop-up) | Yes | Yes |
| Push notifications | — | Yes (Expo push), asked for the first time it's turned on |
| Email and SMS | **Not available yet**, shown disabled | Same |

**Radius (D8)**
- A segmented control: **5, 10, 25, 50 km**, default 10.
- The help text says: "Measured from your area, not your exact address."
- It applies to both critical and other request alerts. It doesn't change what appears on the requests list.

**Quiet hours (D18)**

| Field | Control | Validation |
|---|---|---|
| Quiet hours | Switch, off by default | — |
| From and to | Time pickers | From ≠ to. Windows across midnight are allowed (22:00–07:00). |
| Days | Weekday multi-select | At least one day |

- During quiet hours, non-critical alerts go to the inbox without a sound, pop-up or push notification. Held push notifications are sent as one summary when quiet hours end.
- **Critical requests near me** follow the donor's own setting for them, not quiet hours: if it's on, they arrive at once with sound and push. A line under the quiet-hours controls says so, with a link to that setting.
- Stored as local times with the timezone, so they keep their meaning across daylight-saving changes.
- No confirmation is needed; quiet hours never silence critical alerts.

### 3.2 Privacy (`/settings/privacy`)

**Contact after a blood bank confirms you (D9)**

| Option | Effect |
|---|---|
| **Keep my number private — the blood bank passes on messages** (default) | The requester never sees the donor's number. |
| **Share my phone number** | After a bank confirms the donor for a request, the requester sees the donor's verified phone number for that request only, until it's fulfilled or cancelled. |

- **Share my phone number** is disabled until a phone number is verified (§2.3), with a link to add one.
- Choosing it asks for confirmation: "The person who raised the request will see +91 98•••••210 once a blood bank confirms you for it. They'll see it only for that request."
- Changing the setting doesn't affect requests where the number was already shared.

**What others can see** (read-only)

A plain summary that changes no settings:
- **Requesters see:** your first name and roughly how far away you are, and your phone only if you chose to share it.
- **Blood banks see:** your name, blood group, eligibility details and donation history with them.
- **Nobody sees:** your exact location, your date of birth, your weight, or your profile page.

**Download my data (D12)**
- **Request download**, with confirmation: "We'll prepare a file with your profile, donations, requests and notifications. It won't include other people's details. You can download it from here for 7 days."
- Prepared in the background as JSON and CSV in a ZIP. One request per 24 hours. Only the signed-in user can download it; it's never emailed.
- Excluded: other donors' details, and documents uploaded by others. The user's own uploaded documents are included, decrypted (CLAUDE.md §11).
- The request and each download are audited.

### 3.3 Display (`/settings/display`)

| Field | Control | Values |
|---|---|---|
| Theme | Radio cards with previews | **System** (default), Light, Dark, **High contrast** |
| Text size | Segmented control | 100% (default), 112.5%, 125% |
| Date format | Radio with a live example | `07 Dec 2026` (default), `07/12/2026`, `2026-12-07` |
| Time format | Radio | 12-hour (default for the users app), 24-hour |

- The theme is saved to the account and also written to `haema-theme` in localStorage, so it still applies before paint. The sidebar toggle and this setting are the same value; changing one updates the other.
- **High contrast:** text at least 7:1 against its background; red kept for alerts and main actions only.
- **Timezone** isn't a setting. Times show in `Asia/Kolkata`, the project default (CLAUDE.md §6).
- **Language:** no control until a second language exists (post-MVP).
- Display changes preview immediately and save on **Save changes**.

### 3.4 Account (`/settings/account`)

| Area | Detail |
|---|---|
| Sign-in email and password | Shown with **Change**, which opens Clerk's flows. |
| Connected accounts | Google, Apple and Facebook, each with **Connect** or **Disconnect**. Disconnecting the only sign-in method is blocked, with "Add a password or another sign-in first". |
| Active sessions | Device, browser, approximate location, last active, and **This device**. **Sign out** per session, and **Sign out of all other devices** with a confirmation. |
| Delete account | Below, under a divider. |

**Delete account (D11)**

1. If the user has open requests, the button is disabled with "Cancel your 2 open requests first", linking to them. Pending appointments are cancelled as part of deletion, and the banks are told.
2. A confirmation modal, where the user types **DELETE** to enable the button:
   > **Delete your Haema account?**
   > This removes your profile, settings, notifications and sign-in. You won't be able to undo it.
   > Your donation records stay with the blood banks, because they're medical records, but your name and contact details are removed from them.
   > [Cancel] [Delete my account]
3. What the server does:
   - deletes the Clerk user
   - deletes the user's profile, settings, notifications and push tokens
   - keeps donation and unit records, with the user link replaced by an anonymous ID
   - deletes documents on cancelled and rejected requests at once, and unlinks documents on fulfilled requests from the person; the blood bank keeps those for its retention period, after which they're deleted (D19)
   - writes a final audit entry that holds no personal data
4. The user is signed out and lands on the home page with "Your account has been deleted."

---

## 4. Safety and privacy notes

| Control | Why |
|---|---|
| Blood group safeguards (§2.3) | Matching safety: a wrong group must not quietly reach patients. |
| Availability and pause (§2.1) | Donors aren't alerted while ill, travelling or recently donated, and offers are withdrawn cleanly. |
| Rounded location (§2.3) | Exact home locations are never stored or exposed (CLAUDE.md §13; data minimisation). |
| Contact sharing off by default, per request (§3.2) | CLAUDE.md §13: donor phone numbers aren't exposed unless the donor chooses. |
| Warning before muting critical alerts (§3.1) | Donors choose freely but knowingly. |
| Bank-set values can't be overwritten (P2) | Donation records are medical records kept by blood banks. |
| Audit entries with masked phone numbers (P4) | Traceability without logging personal data (CLAUDE.md §13). |
| Download and delete (§3.2, §3.4) | Right of access and erasure (GDPR Art. 15 and 17; India's DPDP Act 2023), within the limit that medical records are kept. |
| Signed, short-lived QR token (§2.7) | A screenshot of a donor card can't be reused to identify the donor. |

---

## 5. Edge cases

| # | Situation | Expected behaviour |
|---|---|---|
| E1 | A user changes blood group while they have offered to donate for an open request their new group can't serve | The offer is withdrawn and the bank told, after the confirmation lists it (§2.3). |
| E2 | A user changes blood group while they have open requests | The requests are unchanged; the modal says why. |
| E3 | A pause ends while the user is ineligible (e.g. donated 30 days ago) | Availability turns back on, but eligibility still blocks matching until the interval passes. The in-app notice says both. |
| E4 | A donor enters a DOB that makes them under 18 | It saves. The eligibility card says donors must be 18–65. They're not matched. |
| E5 | A bank records a donation dated before the user's self-reported last donation | The bank's record wins. The field becomes bank-set and shows the latest of all recorded donations. |
| E6 | A user chose to share their phone, then deletes or changes the number | Sharing falls back to "Keep my number private" until a new number is verified. Requests where it was already shared keep the old masked value and show "Number no longer available". |
| E7 | A user turns off critical alerts, then becomes unavailable and available again | The critical-alerts choice is kept; availability doesn't reset it. |
| E8 | The browser denies location access | **Use my location** shows "Location is blocked in your browser. Drag the pin instead." Nothing else is affected. |
| E9 | A user who is only a requester opens Profile | Donor parts (availability, eligibility, donation history) are replaced with **Become a donor**. |
| E10 | Account deletion is requested while a download is being prepared | The download is cancelled and never produced. |
| E11 | The sidebar theme toggle and the Display setting are changed in two tabs | The last saved value wins; the other tab updates when it's next focused. |
| E12 | A user disconnects Google while it's their only sign-in method | Blocked, with a link to add a password. |

---

## 6. Acceptance criteria

### Profile
- **AC-P1:** After availability is turned off, no request alert of any kind, critical ones included, is sent to that user for requests created from then on, and they don't appear in matching.
- **AC-P2:** "Pause until" makes the user available again on that date and sends an in-app notice.
- **AC-P3:** Changing blood group opens the confirmation; Cancel leaves it unchanged; confirming saves it as **Self-reported**, withdraws incompatible open offers, and writes an audit entry.
- **AC-P4:** Saving DOB, gender or weight updates the eligibility card without a reload, and the result matches `checkEligibility` from `@haema/shared`.
- **AC-P5:** After a bank records a donation, the last donation date can't be edited in the UI or through the API.
- **AC-P6:** A saved location is stored to 2 decimal places; no API response or log contains more precise coordinates.
- **AC-P7:** Donation history and My requests list only the signed-in user's records.
- **AC-P8:** A donor with gender Other or Prefer not to say who last donated 100 days ago is shown as not yet eligible, with the next date 120 days after that donation.

### Settings
- **AC-S1:** Turning off critical requests shows the warning; confirming stops those alerts; the choice survives availability changes.
- **AC-S2:** The radius setting limits request alerts to requests within that distance of the stored rounded location.
- **AC-S3:** "Share my phone number" can't be chosen until a phone is verified. Once chosen, only the requester of a request the donor was confirmed for sees it, and only until that request closes.
- **AC-S4:** Theme changes in Settings and in the sidebar stay in sync, and the saved theme applies before first paint on a new device after sign-in.
- **AC-S5:** High contrast gives at least 7:1 contrast for body text.
- **AC-S6:** The data download contains the user's own profile, donations, requests, notifications and their own documents, and no other person's details.
- **AC-S7:** Delete account is disabled while open requests exist. After deletion, the user can't sign in, their personal data is gone, and their donation records remain without their name or contact details.
- **AC-S8:** No log line or audit entry contains a full phone number.
- **AC-S9:** During quiet hours, a non-critical alert reaches the inbox with no sound, pop-up or push, and is included in the summary when quiet hours end. A critical request alert, with that setting on, arrives at once with sound and push.

---

## 7. Mobile notes (D16)

Mobile gets the same features once web is done. Differences:
- **Push notifications** are a channel on mobile only. Permission is asked for the first time push is turned on, not at app start.
- **Use my location** uses the device's location, rounded the same way before it leaves the phone.
- The **QR donor card** (post-MVP) can be added to Apple or Google Wallet.
- Mobile has no theme yet (CLAUDE.md §1); Display settings arrive there with the theme work.

---

## 8. Out of scope

- Anything only blood banks or administrators do: confirming blood groups, recording donations, approving requests.
- Messaging between donors and requesters (§0.3).
- Email and SMS delivery, until a provider is approved.
- Languages other than English.
- The Drop Trace feature and HemoQuest itself (post-MVP); only their badges and the donor card appear here, also post-MVP.

---

## Appendix A. Data the pages need (sketch, not a schema change)

Schema changes follow CLAUDE.md's Drizzle workflow and need review.

| Data | Fields (summary) | Notes |
|---|---|---|
| `donor_profiles` (existing plan) | add `bloodGroupStatus` (`self_reported`, `bank_confirmed`, `unknown`), `bloodGroupConfirmedBy`, `bloodGroupConfirmedAt`, `pausedUntil`, `latRounded`, `lngRounded`, `phoneVerified`, `sharePhone` | `isAvailable` already planned. |
| `user_settings` | `userId`, `version`, `notifications` (types on/off, radius), `display` (theme, textSize, dateFormat, timeFormat) | One row per user. |
| `audit_logs` | As in the staff spec: actor, action, field, before/after (redacted), session, UTC time | Shared table. |
| `data_exports` | `id`, `userId`, `status`, `fileKey`, `expiresAt`, `requestedAt` | The file is encrypted like other documents (CLAUDE.md §11). |
