package ratelimit

import (
	"sync"
	"sync/atomic"
	"time"
)

type domainState struct {
	lastRequest time.Time
}

type RateLimiter struct {
	mu       sync.Mutex
	domains  map[string]*domainState
	interval time.Duration
	requests int64
	waits    int64
}

func New(requestsPerSecond int) *RateLimiter {
	interval := time.Second
	if requestsPerSecond > 0 {
		interval = time.Second / time.Duration(requestsPerSecond)
	}
	return &RateLimiter{
		domains:  make(map[string]*domainState),
		interval: interval,
	}
}

func (r *RateLimiter) Wait(domain string) {
	r.mu.Lock()

	state, ok := r.domains[domain]
	if !ok {
		state = &domainState{}
		r.domains[domain] = state
	}

	elapsed := time.Since(state.lastRequest)

	if elapsed < r.interval {
		waitTime := r.interval - elapsed
		atomic.AddInt64(&r.waits, 1)
		r.mu.Unlock()
		time.Sleep(waitTime)
		r.mu.Lock()
	}

	now := time.Now()
	if now.After(state.lastRequest) {
		state.lastRequest = now
	}
	atomic.AddInt64(&r.requests, 1)
	r.mu.Unlock()
}

func (r *RateLimiter) GetRequestsMade() int64 {
	return atomic.LoadInt64(&r.requests)
}

func (r *RateLimiter) GetRateLimitWaits() int64 {
	return atomic.LoadInt64(&r.waits)
}
