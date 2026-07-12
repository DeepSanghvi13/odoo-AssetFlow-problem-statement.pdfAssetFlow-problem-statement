# AssetFlow AI
### Enterprise Asset & Resource Management System

AssetFlow AI is an enterprise-grade Progressive Web Application (PWA) designed as a futuristic operating system digital twin. It is styled with Apple Vision Pro glassmorphism, Microsoft Fluent glow, Stripe aesthetics, and Iron Man's JARVIS holographic interface.

Both the Next.js frontend client and the Express.js backend server compile cleanly with zero TypeScript errors.

---

## 🛠️ Technology Stack & Architecture

The project is configured as a monorepo splits into two layers:

### 1. Frontend Client (`/` & `/src`)
- **Core:** Next.js 15 (App Router with static & dynamic rendering), React 19, TypeScript.
- **Styling & Motion:** Tailwind CSS, Framer Motion, Vanilla CSS grids.
- **State Management:** Zustand with LocalStorage hydration for offline persistence.
- **Charts:** Recharts for dynamic asset diagnostics and compliance logs.
- **Animations:** High-performance vector transformations rendered on HTML5 Canvas.

### 2. Backend API Server (`/server`)
- **Runtime & Web Frame:** Node.js, Express.js, TypeScript, CORS.
- **Database ORM:** Prisma Client linked to local SQLite database (for out-of-the-box dev execution) and compatible with production PostgreSQL.
- **Security:** JSON Web Tokens (JWT) access + refresh tokens, Bcrypt password hashes, and OTP Two-Factor Authentication.
- **Diagnostics AI:** Natural language live database query interpreter, machine calibration forecasting model, and automated telemetry daily brief.

---

## 📁 Repository Structure

```
├── public/                 # Static landing assets and PWA icons
├── server/                 # Express.js REST API Server
│   ├── prisma/             # SQLite/PostgreSQL Database Schema
│   │   ├── schema.prisma   # Normalized models & indices
│   │   └── dev.db          # Auto-generated database file
│   ├── src/                # Backend TypeScript source
│   │   ├── server.ts       # Express app and seeding logic
│   │   ├── middlewares/    # JWT secure clearance authenticators
│   │   └── routes/         # Auth, Asset registry, Calendar schedules, Kanban, and AI
│   ├── package.json        # Server scripts
│   └── tsconfig.json       # Backend TypeScript config
├── src/                    # Next.js Frontend Client
│   ├── app/                # App Router channels
│   │   ├── (public)/       # Marketing pages (Home, Features, Pricing, Docs, About, Demo)
│   │   ├── dashboard/      # Secure control center
│   │   ├── login/          # Security split screen and biometrics scans
│   │   ├── signup/         # Multi-step onboarding wizard
│   │   └── not-found.tsx   # Custom space void astronaut
│   ├── components/         # HUD maps, JARVIS, calendars, Kanban, cards
│   ├── store/              # Offline-first state persistence client
│   └── globals.css         # Visual styles and glow rules
├── package.json            # Root monorepo concurrently controller
└── vercel.json / render.yaml # Cloud deployment blueprints
```

---

## 🌌 Core Features & Visual Engines

### 1. Cinematic 3D Digital Twin (`/` & `/dashboard`)
- Projected in isometric angles on an HTML5 canvas.
- Features glowing building sectors (Engineering, Operations, R&D Labs).
- Animates moving personnel and delivery vehicles, feeding hover-sensitive telemetry info panels in real time.

### 2. JARVIS AI Chatbot & Diagnostics (`/api/ai`)
- Focus-ripple typing ring bar triggers natural language database queries (e.g., *"Where is Laptop AF-100?"*, *"List occupied spaces"*).
- Speech synthesis waveforms are calculated via Web Audio API.
- Generates predictive calibration scores based on hardware purchase logs and wear indices.

### 3. QR HUD Optical Scanner (`/dashboard`)
- Decodes mockup scan codes with neon visual sweeps and laser targeting grids.
- Triggers browser high-frequency sound beeps on verification.
- Displays asset passports details immediately.

### 4. Overlaps Scheduler & Kanban Board (`/dashboard`)
- Gantt chart calendars with database check validation that prevents double-booking slots.
- Drag-and-drop defect tickets. Resolving tickets automatically repairs asset health scores and restores status inside the DB.

### 5. Multi-Step Onboarding Wizard (`/signup`)
- Step-by-step indicator (Account ➔ Corporate Division ➔ Security Keys).
- Validates active departments and registers personnel.

### 6. Fingerprint Biometrics Bypass (`/login`)
- Glass split screen login incorporating scrolling secure log streams.
- Clicking the mock biometrics scanner sweeps a green laser progress bar, logging in immediately as the seeded Admin user.

---

## 🔌 Hybrid Offline PWA Synchronization

For maximum resilience, the client application utilizes a hybrid online/offline architecture:
- **Offline Persistence:** Zustand store local storage holds operational states.
- **Active Network Synchronization:** Operations book space, register assets, and raise tickets trigger async API requests to `http://localhost:5000` to update the SQLite database.
- **Offline Fallback:** If the connection fails or the server is down, console logs notify the client:
  `Backend REST endpoints offline. Operating in PWA persistent mode.`
  The app remains fully functional using local sandbox assets!

---

## 🚀 Quick Start Guide

You can launch both the frontend client and the backend server concurrently with a single command from the root directory:

### 1. Configure the Environment
Ensure `server/.env` is initialized:
```bash
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="assetflow_jwt_secret_key"
JWT_REFRESH_SECRET="assetflow_jwt_refresh_secret_key"
```

### 2. Launch Concurrently
From the project root workspace directory, run:
```bash
npm run dev
```

Your browser dashboard will launch at [http://localhost:3000](http://localhost:3000) and link to the backend server at [http://localhost:5000](http://localhost:5000).

### 🔑 Default Credentials (Auto-Seeded)
Use the following credentials to bypass biometrics and access the dashboard:
- **Email:** `admin@assetflow.ai`
- **Password:** `admin123`
- **Role:** Admin (Secure clearance levels)
