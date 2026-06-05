# Deployment Guide

## Architecture

```
Vercel (Frontend, Next.js)    →    Render (Backend, Go)    →    Neon (PostgreSQL)
```

All three services offer free tiers suitable for portfolio demonstration.

---

## 1. Neon PostgreSQL Setup

1. Go to [neon.tech](https://neon.tech) and sign up
2. Create a new project (any region)
3. From the dashboard, copy the **Connection string** (it looks like `postgres://user:password@ep-xxxx.us-east-2.aws.neon.tech/crawler?sslmode=require`)
4. Save this as `DATABASE_URL`

> The application auto-runs migrations on startup — no manual schema setup needed.

---

## 2. Render Backend Setup

1. Go to [render.com](https://render.com) and sign up
2. Click **New +** → **Web Service**
3. Connect your GitHub repository
4. Configure:

| Setting | Value |
|---------|-------|
| Name | `crawler-api` |
| Runtime | **Go** |
| Build Command | `go build -o crawler .` |
| Start Command | `./crawler` |
| Plan | **Free** |

5. Add environment variables:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Your Neon connection string |
| `STORAGE_MODE` | `postgres` |
| `NODE_ENV` | `production` |

6. Click **Create Web Service**

> Health check: Render will ping `GET /health` — the endpoint returns `{"status": "healthy"}` on success.

---

## 3. Vercel Frontend Setup

1. Go to [vercel.com](https://vercel.com) and sign up
2. Click **Add New** → **Project**
3. Import your GitHub repository
4. Set **Root Directory** to `crawler-ui`
5. Configure:

| Setting | Value |
|---------|-------|
| Framework Preset | **Next.js** |
| Build Command | `npm run build` (default) |
| Output Directory | `.next` (default) |

6. Add environment variable:

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_API_URL` | Your Render URL (e.g. `https://crawler-api.onrender.com`) |

7. Click **Deploy**

> Do **not** include a trailing slash on `NEXT_PUBLIC_API_URL`.

---

## 4. Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes* | — | Full PostgreSQL connection string (Neon). Takes precedence over individual PG vars. |
| `POSTGRES_HOST` | No | `localhost` | Database host (used only if `DATABASE_URL` is empty) |
| `POSTGRES_PORT` | No | `5432` | Database port |
| `POSTGRES_USER` | No | `postgres` | Database user |
| `POSTGRES_PASSWORD` | No | `""` | Database password |
| `POSTGRES_DB` | No | `crawler` | Database name |
| `STORAGE_MODE` | No | auto-detect | `postgres` or `json` |
| `PORT` | No | `8080` | Backend HTTP port (Render sets this automatically) |
| `NEXT_PUBLIC_API_URL` | **Yes** | — | Backend API URL for the frontend |
| `NODE_ENV` | No | — | `development` or `production` |

> \* For production, use `DATABASE_URL`. Individual `POSTGRES_*` vars are for local development.

---

## 5. Local Development

### Prerequisites
- Go 1.22+
- Node.js 20+
- PostgreSQL (optional, JSON fallback available)

### Backend
```bash
# Start with PostgreSQL (recommended)
export STORAGE_MODE=postgres
export DATABASE_URL=postgres://postgres:password@localhost:5432/crawler
go run .

# Or use JSON file storage (no database needed)
export STORAGE_MODE=json
go run .
```

### Frontend
```bash
cd crawler-ui
npm install
export NEXT_PUBLIC_API_URL=http://localhost:8080
npm run dev
```

### Docker (optional, for local full stack)
```bash
docker compose up --build
```
This starts: postgres, crawler, prometheus, grafana, and the UI. Prometheus and Grafana are optional observability tools — the application runs fine without them.

---

## 6. Demo Mode

When the database is empty, the dashboard shows a **Load Demo Dataset** button. Clicking it seeds 10 realistic documents with:

- Metadata (description, canonical URL, language)
- Structured data (JSON-LD, OpenGraph, Twitter Cards, meta tags)
- Hierarchical chunks
- Completed jobs

This lets recruiters immediately explore all features without running a crawl.

---

## 7. Troubleshooting

| Problem | Likely Cause | Solution |
|---------|-------------|----------|
| Backend won't start | Database unreachable | Check `DATABASE_URL` is correct and Neon IP allowlist includes `0.0.0.0/0` |
| Frontend shows blank page | `NEXT_PUBLIC_API_URL` not set | Add the env var in Vercel dashboard and redeploy |
| Health check fails | Server not running | Check Render logs for startup errors |
| CORS errors | Backend not started | Verify frontend `NEXT_PUBLIC_API_URL` matches backend URL |
| "No documents" after seeding | Seed endpoint unreachable | Check network tab for API errors |
| Build fails on Vercel | Missing dependency | Run `npm install` locally and verify build |

---

## 8. Cost

| Service | Plan | Monthly Cost |
|---------|------|-------------|
| Vercel | Hobby | Free |
| Render | Free | Free (spins down after 15 min inactivity) |
| Neon | Free | Free (10 GB storage, 100 compute hours/mo) |
| **Total** | | **$0** |

> **Note:** Render's free tier spins down after 15 minutes of inactivity. The first request after idle may take 30-60 seconds to wake up. This is normal.
