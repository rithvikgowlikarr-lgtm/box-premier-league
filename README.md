# Box Premier League — Tennis-ball cricket scorer

A mobile-friendly Progressive Web App for recording tennis-ball cricket matches. It can be hosted as a website and added to the iPhone or Android home screen.

## Current features
- Squad management and configurable match teams.
- Configurable overs (6 overs by default).
- Player selection for striker, non-striker and bowler.
- Ball-by-ball scoring for runs, wides, no-balls, byes, leg-byes and wickets.
- Strike rotation on odd totals and over completion.
- Two-innings match flow, target display, undo last delivery and match history.
- Player batting leaderboard with runs, balls, boundaries and strike rate.
- Offline app shell and local-device saving.

## Player-code authentication and registration
- New players request access with their name and playing style.
- An admin reviews each request and approves or rejects it.
- Approval creates a Supabase Auth account and generates a unique 12-character permanent player code.
- Players sign in with their registered name and permanent code. The same code works on a new device until an admin resets/revokes the account.
- Codes are generated with a cryptographically secure random generator, stored only as Supabase Auth password hashes, and shown to the admin once at approval. Share codes privately.
- Login attempts are rate-limited by IP hash. Never store or commit player codes in the app or database.
- The Supabase Edge Functions `player-login` and `approve-player` implement login and admin-only code issuance.
- The browser uses the Supabase publishable key only; secret/service-role keys stay server-side.

## Current limitations
- Registration requests and player profiles are cloud-backed. Match scoring, fixtures and scorecards are still stored locally on the device; shared live scoring is not yet implemented.
- The first admin account still needs a secure bootstrap/setup in Supabase before the approval queue can be used.
- Configure an admin profile with role `admin` only through a trusted project-owner process. Never expose role selection during public registration.
- Verify the login and approval flow with test accounts on multiple phones before production use.
- Weekly points, team points, player code reset UI, and complete cloud score synchronization remain in development.

## Deploy
Static app; no build command required. Deploy the repository root on Vercel. Open the resulting URL in iPhone Safari, tap Share, then Add to Home Screen.

Cloud database, shared registration approvals, shared live scoring and backups are planned for the cloud stage. Since this is a friends league, the current login design uses approved player-name selection rather than phone OTP; secure identity checks are intentionally not included unless the league later needs them.


## Cloud authentication foundation
- Supabase project: `box-premier-league` (Mumbai region).
- Phone-number OTP login is wired through Supabase Auth; new users submit name and playing style after phone verification.
- New registrations are created as pending and cannot enter the league until an admin approves them.
- The browser uses the Supabase publishable key only; never put a service-role key in frontend code.
- Before OTP can send real SMS, enable Phone provider in Supabase Auth and configure a supported SMS provider. For India, review TRAI/DLT requirements and configure CAPTCHA/rate limits before public use.
- The database has RLS policies for approved players, admin-only settings/points management, and delivery audit history.
- Full cloud match/delivery synchronization and admin approval UI are still being completed. Match scoring in this build remains local until that sync is implemented and tested.
- The first admin must be promoted securely after their phone account is created and verified; do not expose an admin role selector in public registration.
