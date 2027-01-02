# Ember (`stream-hlc`)

A full-stack video streaming and sharing platform built with **React 19 + Vite + Tailwind CSS v4** on the frontend, **Node.js + Express 5 + PostgreSQL + Redis + ImageKit** on the backend, and a **TensorFlow / Keras** multi-branch recommendation model in **`Ai-Service/`**.

---

## Features

- **Authentication & Persistent Login**: Register/login with `bcrypt` password hashing, JWT access tokens (`7m`), and HTTP-only refresh token cookies (`7h`) with automatic sliding renewal.
- **Auto Channel Creation**: Registering a new user automatically creates their channel in PostgreSQL (`channel` table).
- **Direct Video & Thumbnail Upload**: Authenticated clients upload videos and thumbnails directly to ImageKit using signed server auth tokens, verify channel ownership, measure video duration client-side, and save metadata in PostgreSQL.
- **Adaptive Bitrate HLS Streaming**: Backend appends `/ik-master.m3u8?tr=sr-360_480_720_1080` to uploaded ImageKit video URLs for multi-resolution streaming (`360p`, `480p`, `720p`, `1080p`).
- **Channel Page & Nested Tabs**: Protected channel view (`/channel/:id`) with banner, profile avatar, subscriber/video counts, and nested tabs (`videos`, `about`, `community`).
- **Pagination**: Cursor-based pagination for the global video feed (`cursorDate`, `cursorId`, `limit`) and page/limit pagination for channel videos.
- **AI Video Recommendation (`Ai-Service`)**: 3-branch TensorFlow/Keras neural recommender (`Numeric Dense` + `Text LSTM` + `Watch History GRU`) trained chronologically on interaction logs to predict recommendation probability.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite, Tailwind CSS v4, React Router v7, Redux Toolkit, Axios, Lucide Icons, `@imagekit/react` |
| **Backend** | Node.js (ESM), Express 5, `pg` (PostgreSQL), `redis` v6, `cookie-parser`, `jsonwebtoken`, `bcrypt`, `imagekit`, `dotenv` |
| **AI Service** | Python 3.12, TensorFlow / Keras, `scikit-learn`, `pandas`, `NumPy`, `matplotlib`, `seaborn` |
| **Database & Cache** | PostgreSQL (Supabase), Redis 8 (Docker Compose) |
| **Media Storage & HLS CDN** | ImageKit |

---

## System Architecture

```mermaid
flowchart LR
    Client["React Client\n(Vite :5173)"]
    API["Express API Server\n(Node.js :4000)"]
    PG[("PostgreSQL\n(pg Pool via DBURI)")]
    Redis[("Redis 8\n(Docker :6379)")]
    IK["ImageKit CDN\n(Video, Thumbnail & HLS)"]

    Client -- "REST API + Cookies\n(Axios + CORS)" --> API
    Client -- "1. GET /api/v1/upload/uploadauth" --> API
    API -- "2. Signed Upload Token" --> Client
    Client -- "3. Direct Upload\n(@imagekit/react)" --> IK
    Client -- "4. POST /api/v1/upload/create" --> API

    API -- "SQL Queries\n(Postgresh.config.js)" --> PG
    API -- "Redis Client\n(Redis.config.js)" --> Redis
    API -- "Auth Signature\n(imagekit.config.js)" --> IK
    AI["AI Service\n(Ai-Service/Model/VideoModel.ipynb)"] -. "Trains on interaction data\n(TensorFlow / Keras)" .- PG
```

---

## AI Recommendation Service (`Ai-Service/`)

The recommendation model in `Ai-Service/Model/VideoModel.ipynb` predicts the probability that a user will engage positively with a candidate video using a **3-branch Keras Functional model** trained on chronological watch splits (`80%` train / `20%` test, `shuffle=False`):

```mermaid
flowchart LR
    N["Numeric Features (13)\n(log1p counts + StandardScaler)"] --> ND["Dense 64 → 32 → 16"]
    T["Title + Category Text\n(TextVectorization, len 20)"] --> TE["Embedding (8) + L2\n→ LSTM (16)"]
    H["Past Watch Sequence\n(Last 20 video IDs, pre-padded)"] --> HE["Embedding (8) + L2\n→ GRU (16)"]
    ND --> C["Concatenate"]
    TE --> C
    HE --> C
    C --> D["Dense 64 (L2) → Dropout 0.3\n→ Dense 32 → Sigmoid"]
```

- **Target label**: `(watch_fraction >= 0.6) | ((liked == 1) & (watch_fraction >= 0.3))` (`watch_fraction` is excluded from model inputs to prevent target leakage).
- **Preprocessing**: `np.log1p` on skewed count features (`views_count`, `likes_count`, `comments_count`, `shares`, `channel_subscriber_count`) followed by `StandardScaler`, `TextVectorization` adapted strictly on `train_df`, and chronological per-user past watch history mapped from `train_df` `video_id`s.
- **Training & Evaluation** (`EarlyStopping` on `val_loss`, `patience=3`, `batch_size=256`):
  - **Test Loss**: `0.4269`
  - **Test Accuracy**: `0.7993`
  - **Test AUC**: `0.8165`

### Auth & Sliding Token Refresh Flow

```mermaid
sequenceDiagram
    participant C as React Client (App.jsx / api.js)
    participant S as Express Backend (:4000)

    C->>S: POST /api/v1/auth/login (or /register)
    S-->>C: accessToken (7m) + HTTP-only refreshToken cookie (7h)
    loop Every 6 minutes while authenticated
        C->>S: GET /api/v1/token/accesstoken (withCredentials)
        S-->>C: Fresh accessToken (rotates refreshToken cookie if near expiry)
    end
    C->>S: Protected API call (Authorization: Bearer accessToken)
    S-->>C: Response (200) or Unauthorized (401)
```

### Video Upload & HLS Flow

```mermaid
sequenceDiagram
    participant U as React Client (Upload.jsx)
    participant S as Express Backend (:4000)
    participant I as ImageKit
    participant DB as PostgreSQL

    U->>S: GET /api/v1/upload/uploadauth
    S->>I: getAuthenticationParameters()
    S-->>U: { token, expire, signature, publicKey }
    U->>I: Direct upload(video / thumbnail)
    I-->>U: { url }
    U->>S: POST /api/v1/upload/create (metadata + duration + video_url)
    S->>S: Append /ik-master.m3u8?tr=sr-360_480_720_1080
    S->>DB: INSERT INTO videos (...)
    S-->>U: 201 Created (video record)
```

---

## Database & Service Connections

### 1. PostgreSQL (`Backend/config/Postgresh.config.js`)
- Uses `pg`'s `Pool` with `connectionString: process.env.DBURI` and `ssl: { rejectUnauthorized: false }` (for Supabase).
- Loads `.env` at the top via `import "dotenv/config"`.
- Verifies connectivity on startup using `await pool.query("select 1")`.
- Note: On IPv4-only networks, use Supabase's **Session pooler** URI (`*.pooler.supabase.com:5432`) rather than the IPv6-only direct `db.<ref>.supabase.co` hostname.

### 2. Redis (`Backend/config/Redis.config.js` & `Backend/docker-compose.yml`)
- Runs via Docker Compose with `redis:8-alpine` (`container_name: redis-server`), exposing `6379:6379` and persisting data to volume `redis-data:/data`.
- Connects using `process.env.REDIS_URI` (e.g., `redis://localhost:6379`) via `await ConnnectRedish()` before Express starts listening.

### 3. ImageKit (`Backend/config/imagekit.config.js`)
- Configured using `PUBLICKKEY`, `PRIVATEKEY`, and `URLENDPOINT` from `Backend/.env`.
- Issues short-lived signed parameters for direct browser uploads so large video binaries bypass Express.

---

## Database Schema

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
        bool is_active
        timestamptz deleted_at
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
        bigint csubscriber_count
        bool is_verified
        bool is_active
        bigint total_views
        timestamptz deleted_at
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
        integer shares
        timestamptz created_at
        text video_url
        integer duration
        bigint views_count
        text visibility
        bigint likes_count
        bigint comments_count
        varchar status
        timestamptz updated_at
        tsvector search_vector
    }

    video_draft {
        uuid id PK
        uuid channel_id FK
        timestamptz created_at
        text video_url
        text thumbnail
        varchar title
        text description
        varchar status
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

    users ||--o{ channel : "owns"
    users ||--o{ subsribedchanle : "subscribes"
    channel ||--o{ subsribedchanle : "has subscribers"
    channel ||--o{ videos : "publishes"
    channel ||--o{ video_draft : "drafts"
    videos ||--o{ video_likes : "receives"
    users ||--o{ video_likes : "likes"
    videos ||--o{ video_watches : "tracked in"
    users ||--o{ video_watches : "watches"
    videos ||--o{ comments : "has"
    users ||--o{ comments : "writes"
    comments ||--o{ comments : "replies to (parent_id)"
```

---

## Project Structure

```text
stream-hlc/
├── Ai-Service/
│   ├── Model/
│   │   ├── VideoModel.ipynb                           # 3-branch Keras recommendation notebook
│   │   └── video_recommendation_dataset_cleaned.csv   # Interaction dataset (80k rows)
│   ├── video_model_artifacts/                         # Saved model & scaler artifacts
│   └── requirements.txt                               # Python ML dependencies
├── Backend/
│   ├── config/
│   │   ├── Postgresh.config.js          # PostgreSQL Pool connection
│   │   ├── Redis.config.js              # Redis client connection
│   │   └── imagekit.config.js           # ImageKit SDK instance
│   ├── controller/
│   │   ├── Auth.controller.js           # Register & login
│   │   ├── GetMyChanle.controller.js    # Logged-in user channel & videos
│   │   ├── GetNewToken.controller.js    # Access token refresh & rotation
│   │   ├── GetVideoS.controller.js      # Cursor-based video feed
│   │   ├── ImageKIt.Auth.controller.js  # ImageKit upload auth signature
│   │   └── Video.controller.js          # Create video + HLS URL suffix
│   ├── Middleware/
│   │   └── Auth.middleware.js           # JWT Bearer token verification
│   ├── routes/
│   │   ├── Auth.route.js                # /api/v1/auth/*
│   │   ├── Chanle.Routes.js             # /api/v1/channle/*
│   │   ├── Token.route.js               # /api/v1/token/*
│   │   ├── VideoStream.route.js         # /api/v1/video/*
│   │   └── VideoUploadAuth.route.js     # /api/v1/upload/*
│   ├── utils/
│   │   └── token.js                     # JWT access/refresh helpers
│   ├── docker-compose.yml               # Redis 8 container setup
│   ├── package.json
│   └── server.js                        # Express entry point
└── client/
    ├── src/
    │   ├── api/
    │   │   └── api.js                   # Token refresh, channel & video API calls
    │   ├── components/
    │   │   ├── Header.jsx
    │   │   ├── MyChannleVideo.jsx       # Channel videos tab
    │   │   ├── Sidebar.jsx
    │   │   └── VideoCard.jsx
    │   ├── data/
    │   │   └── videos.js                # Sample categories/mock videos
    │   ├── pages/
    │   │   ├── Auth.jsx                 # Sign in / Register
    │   │   ├── Channel.jsx              # Channel page with nested tabs
    │   │   ├── Home.jsx
    │   │   ├── Subscriptions.jsx
    │   │   └── Upload.jsx               # Video & thumbnail upload page
    │   ├── store/
    │   │   ├── sclices/
    │   │   │   ├── chanleSclice.js      # Channel & channel videos state
    │   │   │   └── userSclice.js        # User & access token state
    │   │   └── store.js
    │   ├── App.jsx                      # Routes & token refresh scheduler
    │   ├── ProtectRoute.jsx             # Auth route guard
    │   └── main.jsx
    ├── .env                             # Client env (VITE_BACKEND_URI)
    ├── package.json
    └── vite.config.js
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/` | No | Health check (`Server is running!`) |
| `POST` | `/api/v1/auth/register` | No | Register user, create default channel, issue JWT + cookie |
| `POST` | `/api/v1/auth/login` | No | Login user, issue access token + HTTP-only refresh cookie |
| `GET` | `/api/v1/token/accesstoken` | Cookie | Issue a new access token (rotates refresh cookie if near expiry) |
| `GET` | `/api/v1/channle/mychannle` | Bearer | Get the logged-in user's channel |
| `GET` | `/api/v1/channle/myvideos/:channel_id` | Bearer | Get paginated videos for a channel (`page`, `limit`) |
| `GET` | `/api/v1/upload/uploadauth` | Bearer | Get ImageKit upload signature, token, expire, and publicKey |
| `POST` | `/api/v1/upload/create` | Bearer | Save uploaded video metadata with HLS streaming URL (verifies channel owner) |
| `GET` | `/api/v1/video/getvideos` | No | Get videos with cursor-based pagination (`cursorDate`, `cursorId`, `limit`) |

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
REDIS_URI=redis://localhost:6379
JWT_ACCESS_SECRET=<your_access_secret>
JWT_REFRESH_SECRET=<your_refresh_secret>
PUBLICKKEY=<imagekit_public_key>
PRIVATEKEY=<imagekit_private_key>
URLENDPOINT=<imagekit_url_endpoint>
```

**`client/.env`** *(must be in `client/`, not `client/src/`)*:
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

### 5. Set Up AI Service (`Ai-Service`)
```bash
cd Ai-Service
python -m venv venv
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# macOS / Linux:
# source venv/bin/activate
pip install -r requirements.txt
```
Open `Ai-Service/Model/VideoModel.ipynb` in Jupyter or VS Code and select the `Ai-Service/venv` kernel to run training/evaluation.

- Frontend runs on `http://localhost:5173`
- Backend runs on `http://localhost:4000`
