# Ardor Coffee — Full Stack Coffee Shop

Full-stack coffee shop web application with a separate `frontend/` and `backend/` architecture powered by Node.js, Express, and MongoDB.

## Project Structure

```
├── frontend/
│   ├── index.html       # Main coffee shop landing, menu, cart & account modal
│   ├── login.html       # Dedicated Login page
│   ├── signup.html      # Dedicated Sign Up page
│   ├── style.css        # Responsive light & dark mode styles
│   ├── config.js        # Runtime frontend API URL config (auto-updated on Vercel build)
│   ├── build-config.js  # Injects Vercel API_BASE_URL env var into config.js at build time
│   ├── api.js           # Shared API client & JWT session helper
│   ├── auth.js          # Login & Signup page logic
│   ├── script.js        # Menu, cart, bill printing, contact & account logic
│   └── vercel.json      # Vercel configuration when Root Directory is set to frontend
├── backend/
│   ├── config/db.js     # MongoDB connection & initial menu/admin seeding
│   ├── middleware/auth.js # JWT auth & admin guards
│   ├── models/          # Mongoose schemas (User, MenuItem, Order, ContactMessage)
│   ├── routes/          # Express API routes (auth, menu, orders, contact)
│   ├── .env             # Local environment variables (gitignored)
│   ├── .env.example     # Sample environment variables
│   ├── package.json
│   └── server.js        # Express API server (+ optional static frontend hosting)
├── render.yaml          # Render Blueprint config for backend deployment
├── vercel.json          # Root Vercel config (outputs frontend/)
└── .gitignore
```

## Local Setup & Run

1. **Start MongoDB** (ensure `mongod` is running locally on `mongodb://127.0.0.1:27017`).
2. **Install backend dependencies**:
   ```bash
   cd backend
   npm install
   ```
3. **Configure environment** (`backend/.env`):
   Copy `backend/.env.example` to `backend/.env` if needed.
4. **Start the server**:
   ```bash
   npm start
   ```
5. **Open in browser**:
   - Main app: `http://localhost:5000`
   - Login page: `http://localhost:5000/login.html`
   - Sign Up page: `http://localhost:5000/signup.html`

---

## Deploying to Render (Backend) + Vercel (Frontend)

### Step 1: Prepare MongoDB Atlas
Because Render does not include a local MongoDB instance, create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas), allow network access (`0.0.0.0/0` for Render dynamic IPs), and copy your connection string (`MONGO_URI`).

### Step 2: Deploy Backend to Render
You can either use the included `render.yaml` Blueprint or create a **Web Service** manually on Render:
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:**
  - `NODE_ENV` = `production`
  - `MONGO_URI` = `<your-mongodb-atlas-connection-string>`
  - `JWT_SECRET` = `<any-strong-random-secret>`
  - `SERVE_FRONTEND` = `false`
  - `CORS_ORIGIN` = `<your-vercel-url>` (add/update this after Step 3, e.g. `https://ardor-coffee.vercel.app`)

Once deployed, copy your Render backend URL (e.g., `https://ardor-coffee-backend.onrender.com`).

### Step 3: Deploy Frontend to Vercel
Import the repository in Vercel:
- **Root Directory:** `frontend` (recommended — root `vercel.json` also handles `./` if left at default)
- **Framework Preset:** `Other`
- **Environment Variables:**
  - `API_BASE_URL` = `https://ardor-coffee-backend.onrender.com` *(your Render URL from Step 2, without trailing slash)*

*(Alternative: instead of the Vercel env var, you can set `API_BASE_URL` directly in `frontend/config.js`.)*

### Step 4: Update `CORS_ORIGIN` on Render
After Vercel gives you your live frontend URL (e.g. `https://your-project.vercel.app`), set `CORS_ORIGIN` on Render to that URL (or comma-separated URLs if you have multiple domains) and redeploy/save.

---

## Default Admin Account (Seeded Automatically)
- **Username / Email:** `ram@gmail.com`
- **Password:** `ram123`
