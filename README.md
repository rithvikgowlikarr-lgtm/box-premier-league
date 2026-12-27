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

## Important limitations
- Data is currently stored in one browser on one device; other players do not see updates.
- Bowling and fielding scorecards, advanced dismissal handling, editing completed scorecards, weekly team shuffling, points tables, accounts, admin roles, cloud sync and backups still need development.
- This version is an active prototype. Verify scoring and match records before using it as the official league record.

## Deploy
Static app; no build command required. Deploy the repository root on Vercel. Open the resulting URL in iPhone Safari, tap Share, then Add to Home Screen.

Cloud database, authentication, shared live scoring and backups are planned for a later stage.
