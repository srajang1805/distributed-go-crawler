# Web Intelligence Platform

A distributed web intelligence platform that crawls websites, maps page relationships, extracts structured metadata, and generates LLM-ready datasets for search, retrieval, and AI applications.

Built with Go, Next.js, and PostgreSQL, the platform combines large-scale web discovery, knowledge graph visualization, metadata extraction, and dataset generation into a single interactive interface.

---

## Key Capabilities

### Distributed Crawl Engine

A concurrent, multi-worker crawler built in Go with:

* Robots.txt compliance
* Crawl depth control
* Duplicate URL detection
* Rate limiting
* Polite scheduling
* Retry and failure handling

Designed to efficiently discover and process interconnected content across websites.

### Knowledge Graph Visualization

Interactive graph exploration powered by React Flow and Dagre.

Features:

* Hierarchical page relationship mapping
* Searchable graph nodes
* Zoom, pan, and MiniMap navigation
* Page-level metadata inspection
* Link topology analysis

Allows users to understand site structure visually rather than through raw URLs.

### Structured Metadata Extraction

Automatically discovers and extracts:

* JSON-LD
* OpenGraph tags
* Twitter Cards
* Canonical URLs
* Language metadata
* HTML meta tags
* Next.js hydration data
* Embedded structured content

All extracted metadata is stored alongside crawled pages for later analysis.

### LLM Dataset Generation

Transforms crawled HTML into AI-ready datasets:

* HTML → Markdown conversion
* Content cleaning and normalization
* Semantic chunk generation
* Metadata preservation
* JSON export
* JSONL export

The resulting datasets can be used directly for:

* Retrieval-Augmented Generation (RAG)
* Fine-tuning experiments
* Knowledge base construction
* Semantic search systems

### Export Preview & Data Inspection

Explore processed content before exporting.

Inspect:

* Extracted text
* Metadata
* Structured data
* Generated chunks
* Raw JSON payloads
* Export-ready JSONL records

---

## Architecture

```text
┌─────────────────┐
│   Next.js UI    │
│    (Vercel)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│      Go API     │
│    (Render)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   PostgreSQL    │
│     (Neon)      │
└─────────────────┘
```

### Technology Stack

#### Frontend

* Next.js 16
* React
* Tailwind CSS
* React Flow
* Framer Motion
* TanStack Query

#### Backend

* Go
* Chi Router
* pgx
* Concurrent Worker Pools

#### Database

* PostgreSQL
* Automatic Schema Migration

#### Observability

* Prometheus
* Grafana

---

## Highlights

* Interactive website graph visualization
* Structured metadata harvesting
* JSON-LD and OpenGraph extraction
* LLM-ready dataset generation
* JSONL export pipeline
* PostgreSQL-backed persistence
* Demo dataset support
* Production deployment on Vercel, Render, and Neon
* Docker-based local development environment

---

## Demo Dataset

The application includes a prebuilt dataset derived from real documentation pages.

This allows anyone evaluating the project to immediately:

1. Explore the graph
2. Browse extracted pages
3. Inspect metadata
4. Preview generated chunks
5. Export JSONL datasets

without waiting for a crawl to complete.

---

## Potential Applications

* Retrieval-Augmented Generation (RAG)
* Internal documentation indexing
* Knowledge graph construction
* Website intelligence tooling
* Search infrastructure
* Content discovery systems
* Dataset generation pipelines
* AI agent memory preparation

---

## Deployment

| Component | Platform        |
| --------- | --------------- |
| Frontend  | Vercel          |
| Backend   | Render          |
| Database  | Neon PostgreSQL |

The entire platform can be deployed using free-tier cloud services.

---

## License

MIT
