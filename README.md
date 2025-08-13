# Charisma App v7 (Mobile + Backend)

This repo contains:
- `mobile`: Expo React Native app with Expo Router, Supabase auth/integration, animated skill tree, missions, premium gating, avatars, notifications, AdMob test ads, and web preview.
- `backend`: Node.js + Express API integrated with Supabase for profiles, mission tracking, premium flag, and notification stubs.
- `supabase`: SQL schema and seed data for missions.

## Quick Start (zero CLI, only clicks)
1. Create a new empty GitHub repo named **charisma-v7-full** or open your existing empty one.
2. Download the ZIP from ChatGPT and unzip on your computer.
3. On GitHub, open your repo, click **Add file** then **Upload files**, drag the entire **charisma-v7-full** folder contents into the page, then **Commit changes**.
4. In the repo, click **Code** then **Codespaces** then **Create codespace on main**. Wait until it opens.
5. In the Codespace terminal:
   - Copy your Supabase URL and anon key into `mobile/.env` (see `.env.example`).
   - Copy your Supabase URL and service role key into `backend/.env` (see `.env.example`).
   - Run:
     ```bash
     npm run setup
     npm run dev
     ```
   - This launches both the backend at http://localhost:4000 and the mobile app dev server (Expo) with a web preview at http://localhost:8081 (Expo chooses the port). The terminal will show a QR code.
6. To test on your iPhone with Expo Go:
   - Install **Expo Go** from the App Store.
   - In Codespaces, click the **Ports** tab, make the Expo port **Public**, then open the URL it provides. Copy that URL into Expo Go via "Enter URL".
   - Alternatively, run locally on your machine instead of Codespaces. See "Local dev" below.

## Local dev (if you prefer running on your machine)
Requirements: Node 18 or newer, npm 9 or newer.
1. Copy `mobile/.env.example` to `mobile/.env` and fill `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
2. Copy `backend/.env.example` to `backend/.env` and fill `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
3. In the repo root:
   ```bash
   npm run setup
   npm run dev
   ```
4. Scan the QR code with Expo Go or run web preview:
   ```bash
   npm run web
   ```

## Premium note
Purchases are not processed in-app. The **Upgrade** screen toggles the premium flag in Supabase for your user. Replace this later with your real billing provider. The UI, gating checks, and "crown" badges already work.

## Ads note
Ad units use **test IDs** so you do not violate AdMob policies. Replace with your own IDs for production.

## Notifications
Expo Notifications is wired with permissions and a sample scheduled notification. For production, set push credentials and connect your real scheduler.

## Directory layout
- mobile: Expo app
- backend: Express API
- supabase/schema.sql: database tables & policies
- supabase/seed_missions.json: initial missions
- package.json: root scripts to run both services
- .vscode / .devcontainer: Codespaces ready

## Common commands
- `npm run setup` installs all dependencies in both `mobile` and `backend` and applies TypeScript build where needed.
- `npm run dev` runs backend and Expo together.
- `npm run web` serves the app in the browser.
- `npm run backend` starts only the backend.
- `npm run mobile` starts only the app.

## Troubleshooting
- If Expo does not show the QR code URL, run `npm run mobile` and watch the logs.
- If Supabase auth fails, verify environment variables and that your Supabase Project allows email signups.
- If the skill tree appears empty, run the seed endpoint once:
  ```bash
  curl -X POST http://localhost:4000/admin/seed
  ```
  This loads the missions from `supabase/seed_missions.json`.
