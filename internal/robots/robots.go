package robots

import (
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

type ruleSet struct {
	disallow []string
	allow    []string
}

type RobotsChecker struct {
	mu        sync.RWMutex
	cache     map[string]*ruleSet
	client    *http.Client
	userAgent string
	allowed   int64
	blocked   int64
}

func New(userAgent string) *RobotsChecker {
	return &RobotsChecker{
		cache:     make(map[string]*ruleSet),
		userAgent: userAgent,
		client: &http.Client{
			Timeout: 5 * time.Second,
		},
	}
}

func (r *RobotsChecker) IsAllowed(rawURL string) bool {
	u, err := url.Parse(rawURL)
	if err != nil {
		return true
	}

	rules := r.getRules(u.Host)
	if rules == nil {
		return true
	}

	path := u.Path
	if path == "" {
		path = "/"
	}

	if isAllowed(rules, path) {
		atomic.AddInt64(&r.allowed, 1)
		return true
	}

	atomic.AddInt64(&r.blocked, 1)
	return false
}

func (r *RobotsChecker) getRules(host string) *ruleSet {
	r.mu.RLock()
	rules, ok := r.cache[host]
	r.mu.RUnlock()

	if ok {
		return rules
	}

	rules = r.fetchRules(host)

	r.mu.Lock()
	r.cache[host] = rules
	r.mu.Unlock()

	return rules
}

func (r *RobotsChecker) fetchRules(host string) *ruleSet {
	robotsURL := fmt.Sprintf("https://%s/robots.txt", host)

	req, err := http.NewRequest("GET", robotsURL, nil)
	if err != nil {
		return nil
	}
	req.Header.Set("User-Agent", r.userAgent)

	resp, err := r.client.Do(req)
	if err != nil {
		return nil
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil
	}

	return parseRobots(string(body), r.userAgent)
}

func parseRobots(body, userAgent string) *ruleSet {
	rules := &ruleSet{}
	lines := strings.Split(body, "\n")

	var currentAgent string
	for _, line := range lines {
		line = strings.TrimSpace(line)
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}

		if strings.HasPrefix(strings.ToLower(line), "user-agent:") {
			currentAgent = strings.TrimSpace(line[11:])
			continue
		}

		if !matchesAgent(currentAgent, userAgent) {
			continue
		}

		if strings.HasPrefix(strings.ToLower(line), "disallow:") {
			path := strings.TrimSpace(line[9:])
			if path != "" {
				rules.disallow = append(rules.disallow, path)
			}
			continue
		}

		if strings.HasPrefix(strings.ToLower(line), "allow:") {
			path := strings.TrimSpace(line[6:])
			if path != "" {
				rules.allow = append(rules.allow, path)
			}
		}
	}

	return rules
}

func matchesAgent(ruleAgent, ourAgent string) bool {
	if ruleAgent == "" {
		return false
	}
	if ruleAgent == "*" {
		return true
	}
	return strings.EqualFold(ruleAgent, ourAgent)
}

func isAllowed(rules *ruleSet, path string) bool {
	longestMatch := 0
	disallowed := false

	for _, a := range rules.allow {
		if strings.HasPrefix(path, a) && len(a) >= longestMatch {
			longestMatch = len(a)
			disallowed = false
		}
	}

	for _, d := range rules.disallow {
		if strings.HasPrefix(path, d) && len(d) >= longestMatch {
			longestMatch = len(d)
			disallowed = true
		}
	}

	return !disallowed
}

func (r *RobotsChecker) GetAllowed() int64 {
	return atomic.LoadInt64(&r.allowed)
}

func (r *RobotsChecker) GetBlocked() int64 {
	return atomic.LoadInt64(&r.blocked)
}
