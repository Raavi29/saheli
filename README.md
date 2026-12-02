# Saheli Full-Stack Platform
## Hope Town, Selaqui, Dehradun · CII Young Indians Yuva Innovation Challenge 2026 prototype
### Built by Parneet Kaur · BTech CSE (Cyber Security) · DBS Global University

Saheli connects homebound women in Hope Town, Selaqui with local businesses and factories that need work done, through a bilingual (Hindi and English), voice-enabled web app. CII Young Indians Yuva Innovation Challenge 2026, National Grand Finale. I led the team.

| Hindi login with one-tap demo roles | Admin dashboard | Analytics |
|---|---|---|
| ![Login](docs/screenshots/login-hindi.png) | ![Admin](docs/screenshots/admin-dashboard.png) | ![Analytics](docs/screenshots/analytics.png) |


---

## ⚡ Quick Start (3 commands)

```bash
# Terminal 1 — Backend API
cd backend
npm install
npm run seed          # creates SQLite DB + demo data
npm run dev           # starts on http://localhost:4000

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev           # starts on http://localhost:3000
```

Then open **http://localhost:3000**

---

## 🔐 Demo Login Credentials

| Role              | Email                 | Password     | What you see |
|-------------------|-----------------------|--------------|--------------|
| 🛡️ Administrator  | admin@saheli.in       | admin123     | Full map, analytics, survey, revenue |
| 🏪 Business Owner | sharma@saheli.in      | biz123       | Orders, ambassadors, Razorpay |
| 🏭 Factory        | flair@saheli.in       | factory123   | Task management, approvals |
| 👩 Saheli Worker  | sunita@saheli.in      | saheli123    | Work profile, WhatsApp bot |
| 🛒 Customer       | amit@saheli.in        | user123      | Shop, cart, full checkout |

> **Offline demo**: Tap the role cards on login — they work even without a running backend.

---

## 🗺️ Real Maps — No API Key Required

The map uses **Leaflet.js + OpenStreetMap** (completely free, real street/satellite tiles).

Features:
- 📍 Real street map of Hope Town, Selaqui area
- 🛰️ Switch between **Street / Satellite / Topo** views
- 📡 **GPS "My Location"** button — shows your real position
- 🏪 Custom pins for businesses, Sahelis, and Selaqui factory zone
- 🔵 Colony boundary circle overlay

No API key, no billing, no limits.

---

## 🎤 Voice Commands (Chrome browser)

| Say (English)      | Say (Hindi)           | Action              |
|--------------------|-----------------------|---------------------|
| "show bakery"      | "बेकरी दिखाओ"         | Filter Bakery       |
| "organic"          | "ऑर्गेनिक"            | Filter Organic      |
| "order bread"      | "ऑर्डर करो"           | Open Shop           |
| "open cart"        | "टोकरी खोलो"          | Open Cart           |
| "open map"         | "नक्शा दिखाओ"         | Go to Map           |
| "factory"          | "काम"                 | Open Factory view   |

---

## 📁 Full Project Structure

```
saheli-fullstack/
├── backend/
│   ├── src/
│   │   ├── server.js          Express server (port 4000)
│   │   ├── db/
│   │   │   ├── schema.js      SQLite schema init
│   │   │   └── seed.js        Demo data seeder
│   │   ├── middleware/
│   │   │   └── auth.js        JWT + role guard
│   │   └── routes/
│   │       ├── auth.js        Login, /me, users
│   │       └── api.js         Products, orders, tasks, sahelis, admin
│   ├── .env                   Config (port, JWT secret, DB path)
│   └── package.json
│
└── frontend/
    ├── index.html             Leaflet CSS included
    ├── vite.config.js         API proxy → localhost:4000
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx            Root + header + routing
    │   ├── api.js             Axios client (auto JWT, auto-logout)
    │   ├── index.css          Tailwind + Leaflet fix + animations
    │   ├── context/
    │   │   └── index.jsx      Auth, Theme, Language providers
    │   ├── data/
    │   │   └── constants.js   Colors, roles, demo data, map pins
    │   └── components/
    │       ├── auth/
    │       │   └── LoginScreen.jsx
    │       ├── map/
    │       │   └── ColonyMap.jsx   Real Leaflet map + GPS + layer switcher
    │       ├── ui/
    │       │   ├── index.jsx       Card, StatCard, BadgePill, etc.
    │       │   └── VoiceBar.jsx    Web Speech API voice commands
    │       └── dashboards/
    │           └── index.jsx       All 5 role dashboards
    └── package.json
```

---

## 🏗️ Tech Stack

### Backend
| Tech | Purpose |
|------|---------|
| Node.js + Express | REST API server |
| better-sqlite3 | Embedded SQLite database |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT auth tokens |
| helmet + cors | Security headers |
| express-rate-limit | Rate limiting |
| morgan | HTTP request logging |

### Frontend
| Tech | Purpose |
|------|---------|
| React 18 + Vite | UI framework |
| Tailwind CSS v3 | Styling |
| Leaflet + React-Leaflet | **Real maps** (OpenStreetMap, free) |
| Recharts | Analytics charts |
| Lucide React | Icons |
| Axios | HTTP client with auto-JWT |
| Web Speech API | Voice commands (Chrome) |

---

## 🌐 API Endpoints

```
POST   /api/auth/login          Login → JWT token
GET    /api/auth/me             Get current user
GET    /api/auth/users          List all users (admin)

GET    /api/products            List products (with category filter)
POST   /api/products            Create product (business/admin)

GET    /api/orders              List orders (role-filtered)
POST   /api/orders              Place order (customer)
PATCH  /api/orders/:id/status   Update order status

GET    /api/tasks               List task orders
POST   /api/tasks               Post new task (factory/admin)
PATCH  /api/tasks/:id           Update task status/proof

GET    /api/sahelis             List all active Sahelis (map pins)
GET    /api/sahelis/me          Current Saheli profile + tasks

GET    /api/deliveries          List deliveries
PATCH  /api/deliveries/:id      Accept/complete delivery

GET    /api/admin/stats         Platform stats (admin)
GET    /api/admin/survey        Survey analytics (admin)
GET    /api/admin/revenue       Revenue data (admin)
GET    /api/activity            Live activity feed
GET    /health                  Server health check
```

---

## 🔒 Security Features

- JWT tokens with 7-day expiry
- bcrypt password hashing (10 rounds)
- Role-based access control (5 roles)
- Rate limiting: 20 login attempts / 15 min
- Helmet security headers
- CORS restricted to frontend origin
- Input validation on all routes

---

*Saheli Platform · Hope Town, Selaqui, Dehradun*
*Hackathon Prototype 2025 · DBS Global University*
