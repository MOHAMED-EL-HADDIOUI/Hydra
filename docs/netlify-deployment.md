# Deploying Hydra Web Dashboard on Netlify

This guide explains how to deploy the Hydra Web Dashboard (`client/`) on [Netlify](https://www.netlify.com/) and connect it to your Hydra backend server.

---

## Architecture Overview

Hydra consists of two primary web web services:
1. **Frontend Dashboard (`client/`)**: A Vite + React Single Page Application (SPA).
2. **Backend Server (`server/`)**: An Express + SQLite proxy server that handles `/v1/*` LLM routing and `/api/*` management APIs.

> [!NOTE]
> Netlify is an optimal host for the **Hydra Web Dashboard SPA**. Because the backend relies on an active Node.js runtime and SQLite database (`hydra.db`), the backend server should be hosted on a persistent Node.js environment (such as Docker, Render, Fly.io, Railway, or a VPS). Netlify then proxies `/api/*` and `/v1/*` requests directly to your backend.

---

## Quick Setup with `netlify.toml`

Create a `netlify.toml` file in the root directory of your repository with the following build configuration:

```toml
[build]
  base = "."
  publish = "client/dist"
  command = "npm run build -w client"

[build.environment]
  NODE_VERSION = "22.18.0"

# Redirect SPA routing for React Router
[[redirects]]
  from = "/api/*"
  to = "https://your-hydra-backend.onrender.com/api/:splat"
  status = 200
  force = true

[[redirects]]
  from = "/v1/*"
  to = "https://your-hydra-backend.onrender.com/v1/:splat"
  status = 200
  force = true

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

## Step-by-Step Netlify Deployment

### Step 1: Push Repository to GitHub / GitLab / Bitbucket
Ensure your repository is pushed to your Git provider:
```bash
git add .
git commit -m "docs: add Netlify deployment guide and configuration"
git push origin main
```

---

### Step 2: Create a New Site on Netlify

1. Log into your [Netlify Dashboard](https://app.netlify.com/).
2. Click **Add new site** > **Import an existing project**.
3. Select your Git provider (e.g., **GitHub**) and select your `Hydra` repository.

---

### Step 3: Configure Build Settings in Netlify UI

If not using `netlify.toml`, configure the build settings in the Netlify UI as follows:

| Setting | Value |
|---|---|
| **Base directory** | `.` (root) |
| **Build command** | `npm run build -w client` |
| **Publish directory** | `client/dist` |
| **Node.js Version** | `22.x` (Set env `NODE_VERSION=22` in Environment Variables) |

---

### Step 4: Configure Backend Proxy / Environment Variables

To connect your Netlify frontend to your Hydra backend API:

#### Method A: Netlify Redirect Proxy (Recommended)
Add a `_redirects` file to `client/public/_redirects`:

```text
/api/*  https://your-hydra-backend.com/api/:splat  200!
/v1/*   https://your-hydra-backend.com/v1/:splat   200!
/*      /index.html                                200
```
*(Replace `https://your-hydra-backend.com` with your actual Hydra server URL, e.g. from Render or Fly.io)*

#### Method B: Environment Variable
In Netlify UI under **Site configuration** > **Environment variables**, set:
- `VITE_API_BASE_URL` = `https://your-hydra-backend.com`

---

## Deploying the Hydra Backend (Docker / Cloud Host)

To deploy the backend server that feeds Netlify:

### Option 1: Docker / Render / Railway
Deploy using the included Dockerfile:
```bash
docker build -t hydra-server -f Dockerfile .
docker run -d -p 3001:3001 -e ENCRYPTION_KEY="your-32-byte-hex-key" hydra-server
```

### Option 2: Render.com One-Click Deploy
- **Environment**: Web Service (Node.js)
- **Build Command**: `npm install && npm run build:server`
- **Start Command**: `npm run start -w server`
- **Environment Variables**:
  - `ENCRYPTION_KEY`: Generate via `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
  - `PORT`: `3001`

---

## Verification & Testing

1. Open your Netlify URL (`https://your-site-name.netlify.app`).
2. Log into the dashboard or navigate to **`/setup`** if on first run.
3. Verify that `/api/health` returns `{"status":"ok"}`.
4. Your Hydra dashboard is now fully deployed and active on Netlify!
