# Staff settings page (admin web) — specification

| | |
|---|---|
| App | `web/admin`, route `/settings` |
| Users | Blood bank staff and hospital staff (non-admin). Bank administrators and the super admin manage policy elsewhere. |
| Status | All decisions (Q1–Q9) recorded on 7 Dec 2026 (§0.2). No code, schema or API exists for this yet. |
| Last updated | 7 Dec 2026 |

Haema is a student project. This spec follows the principles of the regulations it names. It does not claim compliance or certification.

---

## 0. Context and decisions

### 0.1 How the brief maps onto Haema

The brief was written for a general transfusion-management system. Haema's scope (CLAUDE.md §8–9, `planned.md` §3–4) differs in places. This spec uses Haema's terms.

| Brief says | In Haema | Notes |
|---|---|---|
| Nurses, lab techs, transfusionists | **Blood bank staff**, and optionally **hospital staff** (`planned.md` §3) | Both use the admin web app. |
| Admin console | **Bank administrator** (per bank) and **super admin** (whole system) | Separate admin settings, not covered here. |
| Inventory alerts | **Low stock**, per blood group, below the bank's threshold (default < 5 available units, CLAUDE.md §8) | |
| Expiration warnings | **Units expiring** within the bank's window (`unit:expiring`, 3–7 days, `planned.md` §4) | |
| Transfusion reaction reports | **Not in Haema's scope.** | Critical requests and zero stock take their place as the alerts that can't be muted (Q2). |
| Pending cross-matches | **Pending blood requests** (approve, reserve, issue, fulfil) | Haema doesn't model cross-matching. |
| In-app / email / SMS | In-app exists in the plan (Socket.io plus the `notifications` table). Email (Resend) and SMS (MSG91/Twilio) are only in `planned.md`. | Shown as "Not available yet" until a provider is approved (Q3). |
| Personal data download | The staff member's own account data only | Never patient or donor records (§6.2). |

### 0.2 Decisions

These were open questions in earlier drafts. All were decided on 7 Dec 2026.

| # | Question | Decision | What follows from it |
|---|---|---|---|
| Q1 | Roles | **Clerk Organizations per bank.** Org roles `org:staff` and `org:admin`; the super admin keeps `publicMetadata.role = "admin"`. Staff can belong to more than one bank. | "Managed by administrator" means the bank's `org:admin`. Settings and policy are per bank. CLAUDE.md §7 needs updating to match, and admin-app auth has to be built this way. |
| Q2 | Safety-critical alerts | **Critical-urgency requests** (`urgency = critical`) and **zero stock** (no available units of a blood group at the user's bank). | These two can never be muted. `urgent` requests and soon-expiring units are ordinary alerts. |
| Q3 | Email and SMS | **Shown as "Not available yet"** until a provider is approved. | In-app is the only working channel. The matrix keeps its email and SMS columns, disabled. |
| Q4 | Who approves a contact change | **Nobody. Verification only.** The new contact takes effect as soon as the user enters the code sent to it. | Alerts keep going to the old contact until the new one is verified. Each change is audited and announced in-app (§5.1). Note: the brief suggested administrator approval; this was decided against. |
| Q5 | Login history retention | **12 months**, from Clerk webhooks into Haema's own `auth_events` table. | |
| Q6 | Personal threshold direction | **Earlier only.** At or above the bank threshold, up to an administrator maximum. | Personal thresholds never need a confirmation. |
| Q7 | Language | **Hidden** until a second language exists. | No control on the page. |
| Q8 | Hospital staff | **Same page.** Stock and expiry alerts are hidden for users with no bank in their scope. | |
| Q9 | Operational actions in the user's own audit log | **Yes, read-only.** Issuing units, approving requests and other actions the user took appear alongside settings changes and sign-ins. | Patients and donors appear as record IDs only (§6.1). |

---

## 1. Information architecture

### 1.1 Layout

There's a left navigation on desktop and a section list on mobile. Each section has its own URL, so a link can open it directly and audit entries can name the section.

| Section | Route | Contents |
|---|---|---|
| Profile & account | `/settings/profile` | Contact details, role and scope (read-only), active sessions |
| Notifications | `/settings/notifications` | Channel matrix, personal thresholds, quiet hours, digest |
| Display & accessibility | `/settings/display` | Theme, text size, table density, date and time, landing page |
| Workflow | `/settings/workflow` | Saved views, column layouts, confirmation steps |
| Security & privacy | `/settings/security` | Login history, own audit log, data download |

`/settings` redirects to `/settings/profile`.

### 1.2 Rationale

- **Order follows how often each section is used and how risky it is.** Profile comes first because contact details decide where alerts go. Notifications come second because they're the most safety-relevant. Security comes last because it's read-mostly.
- **Each section saves on its own.** Mixing a safety-critical change (alert routing) with a cosmetic one (theme) in one Save would make confirmation and audit entries unclear.
- **Separate routes** keep each section's form small, and let the audit log link straight to the section a change was made in.

### 1.3 Patterns used on every section

**P1. Saving.** Each section has an explicit **Save changes** button that's enabled only when something has changed, and a **Discard** button.
- No autosave. Each Save is one auditable change set.
- Leaving with unsaved changes asks "You have unsaved changes in Notifications. Leave without saving?" with **Stay** and **Leave without saving**.
- Display settings (§3) preview immediately but still need Save to persist. This lets a user try high contrast without committing to it.

**P2. Locked controls.** A control an administrator controls is shown, not hidden, so the user knows the setting exists.
- It's disabled (`aria-disabled="true"`) with a **Managed by administrator** badge (a lock icon and text, not colour alone).
- It shows the value in effect.
- A short line underneath says why, e.g. "Your bank requires a confirmation step for issuing units."
- Focus can reach it, and the badge's text is part of its accessible name.
- Safety-critical alert rows use a stronger label instead: **Cannot be muted — safety critical** (§2.2).

**P3. Confirmation modal** for changes that affect clinical safety. It's a modal dialog containing:
- a title naming the change
- one paragraph in plain language on what will happen and the risk
- the exact before → after values
- **Cancel** (default focus) and a confirm button labelled with the action, e.g. **Turn off email for expiry warnings**, never just "OK".

The modal doesn't save by itself. Confirming adds the change to the pending save, or saves it straight away if it was the only change. Each section below lists which changes trigger it.

**P4. Auditing.** Every successful Save writes one audit entry per changed field:
- `actorId` and `action` (e.g. `settings.notifications.channel_changed`)
- `section` and `field`
- `before` and `after`, redacted where §4.1 says so
- `at` (UTC)
- `sessionId`
- `confirmed` (true when a confirmation modal was shown)

Viewing the audit log and downloading data are audited too. A failed Save writes nothing and shows an error. Only the server writes audit entries; the client never does.

**P5. Policy from administrators.** The server sends the page the user's effective policy: bounds, locked fields and the safety floor. The server enforces it again on Save. A client that sends a value outside the policy gets `422 POLICY_VIOLATION` and nothing is saved.

---

## 2. Notifications (`/settings/notifications`)

This section comes first in the spec because it has most of the safety rules. It appears second in the navigation.

### 2.1 Alert classes

| Class | Trigger | Safety-critical? | Can be muted? | Personal threshold? |
|---|---|---|---|---|
| Critical requests | A blood request with `urgency = critical` for the user's bank | **Yes** | **No** | No |
| Critical stock | Zero available units of a blood group at the user's bank | **Yes** | **No** | No |
| Low stock | Available units of a group fall below the threshold | No | Yes | **Yes**, per blood group |
| Units expiring | Units reach the bank's expiry window | No | Yes | **Yes**, days before expiry |
| New requests (normal and urgent) | A blood request for the user's bank | No | Yes | No |
| Request updates | A request the user acted on changes status | No | Yes | No |
| Appointments | Today's appointments and changes to them | No | Yes | No |

### 2.2 Channel matrix

A grid with alert classes as rows and **In-app**, **Email** and **SMS** as columns. Each cell is a checkbox.

| Rule | Detail |
|---|---|
| Safety-critical rows | In-app is ticked and locked, labelled **Cannot be muted — safety critical**. Email and SMS can be added but can't remove in-app. The administrator may also require email or SMS; those cells are then locked as **Managed by administrator**. |
| At least one channel per row | Unticking the last channel of a non-critical row asks for confirmation (P3). The row then shows "Off — you won't be alerted". |
| Email and SMS availability | Until an email or SMS provider is approved (Q3), those columns are disabled and labelled **Not available yet**. A channel can only be ticked once the matching contact is verified (§5.1). Otherwise the cell is disabled and says "Add and verify a phone number first", with a link. |
| Validation | The server rejects any save that would leave a safety-critical class without in-app. |

**Confirmation copy: turning a non-critical class off completely**
> **Turn off all alerts for Units expiring?**
> You won't be told when units at City Blood Bank are about to expire. Expiring units may be missed and discarded. Other staff and the dashboard still show them.
> Before: In-app, Email → After: Off
> [Cancel] [Turn off Units expiring alerts]

### 2.3 Personal thresholds

| Field | Control | Values | Locked when |
|---|---|---|---|
| Low stock, per blood group (8 rows: A+ … O−) | Number stepper and "Use bank default" toggle | An integer from the **bank threshold** up to **the administrator's maximum** (Q6). Default: follow the bank threshold. | The administrator disables personal thresholds. Then it shows the bank value with the P2 badge. |
| Expiring, days before expiry | Number stepper | An integer from the bank's window up to the administrator's maximum, e.g. 3–14 | Same as above |

- The bounds are shown under the field: "Between 5 and 20. Your bank alerts everyone at 5."
- Out-of-range values show an inline error and block Save; they're never silently clamped.
- A personal threshold **only changes when this user is notified.** It never changes the bank threshold, dashboard colours or anyone else's alerts. Say so under the heading: "These only change when you are notified."
- No confirmation is needed, because thresholds can only make alerts earlier.

### 2.4 Quiet hours

| Field | Control | Validation |
|---|---|---|
| Quiet hours on/off | Switch | — |
| Start and end | Time pickers in the user's display timezone | Start ≠ end. Windows that cross midnight are allowed (22:00–06:00). Stored as local times plus the IANA timezone, so they follow daylight saving. |
| Days | Weekday multi-select | At least one day |

**Behaviour during quiet hours:**
- Non-critical in-app alerts still go to the inbox without sound or toast.
- Non-critical email and SMS are held until quiet hours end, then sent as one summary.
- Safety-critical alerts are always delivered immediately on every ticked channel.

**Display:** a locked list titled "Always delivered, even in quiet hours" names the safety-critical classes, each labelled **Cannot be muted — safety critical**.

**Confirmation copy: turning quiet hours on**
> **Turn on quiet hours (22:00–06:00, Mon–Fri)?**
> During these hours you won't get sounds, pop-ups, emails or texts for non-critical alerts. Critical requests and critical stock alerts will still reach you immediately. If you are on call during these hours, colleagues may not be able to rely on you seeing other alerts.
> [Cancel] [Turn on quiet hours]

### 2.5 Digest

| Field | Control | Values |
|---|---|---|
| Delivery | Radio | **As they happen** (default) / **Daily summary** at a chosen time |
| Summary time | Time picker | Shown only for Daily summary |

- The summary only covers non-critical classes. Safety-critical alerts are always sent as they happen; a locked note says so.
- Switching to Daily summary needs confirmation (P3): "Low stock, expiring units and new requests will arrive once a day at 08:00 instead of as they happen. You may learn about shortages up to 24 hours late."

---

## 3. Display & accessibility (`/settings/display`)

None of these affect clinical safety, so no confirmations are needed. Changes are still audited.

| Field | Control | Values | Notes |
|---|---|---|---|
| Theme | Radio cards with previews | **System** (default), Light, Dark, **High contrast** | High contrast is new. It needs its own token set with at least 7:1 contrast for text (WCAG AAA). Red stays reserved for alerts and primary actions. The existing `data-theme` attribute and localStorage key `haema-theme` stay, so the theme applies before first paint. Saving also stores the choice on the server so it follows the user across devices. |
| Text size | Segmented control | 100% (default), 112.5%, 125% | Scales the root font size. Tables must not clip text at 125%. |
| Table density | Segmented control | **Comfortable** (default), Compact | Compact shrinks row height and padding only, never text size or touch targets below 24×24 px. |
| Timezone (display) | Searchable select of IANA zones | Default `Asia/Kolkata` (CLAUDE.md §6) | Display only; storage stays UTC. Show "All times are stored in UTC. This only changes how they are shown." |
| Date format | Radio with a live example | `07 Dec 2026` (default), `07/12/2026`, `2026-12-07` | No US `MM/DD` style; it's ambiguous next to `DD/MM`. |
| Time format | Radio | 24-hour (default), 12-hour | |
| Default landing page | Select | Dashboard (default), Inventory, Pending requests, Today's appointments | Only pages the user's role can open are listed. |
| Language | — | English | No control until a second language exists (Q7). |

**Expiry dates in tables** always show the date plus a relative label ("in 2 days") whatever the format, because a misread date there has a clinical cost.

---

## 4. Workflow (`/settings/workflow`)

### 4.1 Saved views

These apply to the **Inventory** and **Requests** tables.

| Field | Control | Validation |
|---|---|---|
| Saved views list | List with Rename, Set as default and Delete | Names 1–40 characters, unique per table per user. At most 20 views per table. |
| Column layout | Opened from the table itself ("Save view…") and listed here | Columns the table marks **required** can't be hidden. They show the P2 badge in the column picker. Inventory: unit ID, blood group, component, expiry date, status. Requests: request ID, blood group, units, urgency, status. |
| Default view | Radio per table | One per table, or "Bank default" |

- Deleting a view asks for confirmation: "Delete view 'O− expiring this week'? This can't be undone."
- Views store filters as structured data (field, operator, value), never as raw query strings.
- A saved filter that hides **expired units** or **critical requests** shows a persistent note on the table: "This view hides critical requests". The view still loads.

### 4.2 Confirmation steps for high-risk actions

| Action | Safety floor (set by the administrator) | User can |
|---|---|---|
| Issue units | Always confirm (floor) | Not turn it off |
| Discard units | Always confirm, with a reason (floor) | Not turn it off |
| Reject a request | Always confirm, with a reason (floor) | Not turn it off |
| Record a donation | Always confirm (floor) | Not turn it off |
| Reserve units | Administrator's choice | Turn it on. Turn it off only if the administrator allows. |
| Cancel an appointment | Administrator's choice | Same as above |

- Rows at the floor are locked with **Managed by administrator** and the line "Required by your bank."
- Turning a non-floor confirmation **off** needs P3 confirmation: "Reserving units will happen as soon as you click, with no second check. A mistaken reservation holds units another patient may need until someone releases it."
- Turning one **on** needs no confirmation.

---

## 5. Profile & account (`/settings/profile`)

### 5.1 Contact details for alert routing

| Field | Control | Validation | Takes effect |
|---|---|---|---|
| Name | Read-only, from Clerk | — | Edited in the Clerk account flow |
| Sign-in email | Read-only, from Clerk | — | Changing it is a Clerk account flow with its own verification |
| Alert email | Text input, `type="email"` | RFC 5322 basic, at most 254 characters | Once **verified** with a link or code sent to it (Q4) |
| Alert phone | Phone input with a country code (default +91) | E.164, checked with `libphonenumber`-style rules | Once **verified** with a one-time code (Q4) |

**Flow for a changed alert contact:**
1. The user enters it and clicks Save. A confirmation modal appears (P3):
   > **Change where alerts are sent?**
   > Alerts will keep going to +91 98•••••210 until you enter the code we send to the new number. After that, every alert you've chosen to get by SMS, including critical requests, goes to the new number.
   > [Cancel] [Send verification code]
2. Until the code is entered, the field shows **Waiting for verification** with **Resend code** and **Cancel change** buttons. The code expires after 10 minutes; five wrong attempts cancel the change.
3. Once the right code is entered, routing switches straight away. The user gets an in-app notice ("Alerts now go to +91 97•••••114"), and the change is audited with both values masked.

**Rules:**
- The current contact keeps receiving alerts until the new one is verified. There's never a gap.
- Because no administrator checks the change, the in-app notice and the audit entry are the record of it. Once email exists (Q3), the **old** address is also told about the change, so a hijacked account can't quietly redirect alerts.
- **Removing** the only phone while SMS is ticked for any class is blocked: "SMS is turned on for Critical requests. Turn it off first or add another number."
- **Privacy (CLAUDE.md §13):** phone numbers and emails are never written to logs. In audit entries they're stored masked (`+91 98•••••210`, `a•••@example.com`) with a salted hash, so a change can be proven without exposing the value.

### 5.2 Role, permissions and scope (read-only)

- **Role:** e.g. Blood bank staff, with a one-line description.
- **Scope:** the banks the user belongs to (Clerk Organizations, Q1), with their city.
- **Permissions:** a plain list such as "View inventory", "Issue units" and "Approve requests". It comes from the server, never computed on the client.
- A note: "To change your role or banks, contact your bank's administrator." Nothing here is editable, and there's no request button in the MVP.

### 5.3 Active sessions

A table of current sessions from Clerk (`user.getSessions()`), showing:
- device and browser
- approximate location (city, country)
- last activity, in the user's display timezone
- a **This device** marker on the current session

| Action | Confirmation | Effect |
|---|---|---|
| Sign out (one session) | No | Revokes that session (`session.revoke()`) |
| **Sign out of all other devices** | Yes: "This signs you out everywhere except this browser. Anyone using those devices will need to sign in again." | Revokes every session except the current one |

Both actions are audited, with the session IDs.

---

## 6. Security & privacy (`/settings/security`)

### 6.1 Own audit log (read-only)

- A table showing what happened, with the section, before → after (redacted per §5.1), when, and the device.
- **Filters:** date range, section and action. Pagination: 50 per page, newest first.
- Times are shown in the display timezone with the offset, e.g. `07 Dec 2026, 14:05 IST (UTC+05:30)`. A toggle switches to **Show in UTC**.
- There are no edit, delete or hide controls, and the API has no such endpoints for this role.
- **Scope:** entries where the user is the actor, covering settings changes and their own sign-ins and sign-outs. Their operational actions (issuing, reserving or discarding units, approving or rejecting requests, recording donations) also appear (Q9). Those rows show the record ID and what changed, never patient or donor names.

### 6.2 Download my data

- A **Request download** button with confirmation: "We'll prepare a file of your account data: profile, settings, notification history and your own audit log. It won't include patient or donor records, even ones you handled. This request is recorded."
- The file is prepared asynchronously as JSON and CSV in a ZIP. It's available from this page for 7 days and the link only works for the signed-in user. It is never emailed as an attachment.
- **Excluded:** other people's personal data (donor names, patient details, uploaded documents), even when the user handled the record. Records the user acted on appear only as entity IDs.
- One request per 24 hours, rate-limited on the server.
- The request, the file being ready and each download are all audited.

### 6.3 Login history

- A table with time, result (success, failed or signed out), device and browser, IP address, and approximate location.
- Data comes from Haema's own `auth_events` table, filled from Clerk webhooks (Q5), and is kept for 12 months.
- A line under the table: "Don't recognise a sign-in? Sign out of all other devices and contact your administrator." It links to §5.3.
- IP addresses are personal data. They're shown to the user themselves and to administrators for security reviews, and nowhere else.

---

## 7. Safety and compliance mapping

| Control | Requirement it supports |
|---|---|
| Safety-critical alerts can't be muted (§2.1, §2.4, §2.5) | Clinical safety: critical requests and stock-outs must reach staff. The server enforces it (P5), not only the UI. |
| Locked, visible administrator settings (P2) | Clinical governance: users can see what's in force and that it's enforced. Nothing is silently overridden. |
| Confirmation for safety-affecting changes (P3) | Clinical safety, and 21 CFR Part 11 §11.10(f) operational checks: deliberate, informed action. |
| Per-field audit entries with before → after (P4, §6.1) | 21 CFR Part 11 §11.10(e) (secure, time-stamped audit trails that can't be altered); GDPR Art. 5(2) accountability; HIPAA §164.312(b) audit controls; CLAUDE.md §13 |
| UTC storage, display-only timezone (§3) | 21 CFR Part 11 §11.10(e) consistent time stamps; avoids ambiguity around daylight saving and travel |
| Contact change verification (§5.1) | Clinical safety: alerts never go to an unverified destination. Each change is audited and announced to the user. |
| Masked contact details in logs and audit (§5.1) | CLAUDE.md §13; GDPR Art. 5(1)(c) data minimisation; India DPDP Act 2023 |
| Active sessions and sign-out everywhere (§5.3), login history (§6.3) | HIPAA §164.312(a)(2)(iii) automatic logoff and access control; GDPR Art. 32 security |
| Own audit log, read-only (§6.1) | GDPR Art. 15 right of access; transparency |
| Data download with exclusions (§6.2) | GDPR Art. 15 and 20; DPDP Act right to information. Excluding other people's data protects patients and donors (HIPAA minimum necessary). |
| Required columns can't be hidden; warning when a view hides critical rows (§4.1) | Clinical safety: saved filters can't silently hide what matters |
| Safety floor on confirmation steps (§4.2) | Clinical safety; Part 11 §11.10(f) |
| High contrast, text size, density limits (§3) | WCAG 2.2 AA (AAA contrast for high contrast); lab lighting conditions |

**Note:** FDA 21 CFR Part 11 applies to US FDA-regulated records. Haema defaults to India, where the Drugs and Cosmetics Rules and NBTC guidelines govern blood banks and the DPDP Act 2023 governs personal data. The Part 11 references are for good practice only.

---

## 8. Edge cases

| # | Situation | Expected behaviour |
|---|---|---|
| E1 | A contact change is waiting for verification when a critical alert fires | It goes to the **current, verified** contact. The new one gets nothing until verified. |
| E2 | The user cancels a change, the code expires, or too many wrong codes are entered | Routing doesn't change. The status clears and the outcome is audited. |
| E3 | Quiet hours are on when a critical request arrives | It's delivered at once on all ticked channels, with sound and toast. The inbox shows "Delivered during quiet hours (safety critical)". |
| E4 | A non-critical alert is held by quiet hours, then becomes critical (e.g. low stock reaches zero) | A new critical stock alert is sent immediately. The held low-stock email is dropped from the end-of-quiet-hours summary, because the critical alert supersedes it. |
| E5 | The user changes their display timezone | Every displayed time re-renders, including audit log rows; stored values are unchanged. Audit rows show the offset and can switch to UTC (§6.1), so entries made before and after the change are still unambiguous. The timezone change itself is audited with both zones. |
| E6 | Quiet hours cross midnight or a daylight-saving change | Stored as local times plus the IANA zone, so 22:00–06:00 stays 22:00–06:00 local. On a short or long night the window follows local wall-clock time. |
| E7 | The administrator raises the bank threshold above a user's personal threshold | The user's threshold is raised to the new minimum on the server. The user gets an in-app notice: "Your O− alert was raised from 6 to 8 because your bank changed its minimum." The change is audited with the administrator as the cause. |
| E8 | The administrator locks a setting while the user has unsaved changes to it | On Save the server returns `422 POLICY_VIOLATION`. The page reloads the policy, shows the field as locked, keeps the user's other unsaved changes, and says which field couldn't be saved. |
| E9 | The administrator requires SMS for critical requests, but the user has no verified phone | The cell is locked as ticked but shows "No verified number — alerts can't be sent by SMS". The section shows a banner prompting the user to add one. In-app delivery continues. |
| E10 | The user belongs to two banks with different thresholds or floors | Each threshold row and confirmation floor is shown per bank. The stricter floor applies to actions where the bank is ambiguous. |
| E11 | The user signs out of all other devices from a session that is then revoked elsewhere | The action fails with "This session has ended", and the user is taken to sign in. Nothing partial is applied. |
| E12 | Two tabs edit the same section | Saves carry a version. The second save gets `409 CONFLICT` and the page offers to reload, without overwriting. |
| E13 | The data download is requested but the account is deleted before it's ready | The job is cancelled and the file is never produced. Audited. |
| E14 | The browser's saved theme (localStorage) and the server value differ, e.g. on a new device | The server value wins after sign-in and is written to localStorage. Before sign-in the local value applies. |
| E15 | Every channel is unticked for all non-critical classes | Allowed after confirmation for each class. The Notifications navigation item shows a "Some alerts are off" indicator. |

---

## 9. Acceptance criteria

Each item is meant to be checked by an automated or manual test. "Locked" means P2: disabled, badge visible, reachable by focus, and announced by a screen reader.

### 9.1 Patterns
- **AC-P1:** Changing any field enables Save; Discard restores the saved values; leaving with unsaved changes shows the leave dialog.
- **AC-P2:** Each locked field shows "Managed by administrator", its in-force value and a reason line, and is announced as unavailable by a screen reader.
- **AC-P3:** Every change listed as needing confirmation opens a modal with focus on Cancel; Cancel leaves stored values unchanged; the confirm button names the action.
- **AC-P4:** Each saved field change creates exactly one audit entry with actor, field, before, after, UTC time, session and `confirmed`. A failed save creates none.
- **AC-P5:** A request that breaks policy (sent straight to the API) returns 422 and changes nothing.

### 9.2 Notifications
- **AC-N1:** The in-app cell for each safety-critical class is ticked, locked and labelled "Cannot be muted — safety critical". The API rejects removing it.
- **AC-N2:** With quiet hours active, a critical request is delivered within the normal delivery time on all ticked channels; a low-stock alert produces no sound, toast, email or SMS, and appears in the inbox.
- **AC-N3:** A personal low-stock threshold below the bank threshold or above the administrator maximum shows an inline error and can't be saved. Valid values change only that user's alerts.
- **AC-N4:** With Daily summary on, non-critical alerts are delivered only in the summary at the chosen time, and critical alerts are still delivered at once.
- **AC-N5:** Email and SMS cells can't be ticked until the matching contact is verified, or while the channel is "Not available yet".

### 9.3 Display & accessibility
- **AC-D1:** High contrast gives at least 7:1 contrast for body text and 4.5:1 for large text and icons (automated contrast check).
- **AC-D2:** Changing the timezone changes displayed times only. API responses and stored values stay identical UTC.
- **AC-D3:** At 125% text size and Compact density, no inventory table text is clipped and every target is at least 24×24 px.
- **AC-D4:** The default landing page list contains only routes the user's role can open, and signing in lands on the chosen page.

### 9.4 Workflow
- **AC-W1:** Required columns can't be hidden in any saved view. The column picker shows them locked.
- **AC-W2:** A saved view that excludes critical requests or expired units shows a persistent notice on the table.
- **AC-W3:** Confirmations at the safety floor can't be turned off in the UI or the API. Turning off a non-floor confirmation needs the confirmation modal.

### 9.5 Profile & account
- **AC-A1:** Before the new alert phone is verified, alerts go only to the old phone and the field shows "Waiting for verification".
- **AC-A2:** Right after a correct code, the next alert goes to the new phone, the user sees an in-app notice, and the change is audited with masked values. An expired code or five wrong attempts leave routing unchanged.
- **AC-A3:** No log line or audit entry contains a full phone number or alert email (checked by log search in tests).
- **AC-A4:** Role, scope and permissions are read-only; the API rejects any attempt to change them from this page's endpoints.
- **AC-A5:** "Sign out of all other devices" ends every other session within 60 seconds, leaves the current one active, and is audited.

### 9.6 Security & privacy
- **AC-S1:** The audit log lists only the signed-in user's entries, including their operational actions, with patients and donors shown only by record ID. No edit or delete control exists, and the matching API methods return 405 or 403.
- **AC-S2:** Each audit row shows the time with its offset; the "Show in UTC" toggle shows the stored UTC value exactly.
- **AC-S3:** The data download contains the user's profile, settings, notification history and audit log, and no donor names, patient details or document files. Records the user acted on appear as IDs only.
- **AC-S4:** A second download request within 24 hours is refused with the time the next one is allowed.
- **AC-S5:** Login history shows failed and successful sign-ins for 12 months, with the IP, device and approximate location.

---

## 10. Out of scope for this page

Administrators manage these elsewhere. This page may show their effect, read-only, but never edit them:

- blood product rules, quarantine and release logic, shelf lives, FEFO (CLAUDE.md §8)
- bank-wide thresholds (low stock, expiry window) and which alert classes are safety-critical
- roles, permissions, bank membership and approving users
- editing, deleting or hiding audit entries, for anyone
- LIS, HIS and FHIR integration settings
- bulk data export (any export other than §6.2's personal download)

---

## Appendix A. Data the page needs (sketch, not a schema change)

Schema changes follow CLAUDE.md's Drizzle workflow and need review. This only shows what the API has to provide.

| Data | Shape (summary) | Source |
|---|---|---|
| `user_settings` | `userId`, `version`, `display` (theme, textSize, density, timezone, dateFormat, timeFormat, landingPage), `notifications` (matrix, thresholds, quietHours, digest), `workflow` (views, confirmations), `updatedAt` | New table, one row per user |
| Effective policy | Per bank: locked fields, threshold bounds, safety-critical classes, confirmation floor, required channels | Bank settings managed by administrators |
| `contact_change_requests` | `id`, `userId`, `kind` (email or phone), `valueEncrypted`, `valueMasked`, `status` (pending_verification, verified, expired, cancelled), `attempts`, timestamps | New table |
| `audit_logs` | `id`, `actorId`, `action`, `entityType`, `entityId`, `field`, `before`, `after` (redacted), `confirmed`, `sessionId`, `at` (UTC). Append-only, with no update or delete grants for the app role. | Planned in CLAUDE.md §13 and `planned.md` §4 |
| `auth_events` | `userId`, `type`, `at`, `ip`, `userAgent`, `city`, `country`, `clerkSessionId` | New table, filled from Clerk webhooks (Q5) |
| Sessions | Live from Clerk | Clerk API |
