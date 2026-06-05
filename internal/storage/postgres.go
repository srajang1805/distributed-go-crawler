package storage

import (
	"context"
	"fmt"
	"os"
	"sync/atomic"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

var pool *pgxpool.Pool

var (
	dbWrites int64
	dbErrors int64
)

func ConnectDB() error {
	connStr := os.Getenv("DATABASE_URL")
	if connStr == "" {
		host := getEnv("POSTGRES_HOST", "localhost")
		port := getEnv("POSTGRES_PORT", "5432")
		user := getEnv("POSTGRES_USER", "postgres")
		password := getEnv("POSTGRES_PASSWORD", "")
		dbname := getEnv("POSTGRES_DB", "crawler")
		connStr = fmt.Sprintf("postgres://%s:%s@%s:%s/%s", user, password, host, port, dbname)
		fmt.Printf("Connecting with individual PG vars (host=%s port=%s db=%s user=%s)\n", host, port, dbname, user)
	} else {
		fmt.Println("Connecting with DATABASE_URL")
	}

	var err error
	pool, err = pgxpool.New(context.Background(), connStr)
	if err != nil {
		return fmt.Errorf("failed to create postgres pool: %w", err)
	}

	if err := pool.Ping(context.Background()); err != nil {
		pool.Close()
		return fmt.Errorf("failed to ping postgres: %w", err)
	}

	fmt.Println("Database connected successfully")

	if err := runMigration(); err != nil {
		return fmt.Errorf("failed to run migration: %w", err)
	}

	fmt.Println("Database migrations complete")
	return nil
}

func CloseDB() {
	if pool != nil {
		pool.Close()
	}
}

func GetPool() *pgxpool.Pool {
	return pool
}

func runMigration() error {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	_, err := pool.Exec(ctx, `
		CREATE TABLE IF NOT EXISTS pages (
			id SERIAL PRIMARY KEY,
			url TEXT UNIQUE NOT NULL,
			title TEXT,
			links_found INT,
			crawled_at TIMESTAMP,
			source_type TEXT DEFAULT 'crawl'
		)
	`)
	if err != nil {
		return err
	}

	_, err = pool.Exec(ctx, `
		CREATE TABLE IF NOT EXISTS processed_chunks (
			id SERIAL PRIMARY KEY,
			url TEXT NOT NULL,
			title TEXT,
			crawl_timestamp TIMESTAMP,
			chunk_id INT NOT NULL,
			heading TEXT,
			content TEXT NOT NULL,
			word_count INT DEFAULT 0,
			source_type TEXT DEFAULT 'crawl',
			UNIQUE(url, chunk_id)
		)
	`)
	if err != nil {
		return err
	}

	_, err = pool.Exec(ctx, `
		CREATE TABLE IF NOT EXISTS processed_documents (
			url TEXT PRIMARY KEY,
			title TEXT,
			crawl_timestamp TIMESTAMP,
			word_count INT DEFAULT 0,
			chunk_count INT DEFAULT 0,
			content TEXT,
			metadata_json JSONB DEFAULT '{}',
			structured_json JSONB DEFAULT '{}',
			last_updated TIMESTAMP DEFAULT NOW(),
			source_type TEXT DEFAULT 'crawl'
		)
	`)
	if err != nil {
		return err
	}

	for _, table := range []string{"pages", "processed_chunks", "processed_documents"} {
		_, err := pool.Exec(ctx, fmt.Sprintf("ALTER TABLE %s ADD COLUMN IF NOT EXISTS source_type TEXT DEFAULT 'crawl'", table))
		if err != nil {
			return err
		}
	}

	return nil
}

func SavePage(result CrawlResult) error {
	crawledAt, err := time.Parse(time.RFC3339, result.CrawledAt)
	if err != nil {
		crawledAt = time.Now()
	}

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	_, err = pool.Exec(ctx,
		`INSERT INTO pages (url, title, links_found, crawled_at)
		 VALUES ($1, $2, $3, $4)
		 ON CONFLICT (url) DO UPDATE SET
			title = EXCLUDED.title,
			links_found = EXCLUDED.links_found,
			crawled_at = EXCLUDED.crawled_at`,
		result.URL, result.Title, result.LinksFound, crawledAt)

	if err != nil {
		atomic.AddInt64(&dbErrors, 1)
		return err
	}
	atomic.AddInt64(&dbWrites, 1)
	return nil
}

func GetPages(limit, offset int) ([]CrawlResult, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	rows, err := pool.Query(ctx,
		`SELECT url, title, links_found, crawled_at
		 FROM pages
		 ORDER BY crawled_at DESC
		 LIMIT $1 OFFSET $2`, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("query pages: %w", err)
	}
	defer rows.Close()

	var results []CrawlResult
	for rows.Next() {
		var r CrawlResult
		var crawledAt time.Time
		if err := rows.Scan(&r.URL, &r.Title, &r.LinksFound, &crawledAt); err != nil {
			return nil, fmt.Errorf("scan page: %w", err)
		}
		r.CrawledAt = crawledAt.Format(time.RFC3339)
		results = append(results, r)
	}

	return results, nil
}

func GetDBWrites() int64 {
	return atomic.LoadInt64(&dbWrites)
}

func GetDBErrors() int64 {
	return atomic.LoadInt64(&dbErrors)
}

func SaveChunksDB(chunks []ChunkData) error {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	tx, err := pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback(ctx)

	for _, c := range chunks {
		var ts time.Time
		if c.CrawlTimestamp != "" {
			ts, _ = time.Parse(time.RFC3339, c.CrawlTimestamp)
		}
		if ts.IsZero() {
			ts = time.Now()
		}

		_, err := tx.Exec(ctx,
			`INSERT INTO processed_chunks (url, title, crawl_timestamp, chunk_id, heading, content, word_count)
			 VALUES ($1, $2, $3, $4, $5, $6, $7)
			 ON CONFLICT (url, chunk_id) DO UPDATE SET
				title = EXCLUDED.title,
				heading = EXCLUDED.heading,
				content = EXCLUDED.content,
				word_count = EXCLUDED.word_count`,
			c.URL, c.Title, ts, c.ChunkID, c.Heading, c.Content, c.WordCount)
		if err != nil {
			atomic.AddInt64(&dbErrors, 1)
			return fmt.Errorf("insert chunk %s/%d: %w", c.URL, c.ChunkID, err)
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("commit chunks: %w", err)
	}
	atomic.AddInt64(&dbWrites, int64(len(chunks)))
	return nil
}

func GetAllChunksDB() ([]ChunkData, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	rows, err := pool.Query(ctx,
		`SELECT url, title, crawl_timestamp, chunk_id, heading, content, word_count
		 FROM processed_chunks
		 ORDER BY url, chunk_id`)
	if err != nil {
		return nil, fmt.Errorf("query chunks: %w", err)
	}
	defer rows.Close()

	var chunks []ChunkData
	for rows.Next() {
		var c ChunkData
		var ts time.Time
		if err := rows.Scan(&c.URL, &c.Title, &ts, &c.ChunkID, &c.Heading, &c.Content, &c.WordCount); err != nil {
			return nil, fmt.Errorf("scan chunk: %w", err)
		}
		c.CrawlTimestamp = ts.Format(time.RFC3339)
		chunks = append(chunks, c)
	}

	return chunks, nil
}

func GetChunkStatsDB() (chunks int, words int64) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	row := pool.QueryRow(ctx,
		`SELECT COUNT(*), COALESCE(SUM(word_count), 0) FROM processed_chunks`)
	row.Scan(&chunks, &words)
	return
}

type DocSummary struct {
	URL           string `json:"url"`
	Title         string `json:"title"`
	WordCount     int    `json:"word_count"`
	ChunkCount    int    `json:"chunk_count"`
	LastProcessed string `json:"last_processed"`
	HasStructured bool   `json:"has_structured"`
}

type DocDetail struct {
	URL            string          `json:"url"`
	Title          string          `json:"title"`
	CrawlTimestamp string          `json:"crawl_timestamp"`
	WordCount      int             `json:"word_count"`
	ChunkCount     int             `json:"chunk_count"`
	Content        string          `json:"content"`
	MetadataJSON   string          `json:"metadata_json"`
	StructuredJSON string          `json:"structured_json"`
	Chunks         []ChunkData     `json:"chunks"`
}

func SaveDocumentDB(url, title, crawlTimestamp, content, metadataJSON, structuredJSON string, wordCount, chunkCount int) error {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	var ts time.Time
	if crawlTimestamp != "" {
		ts, _ = time.Parse(time.RFC3339, crawlTimestamp)
	}

	_, err := pool.Exec(ctx,
		`INSERT INTO processed_documents (url, title, crawl_timestamp, word_count, chunk_count, content, metadata_json, structured_json, last_updated)
		 VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, NOW())
		 ON CONFLICT (url) DO UPDATE SET
			title = EXCLUDED.title,
			crawl_timestamp = EXCLUDED.crawl_timestamp,
			word_count = EXCLUDED.word_count,
			chunk_count = EXCLUDED.chunk_count,
			content = EXCLUDED.content,
			metadata_json = EXCLUDED.metadata_json,
			structured_json = EXCLUDED.structured_json,
			last_updated = NOW()`,
		url, title, ts, wordCount, chunkCount, content, metadataJSON, structuredJSON)

	if err != nil {
		atomic.AddInt64(&dbErrors, 1)
		return fmt.Errorf("save document: %w", err)
	}
	atomic.AddInt64(&dbWrites, 1)
	return nil
}

func GetDocSummariesDB(limit, offset int) ([]DocSummary, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	rows, err := pool.Query(ctx,
		`SELECT url, title, word_count, chunk_count, last_updated,
		        CASE WHEN structured_json != '{}'::jsonb THEN true ELSE false END
		 FROM processed_documents
		 ORDER BY last_updated DESC
		 LIMIT $1 OFFSET $2`, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("query doc summaries: %w", err)
	}
	defer rows.Close()

	var summaries []DocSummary
	for rows.Next() {
		var s DocSummary
		var ts time.Time
		if err := rows.Scan(&s.URL, &s.Title, &s.WordCount, &s.ChunkCount, &ts, &s.HasStructured); err != nil {
			return nil, fmt.Errorf("scan doc summary: %w", err)
		}
		s.LastProcessed = ts.Format(time.RFC3339)
		summaries = append(summaries, s)
	}
	return summaries, nil
}

func GetDocDetailDB(url string) (*DocDetail, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	var d DocDetail
	var ts time.Time
	var metaJSON, structJSON []byte
	err := pool.QueryRow(ctx,
		`SELECT url, title, crawl_timestamp, word_count, chunk_count, content, metadata_json, structured_json
		 FROM processed_documents WHERE url = $1`, url).
		Scan(&d.URL, &d.Title, &ts, &d.WordCount, &d.ChunkCount, &d.Content, &metaJSON, &structJSON)
	if err != nil {
		return nil, fmt.Errorf("query doc detail: %w", err)
	}
	d.CrawlTimestamp = ts.Format(time.RFC3339)
	d.MetadataJSON = string(metaJSON)
	d.StructuredJSON = string(structJSON)

	chunkRows, err := pool.Query(ctx,
		`SELECT url, title, crawl_timestamp, chunk_id, heading, content, word_count
		 FROM processed_chunks WHERE url = $1 ORDER BY chunk_id`, url)
	if err != nil {
		return nil, fmt.Errorf("query chunks for doc: %w", err)
	}
	defer chunkRows.Close()

	for chunkRows.Next() {
		var c ChunkData
		var cts time.Time
		if err := chunkRows.Scan(&c.URL, &c.Title, &cts, &c.ChunkID, &c.Heading, &c.Content, &c.WordCount); err != nil {
			return nil, fmt.Errorf("scan doc chunk: %w", err)
		}
		c.CrawlTimestamp = cts.Format(time.RFC3339)
		d.Chunks = append(d.Chunks, c)
	}

	return &d, nil
}

func GetDocCountDB() int {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	var count int
	if err := pool.QueryRow(ctx, `SELECT COUNT(*) FROM processed_documents`).Scan(&count); err != nil {
		return 0
	}
	return count
}

func GetPreviewStatsDB() (pages, chunks, words, docsWithStructured int) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	pool.QueryRow(ctx, `SELECT COUNT(*) FROM processed_documents`).Scan(&pages)
	pool.QueryRow(ctx, `SELECT COALESCE(SUM(chunk_count), 0) FROM processed_documents`).Scan(&chunks)
	pool.QueryRow(ctx, `SELECT COALESCE(SUM(word_count), 0) FROM processed_documents`).Scan(&words)
	pool.QueryRow(ctx, `SELECT COUNT(*) FROM processed_documents WHERE structured_json != '{}'::jsonb`).Scan(&docsWithStructured)
	return
}

func getEnv(key, fallback string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return fallback
}
