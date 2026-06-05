package demo

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

func LoadDemoData(pool *pgxpool.Pool) error {
	set := Generate()
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	tx, err := pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback(ctx)

	for _, p := range set.Pages {
		_, err := tx.Exec(ctx,
			`INSERT INTO pages (url, title, links_found, crawled_at, source_type)
			 VALUES ($1,$2,$3,$4,'demo')
			 ON CONFLICT (url) DO UPDATE SET
				title=EXCLUDED.title, links_found=EXCLUDED.links_found,
				crawled_at=EXCLUDED.crawled_at, source_type='demo'`,
			p.URL, p.Title, p.LinksFound, p.CrawledAt)
		if err != nil {
			return fmt.Errorf("insert page %s: %w", p.URL, err)
		}
	}

	for _, d := range set.Documents {
		_, err := tx.Exec(ctx,
			`INSERT INTO processed_documents (url, title, crawl_timestamp, word_count, chunk_count, content, metadata_json, structured_json, last_updated, source_type)
			 VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,NOW(),'demo')
			 ON CONFLICT (url) DO UPDATE SET
				title=EXCLUDED.title, crawl_timestamp=EXCLUDED.crawl_timestamp,
				word_count=EXCLUDED.word_count, chunk_count=EXCLUDED.chunk_count,
				content=EXCLUDED.content, metadata_json=EXCLUDED.metadata_json,
				structured_json=EXCLUDED.structured_json, last_updated=NOW(),
				source_type='demo'`,
			d.URL, d.Title, d.CrawlTimestamp, d.WordCount, d.ChunkCount,
			d.Content, d.MetadataJSON, d.StructuredJSON)
		if err != nil {
			return fmt.Errorf("insert doc %s: %w", d.URL, err)
		}
	}

	for _, c := range set.Chunks {
		_, err := tx.Exec(ctx,
			`INSERT INTO processed_chunks (url, title, crawl_timestamp, chunk_id, heading, content, word_count, source_type)
			 VALUES ($1,$2,$3,$4,$5,$6,$7,'demo')
			 ON CONFLICT (url, chunk_id) DO UPDATE SET
				title=EXCLUDED.title, heading=EXCLUDED.heading,
				content=EXCLUDED.content, word_count=EXCLUDED.word_count,
				source_type='demo'`,
			c.URL, c.Title, c.CrawlTimestamp, c.ChunkID, c.Heading, c.Content, c.WordCount)
		if err != nil {
			return fmt.Errorf("insert chunk %s/%d: %w", c.URL, c.ChunkID, err)
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("commit demo data: %w", err)
	}

	fmt.Printf("Demo data loaded: %d pages, %d documents, %d chunks\n", len(set.Pages), len(set.Documents), len(set.Chunks))
	return nil
}

func ResetDemoData(pool *pgxpool.Pool) error {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	tx, err := pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback(ctx)

	tables := []string{"processed_chunks", "processed_documents", "pages"}
	for _, table := range tables {
		_, err := tx.Exec(ctx, fmt.Sprintf("DELETE FROM %s WHERE source_type = 'demo'", table))
		if err != nil {
			return fmt.Errorf("delete from %s: %w", table, err)
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("commit reset: %w", err)
	}

	fmt.Println("Demo data reset complete")
	return nil
}

func HasDemoData(pool *pgxpool.Pool) (bool, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	var count int
	err := pool.QueryRow(ctx, `SELECT COUNT(*) FROM pages WHERE source_type = 'demo'`).Scan(&count)
	if err != nil {
		return false, err
	}
	return count > 0, nil
}
