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

## New player and league preview (local prototype)
- Individual player dashboard preview with personal batting, bowling and fielding snapshots.
- League centre with a season batting leaderboard and completed-match results.
- Registration request form and local admin approval queue.
- Registration uses player name and playing style only; no phone number or OTP. Admin approval is required. These account screens are currently a local-device prototype only and do not sync registration requests across devices. Selecting a name is profile selection, not secure authentication; anyone who knows a player name may be able to open that profile.

## Important limitations
- Data is currently stored in one browser on one device; other players do not see updates.
- Bowling and fielding scorecards, advanced dismissal handling, editing completed scorecards, weekly team shuffling, points tables, accounts, admin roles, cloud sync and backups still need development.
- This version is an active prototype. Verify scoring and match records before using it as the official league record.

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
