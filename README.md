# AssetFlow AI
### Enterprise Asset & Resource Management System

AssetFlow AI is a Progressive Web Application (PWA) designed as a futuristic operating system digital twin, styled with Apple Vision Pro glassmorphism, Microsoft Fluent glow, Stripe aesthetics, and Iron Man's JARVIS holographic interface.

---

## 🚀 Technology Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion, Zustand (Persistent offline state), Recharts (Interactive diagnostics charts).
- **Service Worker / PWA:** Offline cache fallbacks, stand-alone display modes, local push simulations.

---

## 🌌 Futuristic Features Built In

### 1. Interactive 3D Floor Twin Map
- Rendered on a high-performance **HTML5 Canvas** using isometric coordinate projections.
- Features glowing neon building structures (Engineering, R&D Labs, Marketing, Operations, Executive Boardroom).
- Displays real-time wandering employee dots moving along corridors and yellow cybertruck dots traveling along parking lanes.
- Displays hovered telemetry tooltips containing occupied assets, custodian heads, and active zones.

### 2. Holographic JARVIS AI Orb
- Breathes, glows, and rotates inside a canvas particle system.
- Focus-ripple typing ring bar triggers diagnostics search queries (e.g., *"Where is Laptop AF-100?"*, *"Who owns Printer PX-200?"*, *"Show available meeting rooms"*).
- Speech synthesis simulator generates interactive audio wave curves utilizing Web Audio API.

### 3. Digital Asset Passport & Vector 3D Wireframes
- LinkedIn-style profile dashboards for hardware assets.
- Renders category-specific vector 3D models (Laptops, Cybertrucks, Routers) rotating on canvas with scans laser lines.
- Incorporates dynamic health radar charts (Reliability, Condition, Age, Cycles), warranty details, and timeline logs.
- Features quick action buttons to directly allocate custody, initiate department transfer approval chains, or raise defects logs.

### 4. Resource Scheduler & Overlap Heatmaps
- Gantt chart timeline visualizer displaying hourly blocks for rooms, cybertrucks, and holographics printers.
- Integrates database overlap checks that prevent double-booking conflicts.
- Houses a weekly peak utilization matrix mapping heat indexes (Idle -> Peak).

### 5. QR HUD Optic Scanner
- Enables webcam video stream capture or preset HUD decoders.
- Renders neon targeting grids and sweeps laser lines.
- Synthesizes browser high-frequency beeps on verification.
- Expands detailed asset overlays directly from QR scan decodes.

### 6. Maintenance Kanban Board
- Drag-and-drop repair pipeline cards through Pending, Approved, Assigned, In Progress, and Resolved.
- Resolving tickets automatically repairs asset health scores and restores their status to 'Available' inside the database ledger.

### 7. Administrative Decals
- **Subdivision setups:** Parent hierarchical tree listings.
- **Dynamic Field templates:** Custom specifications (OS Version, Insurance Dates).
- **Inventory Sweeps:** Progress trackers, auditor selectors, and discrepancies report generators.
- **Activity log:** GitHub-style tracking of timestamps, users, overrides, and mock IP routing.
- **Operator Badges:** Zero Lost Assets, Fastest Auditor awards.
- **Emergency Lockdown:** System freeze mechanism restricting asset checkout.

---

## 🛠️ Run Locally

### 1. Set Workspace Subdirectory
Ensure your active terminal or editor is inside:
`C:\Users\sangh\.gemini\antigravity\scratch\assetflow-ai`

### 2. Install Node Dependencies
(Already installed during project setup, but verify via):
```bash
npm install
```

### 3. Launch dev HUD
Execute the Next.js development server:
```bash
npm run dev
```

Open your browser to [http://localhost:3000](http://localhost:3000) to operate the Command Center dashboard.
