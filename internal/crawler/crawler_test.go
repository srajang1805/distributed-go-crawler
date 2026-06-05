package crawler

import (
	"sync"
	"sync/atomic"
	"testing"
)

func TestTryVisitIsAtomic(t *testing.T) {
	c := New("https://example.com")

	url := "https://example.com/page"
	var visits int32
	var wg sync.WaitGroup

	for i := 0; i < 100; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			if c.TryVisit(url) {
				atomic.AddInt32(&visits, 1)
			}
		}()
	}

	wg.Wait()

	if visits != 1 {
		t.Errorf("TryVisit allowed %d visitors for same URL, expected 1", visits)
	}
}

func TestTryVisitMultipleURLs(t *testing.T) {
	c := New("https://example.com")

	urls := []string{
		"https://example.com/a",
		"https://example.com/b",
		"https://example.com/c",
	}

	var wg sync.WaitGroup

	for _, u := range urls {
		for i := 0; i < 10; i++ {
			wg.Add(1)
			go func(url string) {
				defer wg.Done()
				c.TryVisit(url)
			}(u)
		}
	}

	wg.Wait()

	expected := len(urls)
	got := len(c.Visited)
	if got != expected {
		t.Errorf("Visited count = %d, want %d", got, expected)
	}

	for _, u := range urls {
		if !c.Visited[u] {
			t.Errorf("URL %s should be marked visited", u)
		}
	}
}
