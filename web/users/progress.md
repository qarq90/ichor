# Users web app progress

Status of every page in `web/users/app`. "Completed" means done, "-" means not started or unfinished, and "Not Required" means the page has no logic to build. "Date completed" is the day both UI and Logic/DB were done, taken from the git history. "Last updated" is the last day the page or its components changed. "Priority" follows the MVP scope in CLAUDE.md §9: High for MVP user features, Medium for supporting pages, Low for static and post-MVP pages.

| # | Page | Priority | UI | Logic/DB | Date completed | Last updated |
|---|---|---|---|---|---|---|
| 1 | Home (`/`) | Medium | - | - | - | 08/12/2026 |
| 2 | About (`/about`) | Low | Completed | Not Required | 07/12/2026 | 07/12/2026 |
| 3 | FAQ (`/faq`) | Low | Completed | Not Required | 07/12/2026 | 07/12/2026 |
| 4 | Privacy policy (`/privacy`) | Low | Completed | Not Required | 07/12/2026 | 07/12/2026 |
| 5 | Terms (`/terms`) | Low | Completed | Not Required | 07/12/2026 | 07/12/2026 |
| 6 | Contact (`/contact`) | Medium | Completed | Completed | 09/12/2026 | 09/12/2026 |
| 7 | Sign in (`/sign-in`) | High | Completed | Completed | 04/12/2026 | 09/12/2026 |
| 8 | Sign up (`/sign-up`) | High | Completed | Completed | 04/12/2026 | 09/12/2026 |
| 9 | SSO callback (`/sso-callback`) | High | Completed | Completed | 04/12/2026 | 04/12/2026 |
| 10 | Onboarding (`/onboarding`) | High | - | - | - | 04/12/2026 |
| 11 | Can I donate? (`/eligibility`) | High | Completed | Completed | 09/12/2026 | 09/12/2026 |
| 12 | Blood group compatibility (`/compatibility`) | Medium | - | - | - | 04/12/2026 |
| 13 | Blood banks (`/blood-banks`) | High | - | - | - | 04/12/2026 |
| 14 | Donation camps (`/camps`) | Low | - | - | - | 04/12/2026 |
| 15 | Doctors (`/doctors`) | Low | - | - | - | 04/12/2026 |
| 16 | Blog (`/blog`) | Low | - | - | - | 04/12/2026 |
| 17 | Dashboard (`/dashboard`) | Medium | - | - | - | 04/12/2026 |
| 18 | Blood requests (`/requests`) | High | - | - | - | 04/12/2026 |
| 19 | Request blood (`/requests/new`) | High | - | - | - | 04/12/2026 |
| 20 | Donate blood (`/donate`) | High | - | - | - | 04/12/2026 |
| 21 | Book a donation (`/donate/book`) | High | - | - | - | 04/12/2026 |
| 22 | My bookings (`/donate/bookings`) | High | - | - | - | 04/12/2026 |
| 23 | Appointments (`/appointments`) | Medium | - | - | - | 04/12/2026 |
| 24 | HemoQuest (`/quest`) | Low | - | - | - | 04/12/2026 |
| 25 | Leaderboard (`/quest/leaderboard`) | Low | - | - | - | 04/12/2026 |
| 26 | Squads (`/quest/squads`) | Low | - | - | - | 04/12/2026 |
| 27 | Drop Trace (`/trace`) | Low | - | - | - | 04/12/2026 |
| 28 | Rare Blood Network (`/rare-network`) | Low | - | - | - | 04/12/2026 |
| 29 | Join the Rare Blood Network (`/rare-network/register`) | Low | - | - | - | 04/12/2026 |
| 30 | Rare Blood Network settings (`/rare-network/settings`) | Low | - | - | - | 04/12/2026 |
| 31 | Inbox (`/inbox`) | High | - | - | - | 04/12/2026 |
| 32 | Profile (`/profile`) | High | Completed | Completed | 09/12/2026 | 09/12/2026 |
| 33 | Settings (`/settings`) | Medium | Completed | Completed | 07/12/2026 | 07/12/2026 |
| 34 | Notification settings (`/settings/notifications`) | Medium | Completed | Completed | 09/12/2026 | 09/12/2026 |
| 35 | Privacy settings (`/settings/privacy`) | Medium | Completed | Completed | 09/12/2026 | 09/12/2026 |
| 36 | Display settings (`/settings/display`) | Medium | Completed | Completed | 09/12/2026 | 09/12/2026 |
| 37 | Account settings (`/settings/account`) | Medium | Completed | - | - | 09/12/2026 |

## Notes

- About, FAQ, Privacy policy and Terms are static pages, so their logic is "Not Required".
- Can I donate? runs the shared eligibility rules in the browser. It reads My details when you're signed in and saves nothing.
- Settings (`/settings`) only redirects to Notification settings.
- Account settings: sign-in methods are handled by Clerk, but deleting an account still needs a Haema API endpoint.
- Inbox shows only the sign-in prompt and an empty page title.
- Onboarding and Home are title-only for now. The home page is on hold (see `docs/specs/users-home.md`).
