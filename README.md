# Box Premier League — Tennis-ball cricket scorer

A mobile-friendly Progressive Web App starter for a tennis-ball cricket league. It can be hosted as a website and added to the iPhone/Android home screen.

## What works
- Add/remove squad players; create matches with configurable teams and overs.
- Ball-by-ball team scoring (0, 1, 2, 3, 4, 6), wides, no-balls, byes, leg-byes and wickets.
- Undo last delivery, two-innings flow, basic match history, responsive layout and offline caching.

## Important limitations
- Data is stored in one browser on one device (localStorage); other players will not see updates.
- Player-specific batting/bowling/fielding attribution, complete cricket dismissal/strike rules, accounts, admin roles, cloud sync and backups are not implemented.
- Do not use this starter as the official tournament record until scoring logic and shared storage are completed and tested.

## Deploy
Static app; no build command required. Deploy the repository root on Vercel. Open the resulting URL in iPhone Safari, tap Share, then Add to Home Screen.

A shared league version still needs a hosted database, authentication/access control, cloud sync and scoring tests.