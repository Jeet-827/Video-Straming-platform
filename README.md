# Ember (`stream-hlc`)

A full-stack video streaming and sharing platform built with **React + Vite + Tailwind CSS** on the frontend and **Node.js + Express + PostgreSQL + Redis + ImageKit** on the backend.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite, Tailwind CSS v4, React Router, Redux Toolkit, Axios, Lucide Icons, `@imagekit/react` |
| **Backend** | Node.js, Express 5, `pg` (PostgreSQL), `redis` v6, `jsonwebtoken`, `bcrypt`, `imagekit` |
| **Database & Cache** | PostgreSQL, Redis 8 (Docker) |
| **Media Storage / CDN** | ImageKit |

---

## System Architecture

```mermaid
flowchart LR
    Client["React Client\n(Vite :5173)"]
    API["Express API Server\n(Node.js :4000)"]
    PG[("PostgreSQL\n(pg Pool via DBURI)")]
    Redis[("Redis 8\n(Docker :6379)")]
    IK["ImageKit CDN\n(Video & Image Storage)"]

    Client -- "REST API / Auth\n(Axios + CORS)" --> API
    Client -- "1. GET /api/v1/upload/uploadauth" --> API
    API -- "2. Signed Upload Token" --> Client
    Client -- "3. Direct Video Upload\n(@imagekit/react)" --> IK

    API -- "SQL Queries\n(Postgresh.config.js)" --> PG
    API -- "Cache / Session\n(Redis.config.js)" --> Redis
    API -- "Auth Signature\n(imagekit.config.js)" --> IK
```

### Video Upload Flow

```mermaid
sequenceDiagram
    participant U as React Client (Upload.jsx)
    participant S as Express Backend (:4000)
    participant I as ImageKit

    U->>S: GET /api/v1/upload/uploadauth
    S->>I: Generate signature, token, expire
    S-->>U: { signature, expire, token, publicKey }
    U->>I: Direct upload(file, signature, token, expire)
    I-->>U: Upload progress & media URL
```

---

## How Databases & Services Connect

### 1. PostgreSQL (`Backend/config/Postgresh.config.js`)
- Uses `pg`'s `Pool` initialized with `process.env.DBURI`.
- `connect()` is invoked on server startup in `Backend/server.js` to establish and verify the pool connection (`await pool.connect()`).
- The `pool` instance is exported as default for executing queries across controllers.

### 2. Redis (`Backend/config/Redis.config.js` & `Backend/docker-compose.yml`)
- Runs via Docker Compose using `redis:8-alpine` (`container_name: redis-server`), exposing port `6379:6379` with persistent volume `redis-data:/data`.
- `createClient({ url: 'redis://localhost:6379' })` creates the Redis client and attaches an `error` event listener.
- `await ConnnectRedish()` is called on server startup in `Backend/server.js` to connect before Express starts listening.

### 3. ImageKit (`Backend/config/imagekit.config.js`)
- Initialized using `PUBLICKKEY`, `PRIVATEKEY`, and `URLENDPOINT` from `Backend/.env`.
- Generates short-lived upload authentication parameters via `/api/v1/upload/uploadauth` so the client can upload large video files directly to ImageKit without proxying the binary stream through Express.

---

## Database Schema

### Entity-Relationship Diagram

```mermaid
erDiagram
    users {
        uuid id PK
        varchar username
        varchar email
        text password
        text profile
        text banner
        timestamp create_at
        timestamp update_at
    }

    channel {
        uuid id PK
        uuid user_id FK
        varchar channel_name
        text channel_profile
        text banner
        text description
        timestamp create_at
        timestamp update_at
        int8 csubscriber_count
    }

    subsribedchanle {
        uuid id PK
        uuid userid FK
        uuid channelid FK
    }

    videos {
        uuid id PK
        uuid channel_id FK
        text title
        text description
        text thumbnail
        int4 shares
        timestamptz created_at
        text video_url
        int4 duration
        int8 views_count
        varchar_array visibility
    }

    video_likes {
        uuid video_id PK, FK
        uuid user_id PK, FK
        timestamptz created_at
    }

    video_watches {
        uuid video_id PK, FK
        uuid user_id PK, FK
        timestamptz created_at
    }

    comments {
        uuid id PK
        uuid video_id FK
        uuid parent_id FK
        uuid user_id FK
        text body
        timestamptz created_at
    }

    video_hist {
        uuid id PK
        uuid video_id FK
        uuid user_id FK
    }

    users ||--o{ channel : "owns"
    users ||--o{ subsribedchanle : "subscribes"
    channel ||--o{ subsribedchanle : "has subscribers"
    channel ||--o{ videos : "publishes"
    videos ||--o{ video_likes : "receives"
    users ||--o{ video_likes : "likes"
    videos ||--o{ video_watches : "tracked in"
    users ||--o{ video_watches : "watches"
    videos ||--o{ comments : "has"
    users ||--o{ comments : "writes"
    comments ||--o{ comments : "replies to (parent_id)"
    videos ||--o{ video_hist : "recorded in"
    users ||--o{ video_hist : "history of"
```

### Table Summary

| Table | Purpose | Key Relationships |
|---|---|---|
| `users` | Stores user accounts, credentials, and profile/banner images | Parent of `channel`, `subsribedchanle`, `video_likes`, `video_watches`, `comments`, `video_hist` |
| `channel` | Creator channels with branding, description, and subscriber count (`csubscriber_count`) | `user_id` -> `users.id` |
| `subsribedchanle` | Join table tracking user-to-channel subscriptions | `userid` -> `users.id`, `channelid` -> `channel.id` |
| `videos` | Video metadata, media URL, thumbnail, duration, views, shares, and visibility | `channel_id` -> `channel.id` |
| `video_likes` | Composite-key table tracking user likes on videos | `video_id` -> `videos.id`, `user_id` -> `users.id` |
| `video_watches` | Composite-key table tracking unique/per-user video watches | `video_id` -> `videos.id`, `user_id` -> `users.id` |
| `comments` | Video comments with nested reply support | `video_id` -> `videos.id`, `user_id` -> `users.id`, `parent_id` -> `comments.id` |
| `video_hist` | User watch history entries | `video_id` -> `videos.id`, `user_id` -> `users.id` |

---

## Project Structure

```text
stream-hlc/
├── Backend/
│   ├── config/
│   │   ├── Postgresh.config.js   # PostgreSQL Pool connection
│   │   ├── Redis.config.js       # Redis client connection
│   │   └── imagekit.config.js    # ImageKit SDK instance
│   ├── controller/               # Route controllers (Auth, ImageKit, Video)
│   ├── Middleware/               # JWT verification middleware
│   ├── routes/
│   │   ├── Auth.route.js             # /api/v1/auth/*
│   │   ├── VideoUploadAuth.route.js  # /api/v1/upload/*
│   │   └── VideoStream.route.js      # /api/v1/video/*
│   ├── utils/
│   ├── docker-compose.yml            # Redis 8 container setup
│   ├── package.json
│   └── server.js                     # Express entry point
└── client/
    ├── src/
    │   ├── components/               # Header, Sidebar, VideoCard
    │   ├── data/                     # Mock/sample video data
    │   ├── pages/                    # Home, Upload, Channel, Subscriptions
    │   ├── store/                    # Redux store & slices
    │   ├── App.jsx                   # Router & layout
    │   └── main.jsx
    ├── .env                          # Client env (VITE_BACKEND_URI)
    ├── package.json
    └── vite.config.js
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Health check (`Server is running!`) |
| `POST` | `/api/v1/auth/register` | Register a new user |
| `POST` | `/api/v1/auth/login` | Authenticate user and issue JWT |
| `GET` | `/api/v1/upload/uploadauth` | Get ImageKit upload signature, token, and expire timestamp |
| `POST` | `/api/v1/upload/create` | Save uploaded video metadata to PostgreSQL (`videos` table) |
| `GET` | `/api/v1/video/getvideos` | Fetch videos with cursor-based pagination (`cursorDate`, `cursorId`, `limit`) |

---

## Getting Started

### 1. Start Redis (Docker)
```bash
cd Backend
docker compose up -d
```

### 2. Configure Environment Variables

**`Backend/.env`**:
```env
PORT=4000
DBURI=postgresql://<user>:<password>@<host>:<port>/<database>
JWT_ACCESS_SECRET=<your_access_secret>
JWT_REFRESH_SECRET=<your_refresh_secret>
PUBLICKKEY=<imagekit_public_key>
PRIVATEKEY=<imagekit_private_key>
URLENDPOINT=<imagekit_url_endpoint>
REDIS_URI=redis://localhost:6379
```

**`client/.env`**:
```env
VITE_BACKEND_URI=http://localhost:4000/api/v1
```

### 3. Install & Run Backend
```bash
cd Backend
npm install
npm run dev
```

### 4. Install & Run Frontend
```bash
cd client
npm install
npm run dev
```
The client runs on `http://localhost:5173` and connects to the backend at `http://localhost:4000`.
