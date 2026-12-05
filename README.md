# NIRODHAK: Drug Sentinel

A public-safety intelligence platform prototype with two workspaces — a **Citizen Dashboard** for reporting incidents and viewing public safety updates, and an **Officer Command Console** for live CCTV monitoring, predictive mapping, report triage, and alert broadcasting.

> ⚠️ **Demo project.** Authentication is a mock KYC flow, and data stores (reports, KYC records, CCTV frames, push subscriptions) are in-memory — they reset whenever the server restarts. See [Known limitations](#known-limitations) before using this beyond a demo.

## Live links

| What | Link |
|---|---|
| **Main app** (Render, US West, full server) | https://nirodh-drug-sentinel.onrender.com |
| **Phone CCTV camera** (open on the phone) | https://nirodh-drug-sentinel.onrender.com/cctv-camera |
| Server health | https://nirodh-drug-sentinel.onrender.com/api/health |
| Backup: laptop server via Cloudflare tunnel | run `.\scripts\expo-backup.ps1`, it prints its links |
| Backup: static single-device demo (GitHub Pages) | https://siddhu2606.github.io/nirodh-drug-sentinel/ |

**Expo checklist**

- About 15 minutes before opening, visit the main link and `/api/health`. The free Render plan sleeps after 15 minutes without traffic and takes about a minute to wake. The open officer console keeps it awake (it polls every few seconds), and `.github/workflows/keep-awake.yml` pings it every 10 minutes.
- Officer console: `/sign-in` → **Use demo** → **Continue to KYC** → **Use demo** → upload any photo → **Verify**.
- Phone camera: open `/cctv-camera` on the phone and allow the camera. On the laptop open **Live CCTV** and choose **PHONE CAM · LIVE (AI)** in the camera menu. Keep the phone screen on (the page asks the phone to stay awake).
- Data lives in server memory on the free plan: a redeploy or restart clears reports. Don't push to `main` during the demo, because every push redeploys.
- If the AI check says "AI authenticity check unavailable", `/api/health` shows the reason under `lastGeminiError`. Gemini rejects requests from Render's Singapore region, which is why this service runs in Oregon.

The GitHub Pages build is fully static: there is no server, so `lib/static-backend.ts` answers the app's `/api/*` calls inside the browser. Reports, review status and CCTV frames are kept in the browser's IndexedDB, so they are shared between tabs on the same device but not across devices. The Gemini AI check is replaced by the basic heuristic check, the live CCTV view can use the viewing device's own camera, and broadcasts appear as notifications on the same device only. Run the app with `npm run dev` for the full server version.

---

## Table of contents

- [Flow overview](#flow-overview)
- [Key features](#key-features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Testing the CCTV phone camera feature](#testing-the-cctv-phone-camera-feature)
- [Known limitations](#known-limitations)

---

## Flow overview

```
                         ┌───────────────────────┐
                         │   Landing page ( / )   │
                         └───────────┬───────────┘
                     ┌────────────────┴────────────────┐
                     ▼                                   ▼
          ┌─────────────────────┐            ┌─────────────────────────┐
          │   /citizen           │            │   /sign-in               │
          │  Public dashboard    │            │  Officer authentication  │
          │  + submit report     │            │  (credentials → KYC)     │
          └─────────────────────┘            └────────────┬────────────┘
                                                             ▼
                                              ┌─────────────────────────┐
                                              │  /officer command console│
                                              │  live CCTV · heatmap ·   │
                                              │  reports · alerts ·      │
                                              │  analytics · broadcast   │
                                              └─────────────────────────┘
```

**Officer sign-in flow:** enter demo credentials → **KYC step** (badge number + name + ID/badge photo upload) → verified session cookie set → redirected into the command console at `/officer`.

**Citizen report flow:** citizen uploads photo/video evidence + description on `/citizen` → server hashes the file and checks for duplicates → Gemini vision model analyzes authenticity → report is stored and surfaced to officers on `/reports`.

**Live CCTV flow:** an officer opens `/cctv-camera` on a phone (acting as an IP camera) → the browser captures frames from the phone's camera and POSTs them to the server every 500ms → the officer console (`/cctv`) polls the latest frame and runs on-device face detection (MediaPipe) over the live feed.

---

## Key features

- **Citizen dashboard** — hotspot updates, recent public safety signals, and a report submission form (photo/video upload, description, location).
- **Fraud/authenticity check** — uploaded report media is hashed (SHA-256) for duplicate detection and passed to Google Gemini for AI-assisted authenticity analysis.
- **Officer KYC gate** — a two-step demo authentication (credentials → badge/ID photo verification) before entering the console.
- **Live CCTV viewer** — turns any phone browser into a live camera feed streamed to the officer console, with real-time face detection overlay (MediaPipe `FaceDetector`, WASM, GPU/CPU fallback).
- **Predictive heatmap** — Maharashtra district-level incident heatmap (`components/maharashtra-heatmap.tsx`).
- **Reports & analytics** — report triage list, charts/analytics dashboard (Recharts), and downloadable PDF report generation (jsPDF).
- **Alerts & emergency broadcast** — officer-side alert feed and a broadcast composer to push out emergency notices.
- **Push notifications** — Web Push (VAPID) subscribe/unsubscribe/send endpoints for browser push alerts.
- **System health page** — operational status view for the console.

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack) |
| UI | React 19, Tailwind CSS v4, `@base-ui/react`, `lucide-react` icons |
| Auth | `better-auth` (email/password) + Postgres session store |
| Database / ORM | PostgreSQL via `pg`, `drizzle-orm` |
| AI / vision | Google Gemini API (report authenticity analysis), `@mediapipe/tasks-vision` (client-side face detection) |
| Notifications | `web-push` (VAPID) |
| Charts | `recharts` |
| PDF export | `jspdf` |
| Language | TypeScript |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                            Next.js app (App Router)                  │
│                                                                       │
│  ┌───────────────┐   ┌──────────────────┐   ┌──────────────────────┐│
│  │  app/citizen   │   │  app/sign-in     │   │  app/officer/*        ││
│  │  app/reports   │   │  components/     │   │  app/cctv             ││
│  │  (client pages)│   │  auth-form.tsx   │   │  app/map, /alerts,    ││
│  │                │   │  officer-kyc-    │   │  /analytics, /reports ││
│  │                │   │  form.tsx        │   │  /system-health        ││
│  └───────┬────────┘   └────────┬─────────┘   └──────────┬────────────┘│
│          │                     │                          │           │
│          ▼                     ▼                          ▼           │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                        app/api/* route handlers                  │ │
│  │  /api/reports/citizen   /api/officer/kyc   /api/cctv/frame       │ │
│  │  /api/reports, /api/reports/[id]           /api/push/*           │ │
│  │  /api/auth/[...all]  (better-auth handler)                       │ │
│  └───────┬───────────────────┬────────────────────┬────────────────┘ │
│          │                   │                    │                  │
│          ▼                   ▼                    ▼                  │
│  ┌────────────────┐  ┌───────────────┐   ┌────────────────────────┐ │
│  │ lib/fraud-check │  │ lib/officer-  │   │ lib/cctv-store.ts       │ │
│  │  (Gemini API)   │  │ kyc-store.ts  │   │ (in-memory frame map,   │ │
│  │ lib/reports-    │  │ (in-memory)   │   │  written by phone POST, │ │
│  │  store.ts       │  │               │   │  read by officer poll)  │ │
│  └────────────────┘  └───────────────┘   └────────────────────────┘ │
│                                                                       │
│  ┌────────────────┐  ┌────────────────────────────────────────────┐ │
│  │ lib/auth.ts     │  │ lib/push-store.ts + web-push               │ │
│  │ (better-auth,   │  │ (VAPID subscribe/send)                     │ │
│  │  Postgres pool) │  │                                             │ │
│  └────────────────┘  └────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

Uploaded media (citizen report evidence, officer KYC photos) is written to `public/uploads/` on disk. CCTV frames, KYC records, push subscriptions, and reports are held in server memory (`globalThis` maps / module state) rather than the database — only `better-auth`'s own session tables use Postgres.

---

## Project structure

```
app/
  page.tsx                 Landing page (choose Citizen / Officer)
  sign-in/                 Officer credentials + KYC gate
  citizen/                 Citizen dashboard + report submission
  citizen-submissions/     Citizen's own submitted reports
  officer/                 Officer command console home
  cctv/                    Live CCTV viewer (officer side)
  cctv-camera/             Phone camera capture page (feeds the CCTV viewer)
  map/                     Predictive heatmap
  reports/                 Report triage
  alerts/                  Alert feed
  analytics/               Charts / analytics dashboard
  system-health/           Operational status
  settings/, support/      Misc console pages
  api/
    auth/[...all]/         better-auth handler
    officer/kyc/           KYC verification endpoint
    cctv/frame/            CCTV frame upload (POST) / fetch (GET)
    reports/, reports/[id]/, reports/citizen/   Report CRUD + submission
    push/subscribe|unsubscribe|send/            Web Push endpoints

components/                Shared UI (sidebar, top nav, dashboard shell,
                            heatmap, live event log, live phone feed,
                            emergency broadcast, auth/KYC forms, etc.)
lib/                        Business logic: auth, db, stores (in-memory),
                            fraud-check (Gemini), PDF generation, Maharashtra
                            geo data, push client/server helpers
public/                     Static assets, uploaded media, service worker
```

---

## Getting started

### Prerequisites

- Node.js 18.18+ (Next.js 16 requirement)
- npm (a `pnpm-lock.yaml` is also present if you prefer pnpm)
- A PostgreSQL database (only required for officer session auth via `better-auth`)

### Install

```bash
npm install
```

### Configure environment

Create `.env.local` in the project root (see [Environment variables](#environment-variables) below).

### Run the dev server

```bash
npm run dev
```

The app runs at `http://localhost:3000` (Turbopack dev server).

### Build for production

```bash
npm run build
npm run start
```

### Lint

```bash
npm run lint
```

---

## Environment variables

| Variable | Required for | Notes |
|---|---|---|
| `DATABASE_URL` | Officer auth sessions | PostgreSQL connection string used by `better-auth` / drizzle |
| `BETTER_AUTH_SECRET` | Officer auth sessions | Random secret for signing sessions |
| `BETTER_AUTH_URL` | Officer auth sessions | Base URL of the app (falls back to Vercel/V0 env vars in hosted environments) |
| `GEMINI_API_KEY` | Citizen report authenticity check | Google Gemini API key |
| `GEMINI_MODEL` | optional | Defaults to `gemini-flash-latest` |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | Web push notifications | Generate with `npx web-push generate-vapid-keys` |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Web push notifications | Same value as `VAPID_PUBLIC_KEY`, exposed to the client |

Without `DATABASE_URL`/`BETTER_AUTH_SECRET`, the officer sign-in page still works end-to-end because the demo credentials/KYC flow (`components/auth-form.tsx`) doesn't call `better-auth` — it sets a client-side demo cookie directly. Postgres is only exercised if you wire up real auth.

---

## Testing the CCTV phone camera feature

`app/cctv-camera` uses `navigator.mediaDevices.getUserMedia`, which browsers only allow on **HTTPS or `localhost`**. To test it from a real phone on your network:

1. Run the dev server (`npm run dev`).
2. Expose it over HTTPS with a tunnel, e.g. [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/do-more-with-tunnels/trycloudflare/):
   ```bash
   cloudflared tunnel --url http://localhost:3000
   ```
3. Add the generated `*.trycloudflare.com` hostname to `allowedDevOrigins` in `next.config.mjs` (a wildcard is already configured for `*.trycloudflare.com` and `*.loca.lt`) and restart the dev server — Next.js blocks cross-origin dev asset requests from unlisted hosts by default.
4. Open the tunnel URL's `/cctv-camera` route on the phone and grant camera access; open `/cctv` on the officer console to view the live feed.

---

## Known limitations

- **In-memory data**: CCTV frames, KYC records, citizen reports, and push subscriptions are stored in process memory and are lost on server restart — not suitable for production without swapping in real persistence.
- **Demo auth**: the officer login accepts any non-empty credentials and any uploaded image for KYC; it is not a real identity verification system.
- **Uploaded files** are written to `public/uploads/` on local disk, which doesn't work on read-only/serverless deployment targets without an external object store.
- **Dev-only tunneling caveat**: when testing through a tunnel, `next dev` needs the tunnel's hostname allow-listed via `allowedDevOrigins`, or the client bundle/HMR will be blocked and the UI will appear unresponsive.
