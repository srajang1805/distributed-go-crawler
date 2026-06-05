package main

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"os"
	"os/signal"
	"sync"
	"sync/atomic"
	"syscall"
	"time"

	"distributed-crawler/internal/api"
	"distributed-crawler/internal/crawler"
	"distributed-crawler/internal/fetcher"
	"distributed-crawler/internal/jobs"
	"distributed-crawler/internal/metrics"
	"distributed-crawler/internal/parser"
	"distributed-crawler/internal/processing"
	"distributed-crawler/internal/ratelimit"
	"distributed-crawler/internal/robots"
	"distributed-crawler/internal/storage"
	"distributed-crawler/internal/utils"
)

const MaxQueueSize = 1000

var (
	sharedRobots  *robots.RobotsChecker
	sharedLimiter *ratelimit.RateLimiter
)

func main() {
	fmt.Println("=== Crawler Starting ===")

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	if err := storage.InitWithRetry(3, 2*time.Second); err != nil {
		fmt.Printf("FATAL: Storage init failed after retries: %v\n", err)
		return
	}
	defer storage.Close()

	sharedRobots = robots.New("DistributedCrawler/1.0")
	sharedLimiter = ratelimit.New(1)

	metrics.Init(
		func() float64 { return float64(crawler.TotalCrawled.Load()) },
		func() float64 { return float64(storage.GetDBWrites()) },
		func() float64 { return float64(storage.GetDBErrors()) },
		func() float64 { return float64(sharedLimiter.GetRequestsMade()) },
		func() float64 { return float64(sharedLimiter.GetRateLimitWaits()) },
		func() float64 { return float64(sharedRobots.GetAllowed()) },
		func() float64 { return float64(sharedRobots.GetBlocked()) },
	)

	jm := jobs.NewManager()

	handlers := api.NewHandlers(jm, sharedRobots, sharedLimiter, runCrawl)

	server := api.New(":"+port, handlers)

	go func() {
		fmt.Printf("Server starting on :%s\n", port)
		if err := server.Start(); err != nil && err != http.ErrServerClosed {
			fmt.Printf("Server error: %v\n", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	fmt.Println("\nShutting down server...")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := server.Shutdown(ctx); err != nil {
		fmt.Printf("Server forced shutdown: %v\n", err)
	}
	fmt.Println("Server stopped")
}

func runCrawl(seedURL string) {
	metrics.ActiveWorkers.Set(5)
	metrics.QueueSize.Set(0)

	c := crawler.New(seedURL)
	c.MarkVisited(c.SeedURL)
	c.MarkSeen(c.SeedURL)
	crawl(c, 10, 5, sharedRobots, sharedLimiter)

	metrics.ActiveWorkers.Set(0)
}

func crawl(c *crawler.Crawler, maxPages int, workerCount int, rc *robots.RobotsChecker, rl *ratelimit.RateLimiter) {
	jobs := make(chan string, MaxQueueSize)
	done := make(chan struct{})
	var wg sync.WaitGroup
	var closeOnce sync.Once

	var pending int32 = 1

	jobs <- c.SeedURL

	for i := 0; i < workerCount; i++ {
		wg.Add(1)
		go func(id int) {
			defer wg.Done()
			for {
				select {
				case url, ok := <-jobs:
					if !ok {
						return
					}
					processURL(c, id, url, jobs, done, &pending, maxPages, rc, rl)
					if atomic.AddInt32(&pending, -1) == 0 {
						closeOnce.Do(func() { close(done) })
					}
				case <-done:
					return
				}
			}
		}(i + 1)
	}

	go func() {
		for {
			time.Sleep(100 * time.Millisecond)

			select {
			case <-done:
				return
			default:
			}

			metrics.QueueSize.Set(float64(len(jobs)))

			if c.CrawledCount() >= maxPages || atomic.LoadInt32(&pending) <= 0 {
				closeOnce.Do(func() { close(done) })
				return
			}
		}
	}()

	wg.Wait()
}

func getDomain(rawURL string) string {
	u, err := url.Parse(rawURL)
	if err != nil {
		return rawURL
	}
	return u.Host
}

func processURL(c *crawler.Crawler, id int, url string, jobs chan<- string, done chan struct{}, pending *int32, maxPages int, rc *robots.RobotsChecker, rl *ratelimit.RateLimiter) {
	if c.CrawledCount() >= maxPages {
		return
	}
	c.AddCrawled(url)
	crawler.TotalCrawled.Add(1)

	fmt.Printf("Worker %d crawling: %s\n", id, url)

	rl.Wait(getDomain(url))

	if !rc.IsAllowed(url) {
		return
	}

	html, err := fetcher.Fetch(url)
	if err != nil {
		fmt.Printf("Worker %d fetch error: %v\n", id, err)
		return
	}

	page, err := parser.Parse(html)
	if err != nil {
		fmt.Printf("Worker %d parse error: %v\n", id, err)
		return
	}

	fmt.Printf("Worker %d title: %s\n", id, page.Title)

	newLinks := 0
linkLoop:
	for _, rawLink := range page.Links {
		link := utils.ResolveURL(url, rawLink)
		if link == "" {
			continue
		}
		link = utils.Normalize(link)

		if !utils.SameDomain(c.SeedURL, link) {
			continue
		}

		if !c.MarkSeen(link) {
			c.IncDuplicatesSkipped()
			metrics.DuplicatesSkipped.Inc()
			continue
		}

		if !c.TryVisit(link) {
			continue
		}

		if !rc.IsAllowed(link) {
			continue
		}

		if len(jobs) >= MaxQueueSize {
			c.IncQueueOverflow()
			continue
		}

		atomic.AddInt32(pending, 1)
		select {
		case jobs <- link:
			newLinks++
			metrics.UrlsDiscovered.Inc()
		case <-done:
			atomic.AddInt32(pending, -1)
			break linkLoop
		}
	}

	result := storage.CrawlResult{
		URL:        url,
		Title:      page.Title,
		LinksFound: newLinks,
		CrawledAt:  time.Now().Format(time.RFC3339),
	}
	if err := storage.SaveResult(result); err != nil {
		fmt.Printf("Worker %d save error: %v\n", id, err)
	}

	chunks, doc, err := processing.ProcessPage(url, page.Title, html, result.CrawledAt)
	if err != nil {
		fmt.Printf("Worker %d processing error: %v\n", id, err)
	} else if len(chunks) > 0 {
		var stChunks []storage.ChunkData
		for _, c := range chunks {
			stChunks = append(stChunks, storage.ChunkData{
				URL:            c.URL,
				Title:          c.Title,
				CrawlTimestamp: c.CrawlTimestamp,
				ChunkID:        c.ChunkID,
				Heading:        c.Heading,
				Content:        c.Content,
				WordCount:      c.WordCount,
			})
		}
		if err := storage.SaveChunks(stChunks); err != nil {
			fmt.Printf("Worker %d chunk save error: %v\n", id, err)
		} else {
			metrics.ChunksGenerated.Add(float64(len(chunks)))
			totalWords := 0
			for _, c := range chunks {
				totalWords += c.WordCount
			}
			metrics.WordsProcessed.Add(float64(totalWords))
		}

		if doc != nil {
			metaJSON, _ := json.Marshal(doc.Metadata)
			structJSON, _ := json.Marshal(doc.StructuredData)
			if err := storage.SaveDocument(doc.URL, doc.Title, doc.CrawlTimestamp, doc.Content, string(metaJSON), string(structJSON), doc.WordCount, doc.ChunkCount); err != nil {
				fmt.Printf("Worker %d document save error: %v\n", id, err)
			}
		}
	}
}
