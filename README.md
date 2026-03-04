# Placement Suite

Full-stack placement operating system: one pipeline from jobs → JD analysis → resume optimization → application tracking → readiness growth.

## What’s included

- **Routes:** `/` (Home), `/dashboard`, `/jobs`, `/analyze`, `/resume`, `/applications`, `/settings`, `/proof`
- **Single global state** stored in `localStorage` under `placementSuiteState`
- **Unified dashboard:** Placement Score, job matches, resume ATS, JD alignment, applications pipeline, weak-skill alert, next action
- **Job Intelligence Engine:** Save jobs (mock list), “Analyze JD” flow
- **JD Analyzer:** Paste JD → extract skills + round mapping → resume alignment
- **Resume Builder:** Contact, summary, skills, sections; ATS score; alignment with current JD
- **Application Tracker:** Stages Saved → Applied → Interview → Offer / Rejected
- **Central Readiness Score:** 0–100 (Job match 30%, JD alignment 25%, Resume ATS 25%, Applications 10%, Practice 10%)
- **Notifications:** Low resume score, missing JD skills, interview in 24h, no activity 3 days

## How to run

**Note:** The project uses Vite 5 so it runs on Node 18+ (including Node 21). If you use Node 20.19+ or 22.12+, you can upgrade to Vite 7 in `package.json`.

### Development

```bash
cd PlacementSuit
npm install
npm run dev
```

Then open the URL shown (usually **http://localhost:5173**) in your browser.

### Production build

```bash
npm run build
npm run preview
```

`preview` serves the built app locally (e.g. http://localhost:4173).

### Deploy

- **Vercel:** Push the repo to GitHub and import the project in Vercel; use build command `npm run build` and output directory `dist`.
- **Netlify:** Same idea — build command `npm run build`, publish directory `dist`.

## Where to run it

- **Local:** From the project folder run `npm run dev` and use the printed URL (e.g. http://localhost:5173).
- **After deploy:** Use your Vercel/Netlify URL (e.g. `https://your-project.vercel.app`).

## Tech stack

- React 19, TypeScript, Vite 7, React Router 7
- Single state via React Context + reducer; persistence to `localStorage`
