package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"

	"distributed-crawler/internal/crawler"
	"distributed-crawler/internal/ratelimit"
	"distributed-crawler/internal/robots"
	"distributed-crawler/internal/storage"
)

func TestCrawlerNoDuplicatePages(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/":
			fmt.Fprint(w, `<html><body>
				<a href="/page1">Page 1</a>
				<a href="/page1">Page 1 duplicate link</a>
				<a href="/page2">Page 2</a>
			</body></html>`)
		case "/page1":
			fmt.Fprint(w, `<html><body>
				<p>Page 1 content</p>
			</body></html>`)
		case "/page2":
			fmt.Fprint(w, `<html><body>
				<p>Page 2 content</p>
			</body></html>`)
		default:
			w.WriteHeader(http.StatusNotFound)
		}
	}))
	defer server.Close()

	c := crawler.New(server.URL)

	os.Remove("data/results.json")
	storage.Init()

	rc := robots.New("DistributedCrawler/1.0")
	rl := ratelimit.New(100)

	crawl(c, 10, 3, rc, rl)

	crawled := c.GetCrawled()

	counts := make(map[string]int)
	for _, u := range crawled {
		counts[u]++
	}

	for u, n := range counts {
		if n > 1 {
			t.Errorf("URL %q was crawled %d times (should be 1)", u, n)
		}
	}

	if len(crawled) == 0 {
		t.Fatal("crawler crawled no pages")
	}
}
