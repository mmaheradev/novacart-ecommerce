# NovaCart — Full-Stack MERN E-Commerce Web Application

A production-structured, responsive **MERN Stack (MongoDB, Express.js, React.js, Node.js)** E-Commerce platform with JWT authentication, role-based access control (User & Admin), product catalog with search/filtering/sorting/pagination, persistent shopping cart, Cash on Delivery & Razorpay test mode checkout, 6-stage order tracking, and a dedicated Admin Dashboard.

---

## Project Structure

```
ecommerce-app/
├── api/                    # Vercel serverless entrypoint (wraps server/server.js)
├── client/                 # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/     # Reusable UI, common, and admin components
│   │   ├── context/        # AuthContext, CartContext, ThemeContext
│   │   ├── hooks/          # Custom hooks (useDebounce)
│   │   ├── layouts/        # MainLayout & AdminLayout
│   │   ├── pages/          # 16+ storefront & admin pages
│   │   ├── routes/         # Public, Protected, and Admin route guards
│   │   ├── services/       # Axios API client & endpoint modules
│   │   └── utils/          # Currency & date formatters
│   └── package.json
├── server/                 # Node.js + Express + Mongoose REST API
│   ├── config/             # MongoDB & Cloudinary configuration
│   ├── controllers/        # Business logic for auth, products, cart, orders, payments, admin
│   ├── middleware/         # JWT protect/adminOnly, Multer, express-validator, error handler
│   ├── models/             # User, Product, Category, Cart, Order, Review schemas
│   ├── routes/             # Express route definitions
│   ├── services/           # Nodemailer email service
│   ├── utils/              # Token, Order ID, slugify, and seedData.js
│   └── server.js
├── API_DOCS.md             # REST API reference
├── package.json            # Root scripts (install:all, dev, seed)
├── vercel.json             # Vercel build, serverless API, and SPA rewrite config
└── README.md
```

---

## Local Setup Instructions

### 1. Prerequisites
- **Node.js** v20.19+ (or v22.12+) and **npm** v10+
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas URI)

### 2. Install Dependencies
From the `ecommerce-app/` root directory:
```bash
npm ci
npm ci --prefix server
npm ci --prefix client
```

### 3. Configure Environment Variables
Create `.env` files from the provided templates:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Update `server/.env` with your MongoDB Atlas `MONGO_URI` and a strong `JWT_SECRET`.
- **Razorpay (Optional for Test Mode):** Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` from your Razorpay Test Dashboard. Cash on Delivery (COD) works out of the box without any API keys.
- **Cloudinary:** Optional for local development. Required for persistent product-image uploads on Vercel because serverless filesystems are ephemeral. Uploaded images are held in memory and streamed to Cloudinary on Vercel; local development saves them under `server/uploads/`.
- **SMTP:** Required for password reset email delivery in production. In development without SMTP, reset links are logged for local testing.

### 4. Seed a Local Database (Optional, Destructive)
The seed script deletes existing collection data. It refuses to run in production, requires an explicit confirmation flag, and requires local-only account passwords in `server/.env`:
```bash
npm run seed -- --allow-destructive
```
Set `SEED_ADMIN_PASSWORD` and `SEED_CUSTOMER_PASSWORD` to unique values in `server/.env` first. Never run this script against production data.

### 5. Run the Application
Start both backend (`http://localhost:5050`) and frontend (`http://localhost:5174`) concurrently:
```bash
npm run dev
```

---

## Key Features

- **Storefront & Navigation:** Sticky navbar with dark search bar, `#FFD600` cart counter badge, light/dark theme toggle, and profile dropdown (Profile, My Orders, Admin Dashboard, Sign Out).
- **Catalog & Discovery:** Product search, category & subcategory filtering, sorting, pagination, and customer ratings/reviews.
- **Cart & Checkout:** Persistent shopping cart, Cash on Delivery & Razorpay test mode checkout, and 6-stage live order tracking.
- **Admin Dashboard:** Manage products, categories, orders, users, and store analytics.

---

## Tech Stack

- **Frontend:** React 18, Vite 7, Tailwind CSS, React Router 7, Framer Motion, Lucide Icons, Axios
- **Backend:** Node.js, Express, MongoDB, Mongoose 9, JWT, bcryptjs, Multer, Helmet

---

## Design & Color Palette

The storefront defaults to a **dark theme (`#0B0B0D` / `#141418`)** with a **golden yellow (`#FFD600`)** primary accent across all storefront, auth, checkout, and admin pages, plus full light-mode support, `tabular-nums`, loading skeletons, and accessible focus states.

---

## Vercel Deployment (Full-Stack Single Project)

This repository is configured for full-stack deployment on Vercel via [vercel.json](vercel.json) and [api/index.js](api/index.js):
- **Frontend:** Built from `client/` into `client/dist`. In production, the frontend automatically uses the same-origin `/api` route; do not commit a production `.env` file.
- **Backend API:** Express app in `server/server.js` exposed as a Vercel Serverless Function at `/api/*` and `/uploads/*`.
- **Domain:** Use the Production URL assigned by Vercel. Set that exact URL as `CLIENT_URL` in Vercel Environment Variables.

### Required Vercel Environment Variables
Set the following in your Vercel Project Settings:
- `MONGO_URI` — MongoDB Atlas connection string (`MONGODB_URI` is accepted as a backwards-compatible alias)
- `JWT_SECRET` — Strong random secret for JWT signing
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — required for product-image uploads on Vercel.

The following variables enable optional features or customize defaults:
- `JWT_EXPIRE` — JWT lifetime; defaults to `7d`.
- `CLIENT_URL` — deployed site origin; Vercel's `VERCEL_PROJECT_PRODUCTION_URL` is used when this is not set.
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` — required only for Razorpay checkout; use test credentials while validating.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL`, `FROM_NAME` — configure production password-reset email. Without SMTP, password resets fail explicitly in production.
- `PORT` — local Express port; Vercel supplies its own runtime port.
- `VITE_API_URL` — local frontend API URL only; leave unset in Vercel so requests use same-origin `/api`.
- `NODE_ENV`, `VERCEL`, `VERCEL_URL`, and `VERCEL_PROJECT_PRODUCTION_URL` are supplied by the runtime where applicable.

### Deployment Notes
1. Import the GitHub repository into Vercel and keep the project root directory as `./`.
2. Vercel reads the root `vercel.json`; do not set the Root Directory to `client` or `server`.
3. Add the required environment variables for Production (and Preview if needed).
4. Set `CLIENT_URL` to the exact deployed Vercel origin. The current Vercel deployment URL is also allowed through `VERCEL_URL`.
5. Product image uploads require Cloudinary because Vercel function filesystems are ephemeral. The Vercel handler does not write uploaded images to its filesystem.
6. MongoDB Atlas Network Access must allow Vercel connections, and the database user must have access to the database named in `MONGO_URI`.

---

## Security Highlights
- Passwords hashed with `bcryptjs` (salt rounds: 12)
- Stateless JWT authentication with route-level `protect` & `adminOnly` middleware
- `helmet` HTTP security headers, `express-mongo-sanitize`, `express-rate-limit`, and `express-validator`
- Server-side price, tax, shipping, and inventory validation during checkout
- HMAC-SHA256 signature verification for Razorpay payments
