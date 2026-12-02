# Chandra Furniture — Handcrafted Teak & Contemporary Luxury Showroom

A full-stack, responsive web application for **Chandra Furniture**, featuring a Customer Portal with an AI Bedroom Set Builder (Anthropic Claude API) and a secured Seller Portal with OTP-based single-use authentication, real-time inventory management, automated discount scheduling, and executive financial reporting.

---

## 1. Architecture & Tech Stack

| Layer | Technology | Details |
| :--- | :--- | :--- |
| **Frontend** | React 19 (Vite) | Tailwind CSS, Framer Motion, Recharts, Lucide Icons |
| **Backend** | Node.js + Express | REST API, Helmet, CORS, Rate Limiting, Cookie Parser |
| **Database** | PostgreSQL / SQLite (Prisma ORM) | Relational schema with ACID transactions & financial reporting |
| **Authentication** | OTP-based single-use code + JWT | Whitelisted seller email/phone, 5-minute expiry, rate-limited, httpOnly cookie |
| **AI Engine** | Anthropic Claude API (Backend Only) | Contextual bedroom suite advisor constrained strictly to live in-stock catalog |
| **File Storage** | Local uploads with validation & Multer | Size & MIME validation, auto-generated unique filenames |

### Database Selection: Why PostgreSQL?
We chose **PostgreSQL** (with Prisma ORM) over MongoDB for the following reasons:
1. **Financial Reporting & Aggregations**: The Seller Portal requires strict financial reporting (COGS, gross profit margins, net profits, daily/weekly/monthly/yearly aggregations). Relational SQL joins, grouped totals, and aggregations are mathematically consistent and performant.
2. **ACID Relational Integrity for Inventory**: Decrementing stock during a showroom sale must occur in an atomic transaction alongside order creation. Relational foreign key constraints prevent orphaned items or overselling.
3. **Structured Taxonomy**: Categories, Subcategories, Products, Orders, and OrderItems have natural 1:N relations and cascade rules.
4. **Zero-Friction Local Execution**: Using Prisma ORM, local development runs instantly on zero-setup embedded SQLite (`file:./dev.db`), and easily switches to managed PostgreSQL on Render, Supabase, Neon, or Railway with a 1-line provider switch (`provider = "postgresql"`).

---

## 2. Project Folder Structure

```
Chandra Furniture/
├── .env.example                      # Root environment configuration
├── package.json                      # Workspace manager for running server & client concurrently
├── README.md                         # Architecture, setup, and seller guide
├── server/                           # Backend Node.js / Express Application
│   ├── .env.example                  # Backend environment template
│   ├── .env                          # Local active backend environment
│   ├── package.json
│   ├── prisma/
│   │   ├── schema.prisma             # Primary Prisma schema (SQLite dev / PostgreSQL prod)
│   │   ├── schema.postgresql.prisma  # PostgreSQL reference schema
│   │   └── seed.js                   # Seed script: 36+ products, categories, orders, discounts
│   ├── uploads/                      # Uploaded furniture photographs
│   └── src/
│       ├── index.js                  # Express server entry point & middleware pipeline
│       ├── config/
│       │   ├── prisma.js             # Prisma client singleton
│       │   └── constants.js          # App configurations & session duration
│       ├── middleware/
│       │   ├── authMiddleware.js     # Seller JWT verify & role protection
│       │   ├── errorHandler.js       # Global exception & 404 handler
│       │   ├── rateLimiter.js        # OTP rate limiter & general API throttle
│       │   └── uploadMiddleware.js   # Multer image validation & upload
│       ├── routes/
│       │   ├── products.routes.js    # Catalog, filters, single item, seller inventory CRUD
│       │   ├── categories.routes.js  # Categories & subcategories
│       │   ├── discounts.routes.js   # Active promotions & seller discount scheduling
│       │   ├── orders.routes.js      # Sales recording & atomic stock decrements
│       │   ├── sellerAuth.routes.js  # Request OTP, verify OTP, session verification
│       │   ├── sellerDashboard.routes.js # Summary metrics & 30-day sales charts
│       │   ├── sellerReports.routes.js   # Financial summaries, PDF & Excel export
│       │   ├── aiBedroom.routes.js   # Claude AI Bedroom Suite Assistant
│       │   ├── enquiries.routes.js   # Contact form submission & seller enquiries
│       │   ├── settings.routes.js    # Showroom address, hours, WhatsApp config
│       │   └── savedSets.routes.js   # Saved customer bedroom sets & quotes
│       └── services/
│           ├── otpService.js         # 6-digit OTP generation, bcrypt hash & lockout
│           ├── notificationService.js# OTP delivery & enquiry alerts
│           ├── aiService.js          # Anthropic Claude API integration + local curator
│           └── reportService.js      # Revenue, COGS, gross/net profit, PDF & Excel generators
└── client/                           # Frontend React / Vite Application
    ├── index.html                    # SEO tags & Google Fonts (Playfair Display + Plus Jakarta Sans)
    ├── package.json
    ├── vite.config.js                # Vite config with backend proxy
    ├── tailwind.config.js            # Custom color palette (wood, cream, forest, terracotta, brass)
    ├── postcss.config.js
    └── src/
        ├── index.css                 # Glassmorphism, animations, custom scrollbar
        ├── main.jsx
        ├── App.jsx
        ├── utils/
        │   └── api.js                # Central fetch client with credentials
        └── context/
            ├── AuthContext.jsx       # Seller authentication & inactivity auto-logout
            ├── SettingsContext.jsx   # Showroom site settings & WhatsApp config
            └── WishlistContext.jsx   # Local storage persistent customer wishlist
```

---

## 3. Quickstart & Local Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **NPM**: v9.0.0 or higher

### Step 1: Install Dependencies
From the root directory:
```bash
# Install root, backend, and frontend packages
npm run install:all
```

Or install individually:
```bash
cd server && npm install
cd ../client && npm install
```

### Step 2: Database Migration & Seeding
From the `server` directory:
```bash
cd server
npx prisma db push
node prisma/seed.js
```
*This populates the database with 36 authentic luxury furniture items across 6 categories, 2 active promotional discounts, sample orders, customer enquiries, seller accounts, and showroom settings.*

### Step 3: Run the Application
From the root directory:
```bash
npm run dev
```
- **Customer Portal**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000`
- **Seller Portal**: `http://localhost:5173/seller-admin` (Hidden route)

---

## 4. Seller Portal Credentials & Access

- **Hidden URL**: `http://localhost:5173/seller-admin`
- **Whitelisted Seller Email**: `chandrafurniture55@gmail.com`
- **Whitelisted Seller Phone**: `+94766851230`
- **OTP Verification**: Enter the email or phone above. In development mode, the 6-digit OTP is printed directly in the server console and previewed for instant testing. The code expires in 5 minutes and is single-use.

---

## 5. Deployment Guide

### Frontend (Vercel / Netlify)
1. Push the repository to GitHub.
2. In Vercel/Netlify, set **Root Directory** to `client`.
3. Set **Build Command** to `npm run build` and **Output Directory** to `dist`.
4. Set environment variable `VITE_API_URL` to your live backend URL (e.g. `https://chandra-backend.onrender.com`).

### Backend (Render / Railway)
1. In Render, create a new **Web Service** connected to your repo.
2. Set **Root Directory** to `server`.
3. Set **Build Command** to `npm install && npx prisma db push && node prisma/seed.js`.
4. Set **Start Command** to `npm start`.
5. Connect a managed PostgreSQL database (e.g. Render PostgreSQL, Supabase, or Neon) and set `DATABASE_URL` in environment variables.

---

## 6. Implementation Stages Roadmap

- [x] **Stage 1: Project Setup & Database Architecture** (Complete schema, 36+ seeded items, Express API, Vite React frontend, authentication foundations)
- [ ] **Stage 2: Customer Portal** (Sticky Mega-Menu, Hero Slider, Best-Sellers carousel, Discount popup banner, Category filtering & sorting, Product Details with zoom, About Us timeline, Contact with Google Maps, Floating WhatsApp)
- [ ] **Stage 3: Seller Portal & Security** (Hidden `/seller-admin`, OTP rate-limited login, Dashboard charts, Inventory management, Discount scheduler, Showroom sales recorder, Financial reports with Excel & PDF exports)
- [ ] **Stage 4: AI Bedroom Set Builder** (Room size, budget & style pickers, visual drag-and-drop / click-to-add, live catalog grounding, set preview collage, discount calculation, share on WhatsApp)
- [ ] **Stage 5: Polish, Micro-Animations, and Quality Testing** (Framer Motion transitions, skeleton loaders, responsive checks across mobile/tablet/desktop)
