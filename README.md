# Instacart — Full-Stack Grocery Delivery Platform

A full-stack grocery delivery web application with a **React + TypeScript + Vite** frontend, an **Express + TypeScript + Prisma (PostgreSQL/Neon)** backend, **Stripe** checkout & webhooks, background workflows via **Inngest**, image uploads via **Cloudinary**, email notifications via **Nodemailer**, and automated **GitHub Actions CI/CD** pipelines.

---

## Tech Stack

### Client (`client/`)
- **Framework**: React 19, TypeScript, Vite 8
- **Styling**: Tailwind CSS v4
- **Routing & State**: React Router v7, TanStack Query v5, React Context (`AuthContext`, `CartContext`)
- **HTTP Client**: Axios (with JWT request/response interceptors)
- **Maps & UI**: Leaflet / React Leaflet, Lucide Icons, React Hot Toast

### Server (`server/`)
- **Runtime & Framework**: Node.js 20, Express 5, TypeScript
- **Database & ORM**: PostgreSQL (Neon serverless adapter) with Prisma 7
- **Auth & Security**: JWT (`jsonwebtoken`), `bcrypt`, origin-restricted CORS, ownership checks, upload validation
- **Payments**: Stripe Checkout & Webhook verification (`POST /api/stripe`)
- **Background Jobs & Emails**: Inngest, Nodemailer
- **Media Storage**: Cloudinary + Multer
- **Deployment**: Vercel Serverless (`@vercel/node`)

---

## Project Structure

```text
instacart/
├── .github/workflows/
│   ├── ci.yml            # Client CI (ESLint, TypeScript, Vite build)
│   ├── cd.yml            # Client CD (Deploy to Vercel after Client CI passes)
│   ├── server-ci.yml     # Server CI (npm ci + prisma generate + tsc)
│   └── server-cd.yml     # Server CD (Deploy to Vercel after Server CI passes)
├── client/               # React frontend application
│   ├── src/
│   │   ├── components/   # Reusable UI, Home, Checkout, Delivery, OrderTracking
│   │   ├── config/       # Axios API client
│   │   ├── context/      # AuthContext & CartContext
│   │   ├── pages/        # Storefront, Admin, and Delivery Partner pages
│   │   └── types/        # TypeScript interfaces
│   ├── .env.example
│   └── vercel.json
└── server/               # Express API & Inngest worker
    ├── config/           # Prisma, Cloudinary, Nodemailer setup
    ├── controllers/      # Route handlers
    ├── inngest/          # Background jobs (low-stock alerts, order emails)
    ├── middleware/       # Auth, Admin, Delivery Partner guards
    ├── prisma/           # Prisma schema
    ├── routes/           # Express API routes
    ├── scripts/          # Database seed script
    ├── types/            # Express Request type augmentations
    ├── .env.example
    ├── server.ts
    └── vercel.json
```

---

## Getting Started

### Prerequisites
- **Node.js** v20+
- **PostgreSQL** database (e.g., [Neon](https://neon.tech/))
- Accounts/keys for **Stripe**, **Cloudinary**, **SMTP** (e.g., Brevo/Gmail), and **Inngest** (optional for background jobs)

### 1. Clone the Repository
```bash
git clone https://github.com/DPanvish/Instacart.git
cd Instacart
```

### 2. Backend Setup (`server/`)
```bash
cd server
cp .env.example .env
# Fill in your values in server/.env

npm install          # Also runs `prisma generate` via postinstall
npx prisma db push   # Push schema to your PostgreSQL database
npx tsx scripts/seed.ts   # (Optional) Seed sample products
npm run server       # Starts dev server with nodemon + tsx on http://localhost:5000
```

### 3. Frontend Setup (`client/`)
```bash
cd client
cp .env.example .env
# Adjust values in client/.env if needed

npm install
npm run dev          # Starts Vite dev server on http://localhost:5173
```

---

## Environment Variables

Example templates are provided in [client/.env.example](client/.env.example) and [server/.env.example](server/.env.example).

### Client (`client/.env`)
| Variable | Description | Default |
| :--- | :--- | :--- |
| `VITE_BASE_URL` | Backend API base URL | `http://localhost:5000/api` |
| `VITE_CURRENCY_SYMBOL` | Currency symbol displayed in UI | `$` |

### Server (`server/.env`)
| Variable | Description |
| :--- | :--- |
| `PORT` | Local server port (defaults to `5000`) |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS, Stripe redirects, and email links (comma-separated) |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `ADMIN_EMAILS` | Comma-separated list of admin email addresses |
| `STRIPE_SECRET_KEY` | Stripe secret API key (`sk_test_...` / `sk_live_...`) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret (`whsec_...`) for `POST /api/stripe` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `SMTP_USER` | SMTP username |
| `SMTP_PASS` | SMTP password |
| `SENDER_EMAIL` | Sender email address for transactional emails |
| `INNGEST_EVENT_KEY` | Inngest Event Key |
| `INNGEST_SIGNING_KEY` | Inngest Signing Key (`signkey-prod-...`) |

---

## Available Scripts

### Client (`client/`)
- `npm run dev` — Start Vite development server
- `npm run lint` — Run ESLint
- `npm run build` — Type-check (`tsc -b`) and build for production
- `npm run preview` — Preview production build locally

### Server (`server/`)
- `npm run server` — Start development server with `nodemon` + `tsx`
- `npm start` — Start server with `tsx server.ts`
- `npm run build` — Compile TypeScript to `dist/` (`tsc`)
- `npm run postinstall` — Generate Prisma Client (`prisma generate`)

---

## Login Portals
- **`/auth`** — Role-selector portal page linking to Customer/Admin Login (`/login`) and Delivery Partner Login (`/delivery/login`).
- **`/login`** — Customer and Admin sign-in / registration.
- **`/delivery/login`** — Delivery Partner sign-in.

---

## CI/CD Workflows (GitHub Actions)

- **Client CI** ([.github/workflows/ci.yml](.github/workflows/ci.yml)): Runs `npm ci`, `npm run lint`, and `npm run build` in `client/` on pushes/PRs to `master`/`main`.
- **Client CD** ([.github/workflows/cd.yml](.github/workflows/cd.yml)): Triggered automatically after **Client CI Pipeline** succeeds on `master`/`main` to deploy the frontend to Vercel production (requires `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_CLIENT_PROJECT_ID` repository secrets).
- **Server CI** ([.github/workflows/server-ci.yml](.github/workflows/server-ci.yml)): Runs `npm ci` (with `prisma generate`) and `npm run build` (`tsc`) in `server/` on pushes/PRs to `master`/`main`.
- **Server CD** ([.github/workflows/server-cd.yml](.github/workflows/server-cd.yml)): Triggered automatically after **Server CI Pipeline** succeeds on `master`/`main` to deploy the backend to Vercel production (requires `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_SERVER_PROJECT_ID` repository secrets).
