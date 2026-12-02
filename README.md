# Question Bank Management & Automated Paper Generation System (QBMS)

Full-stack MERN application (`MongoDB`, `Express.js`, `React`, `Node.js`) with role-based access control, Bloom's taxonomy tagging, question versioning, automated multi-set paper generation, PDF export, JWT refresh tokens, rate limiting, Docker containerization, and Render/Vercel deployment configs.

## Security Features Implemented
1. **JWT Authentication & Refresh Tokens**
   - Short-lived Access Tokens (`15m`, signed with `JWT_SECRET`) + Refresh Tokens (`7d`, signed with `JWT_REFRESH_SECRET`).
   - Refresh token rotation and SHA-256 hashed server-side storage on the `User` model (`POST /api/auth/refresh`, `POST /api/auth/logout`).
   - Automatic Axios response interceptor in `frontend/src/utils/api.js` that refreshes expired access tokens transparently and retries queued requests.
2. **Rate Limiting (`express-rate-limit`)**
   - General API limiter (`100` requests / 15 min per IP on `/api/*`).
   - Strict Auth limiter (`10` requests / 15 min per IP on `/api/auth/login` and `/api/auth/register`).
   - `trust proxy` enabled for Render and Nginx reverse proxies.
3. **Password Hashing (`bcryptjs`)**
   - Salted `bcrypt` hashing (`genSalt(10)`) in `UserSchema.pre('save')` and constant-time comparison via `user.comparePassword()`.

---

## Local Development

### Backend
```bash
cd backend
cp .env.example .env
npm install
npm run seed   # Optional: seeds sample departments, subjects, users, and questions
npm run dev
```

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## Containerization with Docker

Build and run the full MERN stack (`mongo`, `backend`, `frontend` via Nginx):
```bash
docker compose up --build
```
- **Frontend (Nginx + React SPA):** `http://localhost:3000`
- **Backend API:** `http://localhost:5000`
- **Health Check:** `http://localhost:5000/api/health`

---

## Backend Deployment on Render

Configured via [`render.yaml`](./render.yaml):
1. Push this repository to GitHub.
2. Open [Render Dashboard](https://dashboard.render.com/) -> **New +** -> **Blueprint** (or **Web Service**).
3. Connect the GitHub repository (`aquibraza20/question-bank-mernstack`).
4. If creating manually:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
5. Set Environment Variables in Render:
   - `MONGO_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: Strong random secret
   - `JWT_REFRESH_SECRET`: Strong random secret
   - `JWT_EXPIRE`: `15m`
   - `JWT_REFRESH_EXPIRE`: `7d`
   - `CORS_ORIGIN`: Your Vercel frontend URL (e.g. `https://your-app.vercel.app`)

---

## Frontend Deployment on Vercel

Configured via [`frontend/vercel.json`](./frontend/vercel.json):
1. Open [Vercel Dashboard](https://vercel.com/) -> **Add New Project** -> Import `aquibraza20/question-bank-mernstack`.
2. Set **Root Directory** to `frontend`.
3. Framework Preset: **Vite** (`npm run build`, output directory `dist`).
4. Add Environment Variable:
   - `VITE_API_URL`: `https://<your-render-backend>.onrender.com/api`
5. Deploy — `frontend/vercel.json` handles SPA client-side routing rewrites automatically.
