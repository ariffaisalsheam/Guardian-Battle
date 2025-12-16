# Guardian Battle

Guardian Battle is a cyberpunk-themed, turn-based battle game with:

- **Practice Mode** (local `boardgame.io` match vs AI)
- **Realtime Multiplayer** (Firebase Realtime Database turn system)
- **Persistent progression** (Firebase Firestore player profiles)

For the authoritative mechanics, see [GAME_MECHANICS.md](GAME_MECHANICS.md).

## Features

- Turn-based combat: Attack / Special / Defend / Heal (potions)
- Guardian classes: Warrior / Mage / Rogue with unique specials
- Practice Mode vs AI (difficulty-based opponents)
- Multiplayer lobby: online presence, challenges, and battles
- Progression: XP → Level → Rank, plus achievements
- Economy: coins, marketplace gear, premium avatars
- PWA support via `vite-plugin-pwa`

## Tech Stack

- React + Vite
- Tailwind CSS
- `boardgame.io` (Practice Mode)
- Firebase
    - Auth (Email/Password)
    - Firestore (player profiles, progression, marketplace, achievements)
    - Realtime Database (presence, challenges, multiplayer battles)

## Prerequisites

- Node.js (16+)
- npm

## Setup

1) Install dependencies:

```bash
npm install
```

2) Firebase configuration:

- This project initializes Firebase in [src/firebase.js](src/firebase.js).
- To run against your own Firebase project, replace the config object with your Firebase project settings.
- Enable in Firebase Console:
    - Authentication → Email/Password
    - Firestore
    - Realtime Database

## Run

Development server:

```bash
npm run dev
```

Then open `http://localhost:5173`.

## Scripts

- `npm run dev` — start Vite dev server
- `npm run build` — production build
- `npm run preview` — preview the production build
- `npm run lint` — run ESLint

## Project Structure

```
src/
    assets/         # Images and static assets
    components/     # UI components (Layout, Modals, etc.)
    config/         # Guardian classes & configuration
    context/        # React contexts (Auth, Toast)
    game/           # Practice game (boardgame.io) + multiplayer board
    pages/          # Routes (Home, Lobby, Practice, Marketplace, etc.)
    services/       # Firebase services (profile, multiplayer, achievements)
    utils/          # Level/rating/reward helpers
    App.jsx         # Routing
    firebase.js     # Firebase initialization
```

## Notes

- The `package.json` name is `guardian-battle`; the app/product name is Guardian Battle.
