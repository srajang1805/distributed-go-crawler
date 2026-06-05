package storage

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"sync"
	"time"

	"distributed-crawler/internal/demo"
)

type CrawlResult struct {
	URL        string `json:"url"`
	Title      string `json:"title"`
	LinksFound int    `json:"links_found"`
	CrawledAt  string `json:"crawled_at"`
}

type ChunkData struct {
	URL            string `json:"url"`
	Title          string `json:"title"`
	CrawlTimestamp string `json:"crawl_timestamp"`
	ChunkID        int    `json:"chunk_id"`
	Heading        string `json:"heading"`
	Content        string `json:"content"`
	WordCount      int    `json:"word_count"`
}

const resultsFile = "data/results.json"

var (
	mu          sync.Mutex
	storageMode string
)

func InitWithRetry(maxRetries int, delay time.Duration) error {
	var lastErr error
	for i := 0; i < maxRetries; i++ {
		if i > 0 {
			fmt.Printf("Retrying storage init (attempt %d/%d)...\n", i+1, maxRetries)
			time.Sleep(delay)
		}
		lastErr = Init()
		if lastErr == nil {
			return nil
		}
		fmt.Printf("Storage init attempt %d failed: %v\n", i+1, lastErr)
	}
	return lastErr
}

func Init() error {
	storageMode = os.Getenv("STORAGE_MODE")

	fmt.Printf("STARTUP STORAGE MODE = %q\n", storageMode)

	switch storageMode {
	case "postgres":
		return initPostgres()
	case "":
		fmt.Println("No STORAGE_MODE set, attempting PostgreSQL auto-detect...")
		if err := initPostgres(); err != nil {
			fmt.Printf("POSTGRES CONNECTION FAILED: %v\n", err)
			fmt.Println("Falling back to JSON storage")
			storageMode = "json"
			return nil
		}
		storageMode = "postgres"
	default:
		storageMode = "json"
	}

	return nil
}

func initPostgres() error {
	fmt.Println("POSTGRES CONFIG:")
	fmt.Printf("  Host=%s\n", getEnv("POSTGRES_HOST", "localhost"))
	fmt.Printf("  Port=%s\n", getEnv("POSTGRES_PORT", "5432"))
	fmt.Printf("  Database=%s\n", getEnv("POSTGRES_DB", "crawler"))
	fmt.Printf("  User=%s\n", getEnv("POSTGRES_USER", "postgres"))

	fmt.Println("MIGRATION RUNNING")
	if err := ConnectDB(); err != nil {
		fmt.Printf("POSTGRES CONNECTION FAILED: %v\n", err)
		return err
	}
	fmt.Println("POSTGRES CONNECTED")
	fmt.Println("MIGRATION SUCCESS")
	return nil
}

func Close() {
	if storageMode == "postgres" {
		CloseDB()
	}
}

func SaveResult(result CrawlResult) error {
	if storageMode == "postgres" {
		return SavePage(result)
	}

	mu.Lock()
	defer mu.Unlock()

	dir := filepath.Dir(resultsFile)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return fmt.Errorf("failed to create data directory: %w", err)
	}

	results, err := loadResults()
	if err != nil {
		return fmt.Errorf("failed to load existing results: %w", err)
	}

	results = append(results, result)

	data, err := json.MarshalIndent(results, "", "  ")
	if err != nil {
		return fmt.Errorf("failed to marshal results: %w", err)
	}

	if err := os.WriteFile(resultsFile, data, 0644); err != nil {
		return fmt.Errorf("failed to write results file: %w", err)
	}

	return nil
}

func SaveChunks(chunks []ChunkData) error {
	if storageMode == "postgres" {
		return saveChunksPG(chunks)
	}
	return saveChunksJSON(chunks)
}

func GetAllChunks() ([]ChunkData, error) {
	if storageMode == "postgres" {
		return getAllChunksPG()
	}
	return loadChunksJSON()
}

const chunksFile = "data/chunks.json"

func saveChunksJSON(chunks []ChunkData) error {
	mu.Lock()
	defer mu.Unlock()

	existing, err := loadChunksJSON()
	if err != nil {
		existing = nil
	}

	existingMap := make(map[string]map[int]ChunkData)
	for _, c := range existing {
		if existingMap[c.URL] == nil {
			existingMap[c.URL] = make(map[int]ChunkData)
		}
		existingMap[c.URL][c.ChunkID] = c
	}
	for _, c := range chunks {
		if existingMap[c.URL] == nil {
			existingMap[c.URL] = make(map[int]ChunkData)
		}
		existingMap[c.URL][c.ChunkID] = c
	}

	var merged []ChunkData
	for _, cm := range existingMap {
		for _, c := range cm {
			merged = append(merged, c)
		}
	}

	dir := filepath.Dir(chunksFile)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return fmt.Errorf("failed to create chunks dir: %w", err)
	}

	data, err := json.MarshalIndent(merged, "", "  ")
	if err != nil {
		return fmt.Errorf("failed to marshal chunks: %w", err)
	}

	return os.WriteFile(chunksFile, data, 0644)
}

func loadChunksJSON() ([]ChunkData, error) {
	if _, err := os.Stat(chunksFile); os.IsNotExist(err) {
		return []ChunkData{}, nil
	}
	data, err := os.ReadFile(chunksFile)
	if err != nil {
		return nil, fmt.Errorf("failed to read chunks file: %w", err)
	}
	var chunks []ChunkData
	if err := json.Unmarshal(data, &chunks); err != nil {
		return nil, fmt.Errorf("failed to unmarshal chunks: %w", err)
	}
	return chunks, nil
}

func saveChunksPG(chunks []ChunkData) error {
	return SaveChunksDB(chunks)
}

func getAllChunksPG() ([]ChunkData, error) {
	return GetAllChunksDB()
}

func SaveDocument(docURL, title, crawlTimestamp, content, metadataJSON, structuredJSON string, wordCount, chunkCount int) error {
	if storageMode == "postgres" {
		return SaveDocumentDB(docURL, title, crawlTimestamp, content, metadataJSON, structuredJSON, wordCount, chunkCount)
	}
	return nil
}

func GetDocumentSummaries(limit, offset int) ([]DocSummary, error) {
	if storageMode == "postgres" {
		return GetDocSummariesDB(limit, offset)
	}
	return nil, nil
}

func GetDocumentDetail(docURL string) (*DocDetail, error) {
	if storageMode == "postgres" {
		return GetDocDetailDB(docURL)
	}
	return nil, nil
}

func GetDocumentCount() int {
	if storageMode == "postgres" {
		return GetDocCountDB()
	}
	return 0
}

func LoadDemo() error {
	if storageMode == "postgres" {
		return demo.LoadDemoData(GetPool())
	}
	return fmt.Errorf("demo data requires postgres storage mode")
}

func ResetDemo() error {
	if storageMode == "postgres" {
		return demo.ResetDemoData(GetPool())
	}
	return fmt.Errorf("demo data requires postgres storage mode")
}

func GetPreviewStats() (pages, chunks, words, docsWithStructured int) {
	if storageMode == "postgres" {
		return GetPreviewStatsDB()
	}
	return 0, 0, 0, 0
}

func LoadResults() ([]CrawlResult, error) {
	mu.Lock()
	defer mu.Unlock()
	return loadResults()
}

func loadResults() ([]CrawlResult, error) {
	if _, err := os.Stat(resultsFile); os.IsNotExist(err) {
		return []CrawlResult{}, nil
	}

	data, err := os.ReadFile(resultsFile)
	if err != nil {
		return nil, fmt.Errorf("failed to read results file: %w", err)
	}

	var results []CrawlResult
	if err := json.Unmarshal(data, &results); err != nil {
		return nil, fmt.Errorf("failed to unmarshal results: %w", err)
	}

	return results, nil
}
