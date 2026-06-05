package metrics

import (
	"net/http"

	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

var reg *prometheus.Registry

var (
	JobsTotal     = prometheus.NewCounter(prometheus.CounterOpts{Name: "crawler_jobs_total", Help: "Total number of crawl jobs created"})
	JobsRunning   = prometheus.NewGauge(prometheus.GaugeOpts{Name: "crawler_jobs_running", Help: "Number of crawl jobs currently running"})
	JobsCompleted = prometheus.NewCounter(prometheus.CounterOpts{Name: "crawler_jobs_completed", Help: "Total number of completed crawl jobs"})
	JobsFailed    = prometheus.NewCounter(prometheus.CounterOpts{Name: "crawler_jobs_failed", Help: "Total number of failed crawl jobs"})

	UrlsDiscovered    = prometheus.NewCounter(prometheus.CounterOpts{Name: "crawler_urls_discovered_total", Help: "Total number of unique URLs discovered"})
	DuplicatesSkipped = prometheus.NewCounter(prometheus.CounterOpts{Name: "crawler_duplicates_skipped_total", Help: "Total number of duplicate URLs skipped"})
	ActiveWorkers     = prometheus.NewGauge(prometheus.GaugeOpts{Name: "crawler_active_workers", Help: "Current number of active workers"})
	QueueSize         = prometheus.NewGauge(prometheus.GaugeOpts{Name: "crawler_queue_size", Help: "Current job queue depth"})

	ChunksGenerated = prometheus.NewCounter(prometheus.CounterOpts{Name: "crawler_chunks_generated_total", Help: "Total number of LLM chunks generated"})
	WordsProcessed  = prometheus.NewCounter(prometheus.CounterOpts{Name: "crawler_words_processed_total", Help: "Total number of words processed for LLM"})
	ExportsTotal    = prometheus.NewCounter(prometheus.CounterOpts{Name: "crawler_exports_total", Help: "Total number of dataset exports"})
)

func Init(
	pagesCrawledFn func() float64,
	dbWritesFn func() float64,
	dbErrorsFn func() float64,
	requestsFn func() float64,
	rateLimitWaitsFn func() float64,
	robotsAllowedFn func() float64,
	robotsBlockedFn func() float64,
) {
	reg = prometheus.NewRegistry()

	reg.MustRegister(
		JobsTotal, JobsRunning, JobsCompleted, JobsFailed,
		UrlsDiscovered, DuplicatesSkipped, ActiveWorkers, QueueSize,
		ChunksGenerated, WordsProcessed, ExportsTotal,
		prometheus.NewCounterFunc(prometheus.CounterOpts{Name: "crawler_pages_crawled_total", Help: "Total number of pages crawled"}, pagesCrawledFn),
		prometheus.NewCounterFunc(prometheus.CounterOpts{Name: "crawler_db_writes_total", Help: "Total number of database writes"}, dbWritesFn),
		prometheus.NewCounterFunc(prometheus.CounterOpts{Name: "crawler_db_errors_total", Help: "Total number of database errors"}, dbErrorsFn),
		prometheus.NewCounterFunc(prometheus.CounterOpts{Name: "crawler_requests_total", Help: "Total number of HTTP requests made"}, requestsFn),
		prometheus.NewCounterFunc(prometheus.CounterOpts{Name: "crawler_rate_limit_waits_total", Help: "Total number of rate limit waits"}, rateLimitWaitsFn),
		prometheus.NewCounterFunc(prometheus.CounterOpts{Name: "crawler_robots_allowed_total", Help: "Total number of robots.txt allowed URLs"}, robotsAllowedFn),
		prometheus.NewCounterFunc(prometheus.CounterOpts{Name: "crawler_robots_blocked_total", Help: "Total number of robots.txt blocked URLs"}, robotsBlockedFn),
	)
}

func Handler() http.Handler {
	return promhttp.HandlerFor(reg, promhttp.HandlerOpts{})
}
