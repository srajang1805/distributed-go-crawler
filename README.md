# Web Crawler & Intelligence Platform

A distributed web crawler with interactive graph visualization, structured data extraction, and LLM dataset export. Built with Go, Next.js, and PostgreSQL.

---

## Features

### Crawl Engine
Multi-worker concurrent web crawler with robots.txt compliance, rate limiting, and polite crawl scheduling. Tracks visited URLs, manages crawl depth, and handles duplicate detection.

### Interactive Graph
Hierarchical visualization of crawled page relationships using React Flow and Dagre layout. Nodes display title, link count, and depth. Search, pan, zoom, and MiniMap for navigation.

### Structured Data Extraction
Extracts JSON-LD, OpenGraph tags, Twitter Cards, HTML meta tags, and Next.js page props from crawled pages. All structured data is stored and queryable alongside crawled content.

### Metadata Extraction
Description, canonical URL, language detection — extracted from each page and stored as structured metadata.

### LLM Dataset Export
Processes crawled HTML into clean markdown, splits into semantic chunks (750-word target), and exports as JSONL — ready for fine-tuning or RAG pipelines.

### Export Preview
Browse processed documents with a side-by-side panel showing metadata, extracted content, structured data, chunks, and full JSON/JSONL download.

---

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌────────────┐
│  Next.js UI  │ ──→ │  Go API      │ ──→ │ PostgreSQL │
│  (Vercel)    │     │  (Render)    │     │  (Neon)    │
└─────────────┘     └──────────────┘     └────────────┘
```

- **Frontend:** Next.js 16, Tailwind CSS, React Flow, Framer Motion
- **Backend:** Go 1.22+, Chi router, pgx (PostgreSQL driver)
- **Database:** PostgreSQL with auto-migration on startup
- **Optional:** Prometheus + Grafana for local observability

> No external AI APIs, vector databases, or message brokers. Fully offline processing.

---

## Quick Start

### Prerequisites
- Go 1.22+, Node.js 20+, PostgreSQL (or use Neon)

### 1. Database
```bash
createdb crawler
```

### 2. Backend
```bash
export DATABASE_URL="postgres://postgres:password@localhost:5432/crawler"
export STORAGE_MODE=postgres
go run .
```
Server starts on `:8080`. Tables auto-create on first run.

### 3. Frontend
```bash
cd crawler-ui
npm install
export NEXT_PUBLIC_API_URL=http://localhost:8080
npm run dev
```
Opens at `http://localhost:3000`.

### 4. Demo Data
Click **Load Demo Dataset** on the dashboard to seed 10 realistic documents with metadata, structured data, and chunks — no crawl needed.

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check → `{"status":"healthy"}` |
| GET | `/stats` | Crawl statistics |
| GET | `/pages` | Crawled pages (paginated) |
| POST | `/crawl` | Start a new crawl |
| GET | `/jobs` | List crawl jobs |
| GET | `/crawl/{jobID}` | Job status |
| GET | `/api/export/jsonl` | Download JSONL dataset |
| GET | `/api/export/preview` | List processed documents |
| GET | `/api/export/preview/detail?url=` | Document detail |
| GET | `/api/demo/seed` | Seed demo dataset |
| GET | `/metrics` | Prometheus metrics |

---

## Project Structure

```
├── main.go                    # Entry point
├── internal/
│   ├── api/                   # HTTP handlers + router
│   ├── crawler/               # Core crawl engine
│   ├── fetcher/               # HTTP fetching + timeout
│   ├── jobs/                  # Job manager
│   ├── metrics/               # Prometheus metrics
│   ├── parser/                # HTML link extraction
│   ├── processing/            # HTML→markdown, chunking, metadata extraction
│   ├── ratelimit/             # Rate limiter
│   ├── robots/                # robots.txt checker
│   └── storage/               # PostgreSQL / JSON storage
├── crawler-ui/                # Next.js frontend
│   └── src/
│       ├── app/               # Pages (dashboard, graph, live, jobs, etc.)
│       ├── components/        # UI components (shadcn/ui)
│       ├── hooks/             # React Query hooks
│       └── types/             # TypeScript interfaces
├── docker-compose.yml         # Local dev with Prometheus + Grafana
├── DEPLOYMENT.md              # Production deployment guide
└── .env.example               # Environment variable reference
```

---

## Deployment

The application deploys for **$0/month** on free tiers:

| Service | Role |
|---------|------|
| [Vercel](https://vercel.com) | Frontend (Next.js) |
| [Render](https://render.com) | Backend (Go) |
| [Neon](https://neon.tech) | PostgreSQL |

See [DEPLOYMENT.md](DEPLOYMENT.md) for step-by-step instructions.

---

## Demo

[Live Demo](https://your-app.vercel.app) — *replace with your deployed URL*

Features to explore:
1. **Dashboard** — crawl statistics, system health, recent jobs
2. **Graph** — interactive page relationship visualization
3. **Pages** — searchable crawled page table
4. **Live** — real-time crawl activity feed
5. **Export Preview** — inspect documents, metadata, structured data, chunks
6. **JSONL Export** — download clean training data

---

## License

MIT
