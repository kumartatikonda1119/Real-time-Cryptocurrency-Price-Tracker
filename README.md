# 🚀 CryptoVerse — Real-Time Cryptocurrency Dashboard

<div align="center">

![CryptoVerse](https://img.shields.io/badge/CryptoVerse-v1.0-6C63FF?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?style=for-the-badge&logo=typescript)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?style=for-the-badge&logo=nodedotjs)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?style=for-the-badge&logo=mongodb)

**A world-class, production-ready cryptocurrency price tracker with real-time WebSocket updates, interactive charts, portfolio tracking, and enterprise-grade architecture.**

</div>

---

## ✨ Features

- ⚡ **Real-Time Prices** — WebSocket streaming from Binance with < 1s latency
- 📊 **Interactive Charts** — Chart.js with gradient fills, multiple timeframes, crosshair
- 💼 **Portfolio Tracking** — Track holdings, P&L, and allocation
- 🔔 **Price Alerts** — Custom notifications when prices cross your targets
- ⭐ **Watchlists** — Save and monitor your favorite cryptocurrencies
- 🔐 **JWT Authentication** — Secure login with token refresh
- 🎨 **Premium UI** — Glassmorphism, Framer Motion animations, dark mode
- 📱 **Fully Responsive** — Mobile-first design for all screen sizes
- 🐳 **Docker Ready** — One-command deployment with Docker Compose

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| React 18 | UI Framework |
| TypeScript | Type Safety |
| Vite | Build Tool |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| Zustand | State Management |
| TanStack Query | Data Fetching & Caching |
| Chart.js | Data Visualization |
| React Hook Form | Form Management |
| Lucide React | Icons |

### Backend
| Technology | Purpose |
|-----------|---------|
| Node.js | Runtime |
| Express.js | HTTP Server |
| TypeScript | Type Safety |
| WebSocket (ws) | Real-Time Communication |
| MongoDB + Mongoose | Database |
| JWT | Authentication |
| Winston | Logging |
| Zod | Validation |

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- MongoDB (or use Docker)
- npm or yarn

### 1. Clone & Install

```bash
# Frontend
cd frontend
npm install

# Backend
cd backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example backend/.env
```

Edit `.env` with your settings (MongoDB URI, JWT secrets, etc.)

### 3. Start Development

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

Frontend: http://localhost:3000
Backend: http://localhost:5000

### Docker Deployment

```bash
docker-compose up --build
```

App available at http://localhost

## 📁 Project Structure

```
├── frontend/           # React + TypeScript + Vite
│   └── src/
│       ├── components/ # UI components (ui/, shared/, landing/, dashboard/)
│       ├── pages/      # Page components (Landing, Dashboard, Auth, etc.)
│       ├── layouts/    # Layout wrappers (DashboardLayout)
│       ├── hooks/      # Custom React hooks
│       ├── services/   # API clients (axios, WebSocket, CoinGecko)
│       ├── store/      # Zustand state stores
│       ├── types/      # TypeScript type definitions
│       ├── utils/      # Utility functions
│       └── styles/     # Global CSS + design system
├── backend/            # Node.js + Express + TypeScript
│   └── src/
│       ├── controllers/ # Route handlers
│       ├── routes/      # Express route definitions
│       ├── models/      # Mongoose schemas
│       ├── middleware/   # Auth, validation, error handling
│       ├── websocket/   # Binance stream + WS server
│       ├── config/      # App configuration
│       └── utils/       # Logger, helpers
├── docker/             # Dockerfiles + Nginx config
└── docker-compose.yml  # Multi-service orchestration
```

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/refresh` | Refresh JWT |
| GET | `/api/auth/profile` | Get profile |
| PUT | `/api/auth/profile` | Update profile |

### Watchlist (Auth Required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/watchlist` | Get watchlist |
| POST | `/api/watchlist` | Add to watchlist |
| DELETE | `/api/watchlist/:coinId` | Remove from watchlist |

### Portfolio (Auth Required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/portfolio` | Get portfolio |
| POST | `/api/portfolio` | Add holding |
| PUT | `/api/portfolio/:coinId` | Update holding |
| DELETE | `/api/portfolio/:coinId` | Remove holding |

### Alerts (Auth Required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/alerts` | Get all alerts |
| POST | `/api/alerts` | Create alert |
| PUT | `/api/alerts/:id` | Update alert |
| DELETE | `/api/alerts/:id` | Delete alert |

### WebSocket
Connect to `ws://localhost:5000/ws` for real-time price streaming.

## 🎨 Design System

- **Primary**: `#6C63FF` (Indigo)
- **Secondary**: `#00D4FF` (Cyan)
- **Accent**: `#00FFB3` (Mint)
- **Background**: `#050816` (Deep Space)
- **Success**: `#00FF7F` / **Danger**: `#FF4D6D` / **Warning**: `#FFC857`

## 📄 License

MIT License — feel free to use in your own projects.
