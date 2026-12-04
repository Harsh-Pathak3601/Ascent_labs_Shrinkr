<<<<<<< HEAD
<<<<<<< HEAD
# Shrinkr-Url-Shortner
=======
# SHRINKR — URL Shortening & Link Analytics Platform

**Shorten Links. Grow Further.**

SHRINKR is a full-stack MERN (MongoDB, Express, React, Node.js) URL shortening, link management, and real-time click analytics platform. Built with a warm **Buttercream × Paprika** editorial design system, interactive WebGL/SVG micro-interactions, and a security-hardened Express API.

---

## Key Features

- **Instant & Custom URL Shortening:** Generate collision-checked `nanoid` short codes or custom branded aliases with reserved-word and duplicate conflict protection.
- **Fast Redirect Engine:** `302` redirection with automatic click event logging, `410` expired-link pages, and `404` handling.
- **Password-Protected & Expiring Links:** Optional bcrypt-hashed link passwords with a verification gate (never exposing the destination URL beforehand) and expiration presets (`1d`, `7d`, `30d`, custom date, or none).
- **Real-Time MongoDB Analytics:** Aggregation pipelines for total clicks, unique visitors (privacy-conscious daily-salted SHA-256 identifiers), daily click trends, countries, devices (`Mobile`, `Desktop`, `Tablet`, `Unknown`), browsers, and referrers across `7d`, `30d`, `90d`, `all`, and `custom` date ranges.
- **QR Code Generation:** Generate, preview, and download PNG QR codes for any short link.
- **Full Link Management:** Search, status filtering (`all`, `active`, `expired`, `inactive`), sorting, pagination, enable/disable toggle with optimistic UI, editing, and deletion.
- **Authentication & Security:** JWT authentication (`HttpOnly` cookie + `Bearer` token), bcrypt password hashing, forgot/reset password flow, Zod validation, Helmet headers, Express Rate Limit, NoSQL injection sanitization, and HTTP/HTTPS-only redirect validation.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, React Router DOM, Lucide React |
| **Design System** | Buttercream (`#FFF8E8`), Wheat (`#F0DFC2`), Paprika (`#D76B36`), Cocoa (`#563729`) · `Outfit` + `DM Sans` + `JetBrains Mono` |
| **Backend** | Node.js, Express.js, Mongoose, JWT, bcrypt, nanoid, Zod, Helmet, Express Rate Limit, `qrcode` |
| **Database** | MongoDB / MongoDB Atlas |
| **Testing** | Vitest + React Testing Library (frontend), `node:test` + Supertest + `mongodb-memory-server` (backend), Playwright (E2E) |
| **Deployment** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |

---

## Project Structure

```text
Shrinkr/
├── client/                         # React + TypeScript + Vite frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── charts/             # SVG area chart, distribution bars & Devices donut chart
│   │   │   ├── illustrations/      # Hand-drawn chain-link, paper-plane, plant & wave SVGs
│   │   │   ├── navbar/             # PublicNavbar, AppNavbar, PillNav (React Bits), Footer
│   │   │   └── ui/                 # AmbientBackground, SpecularButton, Button, Card, Input, Modal
│   │   ├── context/                # AuthContext, LinksContext, ToastContext
│   │   ├── layouts/                # PublicLayout, AppLayout
│   │   ├── pages/                  # Home, Login, Signup, Forgot/Reset Password, Dashboard, Links, Analytics, Settings, 404
│   │   ├── services/               # Typed fetch API client (apiClient.ts)
│   │   ├── tests/                  # Vitest + React Testing Library tests
│   │   ├── types/
│   │   └── utils/
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── server/                         # Node.js + Express + Mongoose backend
│   ├── src/
│   │   ├── config/                 # Environment validation & MongoDB connection
│   │   ├── controllers/            # HTTP request/response handlers
│   │   ├── jobs/                   # Periodic expired-link deactivation job
│   │   ├── middleware/             # JWT auth, Zod validation, rate limiters, NoSQL sanitize, error handler
│   │   ├── models/                 # User, Link, Click Mongoose schemas & indexes
│   │   ├── routes/                 # Auth, Links, Analytics routes
│   │   ├── services/               # Business logic & MongoDB aggregation pipelines
│   │   ├── utils/                  # URL validator, UA parser, logger, AppError
│   │   ├── validators/             # Zod request schemas
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/                      # Supertest + MongoDB Memory Server integration tests
│   ├── .env.example
│   └── package.json
├── e2e/                            # Playwright end-to-end specs
├── playwright.config.ts
├── render.yaml                     # Render backend blueprint
├── package.json                    # Root scripts using concurrently
└── README.md
```

---

## MongoDB Schema Documentation

### `User`
- `name` (`String`, required)
- `email` (`String`, unique, lowercase, indexed)
- `passwordHash` (`String`, bcrypt, `select: false`)
- `profileImage` (`String`, optional)
- `resetPasswordTokenHash`, `resetPasswordExpiresAt` (`select: false`)
- `createdAt`, `updatedAt`

### `Link`
- `userId` (`ObjectId` ref `User`, nullable for anonymous landing-page shorten, indexed)
- `originalUrl` (`String`, validated HTTP/HTTPS only)
- `shortCode` (`String`, unique, lowercase, indexed)
- `shortUrl` (`String`, `${BASE_URL}/${shortCode}`)
- `customAlias` (`String`, optional)
- `title`, `description` (`String`)
- `totalClicks` (`Number`, default `0`)
- `uniqueVisitors` (`Number`, default `0`)
- `isActive` (`Boolean`, default `true`, indexed)
- `expiresAt` (`Date`, optional, indexed)
- `passwordHash` (`String`, bcrypt, `select: false`), `hasPassword` (`Boolean`)
- Compound indexes: `{ userId: 1, createdAt: -1 }`, `{ userId: 1, totalClicks: -1 }`

### `Click`
- `linkId` (`ObjectId` ref `Link`, indexed)
- `clickedAt` (`Date`, indexed)
- `country` (`String`, derived from edge/CDN headers or `'Unknown'`)
- `city` (`String`, optional)
- `deviceType` (`Mobile` | `Desktop` | `Tablet` | `Unknown`)
- `browser` (`String`)
- `operatingSystem` (`String`)
- `referrer` (`String`)
- `visitorIdentifier` (`String`, daily-salted SHA-256 hash of IP + User-Agent)
- Compound indexes: `{ linkId: 1, clickedAt: -1 }`, `{ linkId: 1, visitorIdentifier: 1 }`

---

## Backend API Documentation

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Service health check |
| `POST` | `/api/auth/register` | Public | Register user, issue JWT & cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user, issue JWT & cookie |
| `POST` | `/api/auth/logout` | Public | Clear auth cookie |
| `GET` | `/api/auth/me` | Protected | Current user profile |
| `PATCH` | `/api/auth/profile` | Protected | Update name, email, or avatar |
| `POST` | `/api/auth/change-password` | Protected | Change password |
| `POST` | `/api/auth/forgot-password` | Public | Generate password reset token |
| `POST` | `/api/auth/reset-password` | Public | Reset password with token |
| `DELETE` | `/api/auth/account` | Protected | Delete account, links & clicks |
| `POST` | `/api/links/shorten` | Optional | Public or authenticated URL shortening |
| `POST` | `/api/links` | Protected | Create link (alias, expiration, password) |
| `GET` | `/api/links` | Protected | List links (`page`, `limit`, `search`, `status`, `sort`) |
| `GET` | `/api/links/:id` | Protected | Get owned link |
| `PATCH` | `/api/links/:id` | Protected | Update owned link |
| `DELETE` | `/api/links/:id` | Protected | Delete owned link & clicks |
| `POST` | `/api/links/:id/toggle` | Protected | Enable/disable owned link |
| `GET` | `/api/links/:id/qr` | Protected | QR Data URL or PNG (`?format=png`) |
| `GET` | `/api/analytics/overview` | Protected | Total links, active links, clicks, unique visitors, avg/day |
| `GET` | `/api/analytics/clicks` | Protected | Daily clicks time series |
| `GET` | `/api/analytics/countries` | Protected | Country distribution |
| `GET` | `/api/analytics/devices` | Protected | Device distribution |
| `GET` | `/api/analytics/browsers` | Protected | Browser distribution |
| `GET` | `/api/analytics/referrers` | Protected | Referrer distribution |
| `GET` | `/api/analytics/links/:id` | Protected | Full analytics for a single owned link |
| `GET` | `/:shortCode` | Public | `302` redirect, `410` expired page, `404`, or password gate |
| `POST` | `/:shortCode/verify` | Public | Verify password-protected link |

### Example Requests

```powershell
# Register
curl -X POST http://localhost:5000/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{"name":"Aarav Mehta","email":"aarav@shrinkr.io","password":"Password123!"}'

# Create custom, expiring, password-protected link
curl -X POST http://localhost:5000/api/links `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" `
  -d '{"originalUrl":"https://example.com/launch","customAlias":"launch-26","expirationPreset":"7d","password":"secret"}'

# Download QR PNG
curl "http://localhost:5000/api/links/<LINK_ID>/qr?format=png" `
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" --output qr.png
```

---

## Environment Variables

### Backend (`server/.env`)
- `NODE_ENV` — `development` or `production`
- `PORT` — API port (default `5000`)
- `MONGO_URI` — MongoDB or MongoDB Atlas connection string
- `JWT_SECRET` — Strong random secret (min 24 chars in production)
- `JWT_EXPIRES_IN` — JWT expiration (e.g. `7d`)
- `COOKIE_NAME` — Auth cookie name (`shrinkr_token`)
- `CLIENT_ORIGIN` — Allowed frontend origin (e.g. `https://shrinkr.vercel.app`)
- `BASE_URL` — Public backend redirect origin (e.g. `https://shrinkr-api.onrender.com`)

### Frontend (`client/.env`)
- `VITE_API_URL` — Backend API base URL (e.g. `http://localhost:5000`)

---

## Local Development

Install dependencies once:

```powershell
npm install
npm install --prefix client
npm install --prefix server
```

Create `.env` files from `.env.example` in both `client/` and `server/`, then run **both frontend and backend together** from the root directory:

```powershell
npm run dev
```

- **Frontend:** `http://localhost:5173`
- **Backend:** `http://localhost:5000`

---

## Testing

```powershell
# Backend integration tests (node:test + Supertest + mongodb-memory-server)
npm run test:server

# Frontend unit & component tests (Vitest + React Testing Library)
npm run test:client

# End-to-end tests (Playwright, with client + server running)
npx playwright test
```

---

## Production Deployment

1. **MongoDB Atlas:** Create an M0 cluster, configure a database user and network access, and copy `MONGO_URI`.
2. **Backend (Render):** Deploy `server/` using [render.yaml](file:///c:/Users/patha/OneDrive/Desktop/Shrinkr/render.yaml). Set `MONGO_URI`, `JWT_SECRET`, `BASE_URL` (your Render URL), and `CLIENT_ORIGIN` (your Vercel URL).
3. **Frontend (Vercel):** Deploy `client/` (Vite preset; [client/vercel.json](file:///c:/Users/patha/OneDrive/Desktop/Shrinkr/client/vercel.json) handles SPA rewrites). Set `VITE_API_URL` to your Render backend URL.
>>>>>>> aff9068 (Initial commit)
=======
# Shrinkr-Url-Shortner
>>>>>>> origin/main
