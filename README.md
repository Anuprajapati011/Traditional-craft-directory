# The Traditional Craft Directory (Full-Stack)

A complete full-stack web application (**React + Vite + Tailwind CSS** frontend and **Node.js + Express + MongoDB / Persistent JSON Store** backend) for discovering India’s traditional artisans and GI-recognized crafts, preserving regional techniques, and enabling direct contact without middlemen.

## Architecture

- **Frontend (`src/`)**: React 18, React Router 6, Tailwind CSS, Lucide icons. Calls the live Express REST API via `/api` (proxied to `http://localhost:5000` by Vite).
- **Backend (`server/`)**: Node.js + Express REST API with:
  - **Real authentication**: `bcryptjs` password hashing and `jsonwebtoken` (JWT) Bearer tokens.
  - **Dual-mode persistence (`server/src/db.js`)**: Connects automatically to **MongoDB** via Mongoose when `MONGO_URI` is running; if MongoDB is not installed/running locally, seamlessly persists all data to disk at `server/data/store.json` so the entire backend works out of the box with zero data loss across restarts.
  - **Real file uploads (`POST /api/uploads`)**: `multer` stores artwork images inside `server/uploads/` and serves them at `/uploads/...`.
  - **Role-based access control**: Public discovery & inquiry submission, authenticated artisan self-editing, and admin-only verification/CRUD/reset routes.

## Connected Pages (9 Total)

1. **Home / Discover (`/`)** — Quick search, live backend metrics, featured GI crafts, region-based browsing, and verified artisan highlights.
2. **Artisan Directory (`/artisans`)** — Filterable by craft category, craft, state/region, specialization, and verification status, plus sorting.
3. **Search Results (`/search`)** — Combined keyword search across crafts and artisans with adjustable filters and result tabs.
4. **Craft Details (`/crafts/:slug`)** — Origin, GI status, techniques, materials, authoritative references ([handicrafts.nic.in](https://handicrafts.nic.in/), [texmin.gov.in](https://texmin.gov.in/), [handlooms.nic.in](https://handlooms.nic.in/)), and practicing artisans.
5. **Artisan Profile (`/artisans/:id`)** — Workshop background, experience, techniques, artwork gallery, completeness meter, verification audit record, and **Direct Contact Form** (`POST /api/inquiries`).
6. **About / Craft Preservation (`/about`)** — Mission, preservation pillars, verification workflow, data model, live **Success Measures** (with responsible interpretation notes), and roadmap.
7. **Admin Dashboard (`/admin`)** — Protected admin console for managing artisans, crafts, regions, inquiries, profile verification audits, and database resets.
8. **Sign In / Register (`/login`, `/register`)** — Real JWT login/registration for `visitor`, `artisan`, and `admin` roles.
9. **Artisan Profile Studio (`/artisan-studio`)** — Create/edit artisan profiles, upload artwork photos to the backend, and track completeness live.

## Setup & Run Instructions

### Deploy to Vercel

The repository is configured as a Vercel monorepo: Vercel builds the Vite frontend and serves the Express API as a serverless function. Set the project root to the repository root.

Before deploying, create a MongoDB Atlas database and a Vercel Blob store. Add these environment variables to the Vercel project for both Preview and Production:

- `MONGO_URI` — MongoDB Atlas connection string.
- `JWT_SECRET` — a long, unique secret used to sign authentication tokens.
- `BLOB_READ_WRITE_TOKEN` — the read/write token for the Vercel Blob store.

Do not use the local JSON database or local uploads for production; serverless filesystem changes are not persistent. Artwork uploads are stored in Vercel Blob and are limited to 4 MiB on Vercel. MongoDB Atlas must also allow traffic from the Vercel function. Vercel static outbound IPs require Pro or Enterprise; on Hobby, use a secure network setup appropriate for your plan rather than relying on a fixed function IP.

With the Vercel CLI installed and authenticated, link the repository and deploy:

```powershell
npx vercel login
npx vercel link
npx vercel --prod
```

The Vercel project must have the three variables above configured before production traffic is served.

### 1. Install dependencies (first time only)

```powershell
# Frontend dependencies
npm.cmd install

# Backend dependencies
npm.cmd --prefix server install
```

### 2. Start the Backend Server (Required)

```powershell
npm.cmd run server
```

This starts the Express API at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).
- If MongoDB is running at `server/.env` → `MONGO_URI`, it automatically uses MongoDB and seeds initial records.
- Otherwise, it automatically uses the persistent disk store at `server/data/store.json`.

To manually re-seed the database:

```powershell
npm.cmd run server:seed
```

### 3. Start the Frontend Dev Server (in a second terminal)

```powershell
npm.cmd run dev
```

Open `http://localhost:5173`. Vite proxies all `/api` and `/uploads` requests directly to `http://localhost:5000`.

### 4. Production Build

```powershell
npm.cmd run build
```

## Demo Accounts (Seeded with bcrypt hashes)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Visitor / Buyer** | `visitor@craftdirectory.in` | `Password123!` |
| **Artisan** | `artisan@craftdirectory.in` | `Password123!` |
| **Administrator** | `admin@craftdirectory.in` | `Admin123!` |

## Key Backend REST API Endpoints

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & active DB mode status |
| `GET` | `/api/bootstrap` | Public / Optional JWT | Initial crafts, regions, artisans, metrics (+ inquiries for authorized roles) |
| `POST` | `/api/auth/register` | Public | Register new visitor or artisan account (bcrypt + JWT) |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT token |
| `GET` | `/api/auth/me` | JWT | Validate session and return current user |
| `GET` | `/api/artisans` | Public | List & filter artisans (`category`, `craftId`, `region`, `specialization`, `verified`, `q`, `sort`) |
| `POST` | `/api/artisans` | Public / JWT | Create a new artisan profile |
| `PATCH` | `/api/artisans/:id` | Owner / Admin | Update artisan profile |
| `PATCH` | `/api/admin/artisans/:id/verify` | Admin | Record verification status, source & review date |
| `DELETE` | `/api/artisans/:id` | Admin | Remove artisan profile |
| `POST` | `/api/artisans/:id/view` | Public | Increment persistent profile view counter |
| `GET/POST/DELETE` | `/api/crafts` | Public GET / Admin write | Manage craft documentation |
| `GET/POST/DELETE` | `/api/regions` | Public GET / Admin write | Manage regions/states |
| `GET/POST/PATCH` | `/api/inquiries` | Public POST / Auth GET & PATCH | Direct buyer-to-artisan inquiries |
| `POST` | `/api/uploads` | Public | Upload artwork image (`multipart/form-data`, field `image`) |
| `GET/POST` | `/api/metrics`, `/api/metrics/track` | Public | Track searches, filter interactions, and craft views |
| `POST` | `/api/admin/reset-demo` | Admin | Reset database to clean initial demo seed |

## Genuine Sources vs. Demonstration Data

- **Craft descriptions, techniques, and materials** draw from traditional GI-recognized craft documentation referenced from [handicrafts.nic.in](https://handicrafts.nic.in/), [texmin.gov.in](https://texmin.gov.in/), and [handlooms.nic.in](https://handlooms.nic.in/).
- **Seeded artisan records** are clearly labeled `isDemo: true` with masked placeholder phone numbers and emails. Admins can replace or verify any record inside `/admin`.

## Success Measures

Tracked persistently in the backend and displayed in `/about#measures` and `/admin`:
- Total artisans listed
- Profile views
- Search & listing engagement (searches + filters + craft views)
- Percentage of profiles verified
- Platform adoption (registered accounts + direct inquiries)

*Note: These measures indicate directory visibility, engagement, and editorial trust—they do not alone prove improved artisan livelihoods or sales.*
