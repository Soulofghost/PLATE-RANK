<div align="center">

# PlateRank

**Precision nutrition tracker for Indian, Kerala, and international gym meals — with AI meal photo analysis, deterministic Plate Scoring, packaged-product intelligence, and custom social share posters.**

[![React 19](https://img.shields.io/badge/React-19-13161A?style=flat-square&logo=react&logoColor=B9F34C)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-13161A?style=flat-square&logo=typescript&logoColor=B9F34C)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-API-13161A?style=flat-square&logo=express&logoColor=B9F34C)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle%20ORM-13161A?style=flat-square&logo=postgresql&logoColor=B9F34C)](https://orm.drizzle.team/)
[![PWA Ready](https://img.shields.io/badge/PWA-Installable-13161A?style=flat-square&logo=pwa&logoColor=B9F34C)](#releases--downloads)
[![Tests](https://img.shields.io/badge/Tests-37%20Passing-B9F34C?style=flat-square&labelColor=13161A)](#testing--verification)

[Live App](https://ais-pre-h32n6py3cpl37twcre5ls5-360701490977.asia-southeast1.run.app) · [Screenshots](#screenshots) · [Features](#features) · [Releases & Downloads](#releases--downloads) · [Quick Start](#getting-started)

</div>

---

## Overview

**PlateRank** is built for athletes and everyday gym-goers who actually eat Indian, Kerala, and packaged foods. Generic trackers struggle with hidden restaurant oil, household units (*katori*, *bowl*, *scoop*), and regional nutrition labels. PlateRank combines server-side AI food recognition, a transparent **0–100 Plate Score** engine, a curated Indian packaged-food catalog with real barcode/photo enrichment, and full multi-user PostgreSQL persistence.

---

## Screenshots

| Today Dashboard *(Preview)* | Products Search *(Live App)* |
| :---: | :---: |
| ![PlateRank Today Dashboard](docs/screenshots/dashboard.jpg) | ![PlateRank Products Search](docs/screenshots/products-search.png) |

| Product Detail & Company Card *(Preview)* | Custom Share Poster Studio *(Preview)* |
| :---: | :---: |
| ![PlateRank Product Detail](docs/screenshots/product-detail.jpg) | ![PlateRank Share Poster Studio](docs/screenshots/poster-studio.jpg) |

> *Note: `Products Search` is a live capture from the running app. The other three images are visual showcase previews illustrating PlateRank's Today dashboard, enriched product detail page, and 9:16 social share poster.*

---

## Features

### 1. Daily Tracking & Deterministic Plate Scoring
- **Goal-aware targets:** Supports *Cut*, *Lean Bulk*, *Recomp*, *Maintenance*, *High Protein*, and *Low Carb* with Mifflin–St Jeor BMR/TDEE calculations and training-day vs. rest-day calorie/carb splits.
- **Deterministic 0–100 Plate Score (S–F):** Evaluates every logged meal across five transparent components: protein efficiency, calorie density & goal fit, carb/fiber/sugar quality, fat quality & hidden restaurant oil/ghee, and whole-food micronutrients.
- **Adaptive TDEE & Weekly Context:** Tracks rolling 7-day average weight, protein adherence, and calm calorie-overage explanations with safe ±150 kcal weekly adjustment caps.

### 2. AI Meal Logging & Portion Control
- **AI Plate Photo Analysis:** Snap a meal photo to identify individual dishes (Indian, Kerala, and international), local names, household quantities, macros, micronutrients, suspected hidden oil/sugar, and smart swap suggestions.
- **Quick-Log Natural Text:** Type meals naturally (e.g., *"2 eggs, 1 scoop whey, 40g oats with 200ml toned milk"*) to parse into editable food items instantly.
- **Barcode & Starter Library:** Scan barcodes (Open Food Facts v3/v2 + USDA FoodData Central) or pick from pre-seeded Indian/Kerala/gym staple foods and custom recipes.

### 3. Product Intelligence & Curated Indian Catalog
- **Curated Indian Reference Catalog:** Includes **35 popular Indian packaged foods and supplements** (Amul, MuscleBlaze, Optimum Nutrition, Avvatar, As-It-Is, Naturaltein, The Whole Truth, Isopure, Pintola, MyFitness, Alpino, Sundrop, Quaker, Saffola, Bagrry's, Yogabar, RiteBite, SuperYou, Epigamia, Milky Mist, Fast&Up, Wellcore, Enerzal), with **11 flagship items already matched to real Open Food Facts India barcodes and 31 multi-angle pack & label photos**.
- **Unified Enrichment API (`POST /api/products/:id/enrich`):** One-tap **Fetch company details & photos** combines Open Food Facts v3/v2, USDA FoodData Central, and grounded web search to populate real HTTPS pack photos (front, nutrition label, ingredients, packaging), official company/manufacturer details, FSSAI license info, storage/preparation notes, and clickable citations — without overwriting packet-verified values or inventing missing nutrition.
- **Packet OCR Scanning:** Upload front, nutrition, ingredients, and regulatory pack photos to extract label data, review side-by-side, and save verified entries.
- **Dynamic Nutrition Views & Comparisons:** Toggle **Per 100g/ml**, **Per Serving**, **Per Package**, or **Custom Portion**; compare 2–4 products side by side; calculate **₹ per gram of protein**; and flag profile-based allergen warnings.
- **My Products Inventory:** Track opened supplements and pantry staples, servings left, expiry dates, and build repeatable meal templates directly from your shelf.

### 4. Custom Social Share Poster Studio
- Generate high-resolution downloadable/shareable social media posters in **Feed (4:5)**, **Story (9:16)**, and **Square (1:1)** formats.
- Choose from **4 dark/editorial themes** (*Obsidian*, *Chalk*, *Trackside*, *Carbon*), customize your avatar photo, display name, `@handle`, caption, and toggle calories, macros, Plate Score, and streak visibility.

### 5. Streaks, History & Data Portability
- Tracks separate streaks for **food logged**, **nutrition completed**, **protein target**, and **water target** with rest/pause day protection and milestones.
- Full history calendar, **CSV import** (meals & body weight with duplicate detection), **full JSON account export**, and complete **account deletion** (clearing PostgreSQL records and attempting Firebase Auth removal).

---

## Releases & Downloads

| Distribution | Format | Status | How to Get It |
| :--- | :--- | :--- | :--- |
| **Live Web App (PWA)** | Browser / Home Screen | **Available Now** | Open the [Live App](https://ais-pre-h32n6py3cpl37twcre5ls5-360701490977.asia-southeast1.run.app) and tap **Install / Add to Home screen** in Chrome (Android/Desktop) or Safari (iOS). |
| **Android App** | `.apk` (Capacitor) | **Auto-built on GitHub Releases** | Download `platerank-vX.Y.Z.apk` from your repository's **Releases** tab (generated automatically by `.github/workflows/release.yml`). |
| **Source & Build Bundle** | `.zip` Archive | **Auto-built on GitHub Releases** | Download `platerank-vX.Y.Z.zip` + `SHA256SUMS.txt` from your repository's **Releases** tab. |

### Publish a New GitHub Release (`.apk` + `.zip`)
1. Push or sync this repository to GitHub.
2. *(Optional)* In **GitHub → Settings → Secrets and variables → Actions → Variables**, add `PLATERANK_APP_URL` pointing to your live HTTPS server URL (defaults to the shared preview URL in `capacitor.config.json`).
3. Create and push a version tag:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```
GitHub Actions automatically runs type checks, builds the production web app, packages **`platerank-v1.0.0.zip`**, compiles **`platerank-v1.0.0.apk`** using Capacitor + Android SDK, generates **`SHA256SUMS.txt`**, and publishes all three under **Releases**.

You can also run the workflow manually from **GitHub → Actions → Build & Publish GitHub Release (APK + ZIP) → Run workflow**.

### Create a Local Release `.zip`
```bash
npm ci
npm run lint
npm run build
zip -r platerank-release.zip dist server.ts src public docs supabase capacitor.config.json package.json tsconfig.json vite.config.ts .env.example README.md -x "node_modules/*" ".git/*" "*.env" "*.env.local"
```

### Build an Android `.apk` Locally (Optional)
> Requires **Node.js 22+**, **Android Studio**, and **JDK 21**. Uses the committed `capacitor.config.json`.

```bash
npm install --no-save @capacitor/core @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```
The compiled APK is saved to `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, React Router, Recharts, Lucide Icons |
| **Mobile / Scanning** | Progressive Web App (`manifest.webmanifest` + Service Worker), `html5-qrcode`, Canvas 2D Poster Renderer |
| **Backend** | Node.js 22, Express, `tsx` runtime, Zod validation, per-user rate limiters |
| **Database** | PostgreSQL (Supabase / Cloud SQL compatible) via Drizzle ORM with Row Level Security on all 15 `public` tables |
| **Auth** | Firebase Authentication (Google Sign-In) + server-side `firebase-admin` ID token verification |
| **AI & External Data** | `@google/genai` (server-side Gemini Interactions API + Google Search grounding), Open Food Facts v3/v2, USDA FoodData Central |

---

## Getting Started

### Prerequisites
- **Node.js** `>= 22`
- **PostgreSQL** database (Supabase session pooler over TLS recommended, or local Postgres)
- **Firebase** project with Google Authentication enabled
- **Gemini API key** (server-side only, never exposed to the browser)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` (or configure secrets in your hosting dashboard):

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `GEMINI_API_KEY` | Yes | Server-side key for meal photo analysis, packet OCR, quick-log parsing, and grounded product research. |
| `DATABASE_URL` | Yes | PostgreSQL connection string (TLS enabled automatically for remote hosts). |
| `APP_URL` | Optional | Public URL of the deployed application. |
| `FDC_API_KEY` | Optional | USDA FoodData Central API key (defaults to rate-limited `DEMO_KEY`). |
| `DATABASE_SSL_REJECT_UNAUTHORIZED` | Optional | Set `"true"` in production to strictly verify the PostgreSQL TLS certificate chain. |
| `SUPABASE_PROJECT_REF` | Optional | Enables automatic IPv4 pooler host routing for Supabase direct URIs. |
| `SUPABASE_POOLER_HOST` | Optional | Overrides the Supabase session pooler hostname when routing from IPv4 containers. |

### 3. Run in Development
```bash
npm run dev
```
The Express server serves both `/api/*` and the Vite React SPA on `http://localhost:3000`.

### 4. Production Build & Start
```bash
npm run lint
npm run build
NODE_ENV=production npm start
```

---

## Key API Routes

All routes except `GET /api/health` require a valid `Authorization: Bearer <firebase-id-token>` header.

| Area | Endpoints |
| :--- | :--- |
| **Health** | `GET /api/health` (DB readiness check, returns `200 { "status": "ok" }`) |
| **Profile & Account** | `GET /api/profile`, `PATCH /api/profile`, `GET /api/account/export`, `DELETE /api/account` |
| **Meals & Check-Ins** | `GET/POST /api/meals`, `PATCH/DELETE /api/meals/:id`, `GET/PUT /api/checkins`, `POST /api/analyze-plate`, `POST /api/ai/parse-meal-text` |
| **Foods & Recipes** | `GET /api/foods/search`, `POST /api/foods/barcode`, `POST /api/foods/custom`, `POST /api/seed-starters`, `GET/POST/DELETE /api/recipes` |
| **Products** | `GET /api/products/search`, `POST /api/products/barcode`, `POST /api/products/scan-packet`, `POST /api/products/confirm`, `POST /api/products/seed-curated`, `GET /api/products/:id`, `POST /api/products/:id/research`, `POST /api/products/:id/enrich`, `POST /api/products/:id/favorite` |
| **Personalization** | `GET /api/personal/dashboard`, `GET/POST/PATCH/DELETE /api/personal/products`, `GET/POST/DELETE /api/personal/templates`, `GET/PUT /api/personal/preferences`, `GET/PATCH /api/personal/streaks`, `GET /api/personal/insights`, `POST /api/personal/import/meals`, `POST /api/personal/import/weights` |

---

## Testing & Verification

```bash
# Run all 37 unit tests (DB URL parsing, nutrition math, Plate Score, product analysis, streaks, insights)
npx tsx --test \
  src/db/parseDatabaseUrl.test.ts \
  src/lib/nutrition.test.ts \
  src/lib/productAnalysis.test.ts \
  src/lib/personalization.test.ts \
  src/lib/intelligence.test.ts

# Type-check & build production bundle
npm run lint
npm run build
```

---

## Security & Production Notes

- **Zero browser-exposed secrets:** `GEMINI_API_KEY`, `DATABASE_URL`, and `FDC_API_KEY` are read exclusively on the backend via `process.env`.
- **Per-user isolation & RLS:** All user records filter strictly by the authenticated user's database ID, and all 15 `public` Supabase tables have Row Level Security enabled to block direct anonymous browser access.
- **Safe URLs & error handling:** All queries are parameterized via Drizzle ORM, enriched product photos and official brand links require `https:`, per-user sliding-window rate limiters guard write/AI routes, and failed `500`/`502` routes return clean generic messages without leaking internal stack or SQL details.
- **Operational polish:** Includes immutable caching for hashed `/assets/*` bundles, `no-cache` on `index.html`, a 20-second DB query timeout, `SIGTERM`/`SIGINT` graceful shutdown, and a `GET /api/health` readiness endpoint.

---

## License

Private / All rights reserved — update this section with your chosen open-source or commercial license before publishing publicly.
