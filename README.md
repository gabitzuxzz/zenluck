# 🌿 ZenLuck — Premium Case Opening Platform

> A production-grade crypto-based digital rewards platform with case opening mechanics. Built with a premium fintech-inspired design — minimal, calm, and modern.

![Tech Stack](https://img.shields.io/badge/stack-Vite%20%7C%20React%20%7C%20TypeScript%20%7C%20Node%20%7C%20Prisma%20%7C%20PostgreSQL-blue)

---

## ✨ Features

- **🔐 Authentication** — Secure register/login with JWT and bcrypt password hashing
- **💼 User System** — Profiles, balances, and transaction history
- **💳 Crypto Deposits** — Deposit via NOWPayments (100+ cryptocurrencies)
- **🎁 Case Opening** — Weighted probability system with server-side roll calculation
- **🎞️ Smooth Animations** — Framer Motion-powered horizontal scroll with deceleration easing
- **📦 Inventory** — Grid view with rarity filters
- **📊 Dashboard** — Fintech-style overview of balance, items, and activity
- **🔒 Secure** — Input validation (Zod), rate limiting, payment webhook verification

---

## 🛠️ Tech Stack

### Frontend
- **Vite** + **React 18** + **TypeScript**
- **TailwindCSS** — Custom design system (no UI libraries)
- **Framer Motion** — Animations
- **React Router** — Client-side routing
- **TanStack Query** — Server state management
- **Recharts** — Charts (optional)

### Backend
- **Node.js** + **Express**
- **TypeScript**
- **Prisma ORM** + **PostgreSQL**
- **Zod** — Request validation
- **JWT** — Authentication
- **bcryptjs** — Password hashing
- **express-rate-limit** — Rate limiting

### Payments
- **NOWPayments** — Crypto payment gateway

---

## 📁 Project Structure

```
zenluck/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   └── seed.ts            # Seed data (cases & items)
│   ├── src/
│   │   ├── config/            # Environment config
│   │   ├── middleware/        # Auth & error handling
│   │   ├── routes/            # Express routes
│   │   ├── services/          # Business logic
│   │   ├── utils/             # Prisma client, errors
│   │   └── index.ts           # Server entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/        # Shared UI components
│   │   ├── pages/             # Route pages
│   │   ├── utils/             # API client, auth context
│   │   ├── App.tsx            # Root with routing
│   │   ├── main.tsx           # Entry point
│   │   └── index.css          # Tailwind + design system
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
├── .env.example
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn
- NOWPayments account (for payment features)

### 1. Clone & Install

```bash
git clone <repo-url>
cd zenluck

# Install backend
cd backend
npm install

# Install frontend
cd ../frontend
npm install
```

### 2. Database Setup

```bash
# Create the database
createdb zenluck

# Or via psql
psql -U postgres -c "CREATE DATABASE zenluck;"

# Run Prisma migrations
cd backend
npx prisma migrate dev --name init

# Seed the database with cases and items
npm run db:seed
```

### 3. Environment Variables

Copy `.env.example` files:

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

Edit `backend/.env`:

```env
PORT=4000
DATABASE_URL="postgresql://user:password@localhost:5432/zenluck"
JWT_SECRET="your-secret-key-change-in-production"
NOWPAYMENTS_API_KEY="your-nowpayments-api-key"
NOWPAYMENTS_IPN_SECRET="your-nowpayments-ipn-secret"
FRONTEND_URL="http://localhost:5173"
NODE_ENV="development"
```

### 4. Run Locally

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

The app will be available at:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:4000/api

---

## 💳 NOWPayments Configuration

1. Create an account at [NOWPayments](https://nowpayments.io)
2. Get your **API Key** from the dashboard
3. Set up an **IPN Secret** (Instant Payment Notification)
4. Configure the **IPN Callback URL** to: `https://your-domain.com/api/webhook/nowpayments`
5. Add the API key and IPN secret to your `.env` file

> For local development, use a tool like [ngrok](https://ngrok.com) to expose your local server for webhook testing:
> ```bash
> ngrok http 4000
> ```

---

## 🎰 Case Opening System

The case opening logic works as follows:

1. **Frontend** sends a `POST /api/cases/open` request with the case ID
2. **Backend** verifies the user has sufficient balance
3. **Backend** uses weighted random selection:
   - Sums all item weights
   - Generates a random roll (0-total weight)
   - Picks the item whose cumulative weight range contains the roll
4. **Backend** deducts balance, creates inventory item and transaction history
5. **Frontend** receives the winning item BEFORE animation starts
6. **Animation** visualizes the server-side result with a smooth Framer Motion horizontal scroll

### Rarity Weights

| Rarity     | Weight Range | Typical Drop Rate |
|------------|-------------|-------------------|
| Common     | 25-40       | ~35%              |
| Uncommon   | 15-25       | ~25%              |
| Rare       | 10-22       | ~15%              |
| Epic       | 7-15        | ~10%              |
| Legendary  | 3-8         | ~5%               |
| Mythic     | 1-3         | ~1%               |

---

## 🔌 API Endpoints

| Method | Endpoint                    | Auth     | Description                  |
|--------|-----------------------------|----------|------------------------------|
| POST   | `/api/auth/register`        | No       | Create account               |
| POST   | `/api/auth/login`           | No       | Sign in                      |
| GET    | `/api/auth/me`              | Yes      | Get current user             |
| GET    | `/api/cases`                | No       | List all cases               |
| GET    | `/api/cases/:slug`          | No       | Get case details             |
| POST   | `/api/cases/open`           | Yes      | Open a case                  |
| GET    | `/api/wallet`               | Yes      | Get wallet balance           |
| POST   | `/api/wallet/deposit`       | Yes      | Create deposit invoice       |
| GET    | `/api/wallet/history`       | Yes      | Transaction history          |
| GET    | `/api/inventory`            | Yes      | List inventory items         |
| POST   | `/api/webhook/nowpayments`  | No*      | Payment confirmation webhook |

> *Webhook is verified via HMAC signature

---

## 🌐 Deployment

### Frontend (Vercel)

```bash
cd frontend
npm install
npm run build

# Deploy to Vercel
vercel --prod
```

Set environment variable:
- `VITE_API_URL` → Your backend URL (e.g., `https://zenluck-api.railway.app/api`)

### Backend (Railway.app)

```bash
cd backend

# Ensure Prisma generates client on build
# Add build command: npx prisma generate && npm run build
# Add start command: npm run start
```

Set environment variables in Railway:
- `DATABASE_URL` → Railway PostgreSQL URL
- `JWT_SECRET` → Strong random secret
- `NOWPAYMENTS_API_KEY` → Your NOWPayments API key
- `NOWPAYMENTS_IPN_SECRET` → Your IPN secret
- `FRONTEND_URL` → Your Vercel frontend URL
- `NODE_ENV` → `production`

### Important for Production
1. Change `JWT_SECRET` to a strong random value
2. Enable HTTPS
3. Set up proper CORS origins
4. Configure rate limiting for production
5. Set up database connection pooling
6. Monitor with application performance tools

---

## 🎨 Design System

ZenLuck uses a custom dark green design system:

- **Background:** `#0b0f0c` (deep dark green)
- **Primary:** `#2ecc71` (clean green)
- **Muted Greens:** `#1f3a2e`, `#163026`
- **Text:** `#e8f5e9`
- **Borders:** `#1a2e22`
- **Typography:** Inter (modern sans-serif)
- **Radius:** Generous rounding (1-1.5rem)
- **Style:** Minimal, spacious, Apple-level refinement

No neon, no flashy effects, no casino aesthetics.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run linters and tests
5. Submit a pull request

---

## 📄 License

MIT — see [LICENSE](LICENSE) for details.
