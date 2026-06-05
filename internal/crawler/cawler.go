package crawler

import (
	"sync"
	"sync/atomic"

	"distributed-crawler/internal/utils"
)

var TotalCrawled atomic.Int64

type Crawler struct {
	Visited           map[string]bool
	Queue             []string
	Crawled           []string
	SeenURLs          map[string]bool
	SeedURL           string
	DuplicatesSkipped int
	QueueOverflow     int
	mu                sync.Mutex
}

func New(seedURL string) *Crawler {
	return &Crawler{
		Visited:  make(map[string]bool),
		Queue:    []string{seedURL},
		Crawled:  make([]string, 0),
		SeenURLs: make(map[string]bool),
		SeedURL:  seedURL,
	}
}

func (c *Crawler) VisitedCount() int {
	c.mu.Lock()
	defer c.mu.Unlock()
	return len(c.Visited)
}

func (c *Crawler) HasVisited(url string) bool {
	c.mu.Lock()
	defer c.mu.Unlock()
	url = utils.Normalize(url)
	return c.Visited[url]
}

func (c *Crawler) MarkVisited(url string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	url = utils.Normalize(url)
	c.Visited[url] = true
}

func (c *Crawler) TryVisit(url string) bool {
	c.mu.Lock()
	defer c.mu.Unlock()
	url = utils.Normalize(url)
	if c.Visited[url] {
		return false
	}
	c.Visited[url] = true
	return true
}

func (c *Crawler) MarkSeen(url string) bool {
	c.mu.Lock()
	defer c.mu.Unlock()
	url = utils.Normalize(url)
	if c.SeenURLs[url] {
		return false
	}
	c.SeenURLs[url] = true
	return true
}

func (c *Crawler) CrawledCount() int {
	c.mu.Lock()
	defer c.mu.Unlock()
	return len(c.Crawled)
}

func (c *Crawler) AddCrawled(url string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.Crawled = append(c.Crawled, url)
}

func (c *Crawler) GetCrawled() []string {
	c.mu.Lock()
	defer c.mu.Unlock()
	result := make([]string, len(c.Crawled))
	copy(result, c.Crawled)
	return result
}

func (c *Crawler) IncDuplicatesSkipped() {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.DuplicatesSkipped++
}

func (c *Crawler) GetDuplicatesSkipped() int {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.DuplicatesSkipped
}

func (c *Crawler) IncQueueOverflow() {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.QueueOverflow++
}

func (c *Crawler) GetQueueOverflow() int {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.QueueOverflow
}

func (c *Crawler) Add(rawURL string) {
	c.mu.Lock()
	defer c.mu.Unlock()

	url := utils.Normalize(rawURL)

	if c.Visited[url] {
		return
	}

	for _, queued := range c.Queue {
		if queued == url {
			return
		}
	}

	c.Queue = append(c.Queue, url)
}

func (c *Crawler) Next() (string, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()

	if len(c.Queue) == 0 {
		return "", false
	}

	url := c.Queue[0]
	c.Queue = c.Queue[1:]

	return url, true
}
