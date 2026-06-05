package api

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"strings"

	"distributed-crawler/internal/crawler"
	"distributed-crawler/internal/jobs"
	"distributed-crawler/internal/metrics"
	"distributed-crawler/internal/ratelimit"
	"distributed-crawler/internal/robots"
	"distributed-crawler/internal/storage"

	"github.com/go-chi/chi/v5"
)

type Handlers struct {
	jobManager *jobs.Manager
	robots     *robots.RobotsChecker
	limiter    *ratelimit.RateLimiter
	startCrawl func(url string)
}

func NewHandlers(jm *jobs.Manager, rc *robots.RobotsChecker, rl *ratelimit.RateLimiter, sc func(url string)) *Handlers {
	return &Handlers{
		jobManager: jm,
		robots:     rc,
		limiter:    rl,
		startCrawl: sc,
	}
}

func (h *Handlers) Health(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "healthy"})
}

func (h *Handlers) LoadDemo(w http.ResponseWriter, r *http.Request) {
	if err := storage.LoadDemo(); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "loaded"})
}

func (h *Handlers) ResetDemo(w http.ResponseWriter, r *http.Request) {
	if err := storage.ResetDemo(); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "reset"})
}

func (h *Handlers) Metrics(w http.ResponseWriter, r *http.Request) {
	metrics.Handler().ServeHTTP(w, r)
}

func (h *Handlers) Stats(w http.ResponseWriter, r *http.Request) {
	chunks, words := h.exportStats()
	writeJSON(w, http.StatusOK, map[string]any{
		"pages_crawled":    crawler.TotalCrawled.Load(),
		"db_writes":        storage.GetDBWrites(),
		"db_errors":        storage.GetDBErrors(),
		"robots_allowed":   h.robots.GetAllowed(),
		"robots_blocked":   h.robots.GetBlocked(),
		"requests_made":    h.limiter.GetRequestsMade(),
		"rate_limit_waits": h.limiter.GetRateLimitWaits(),
		"chunks_generated": chunks,
		"words_processed":  words,
	})
}

func (h *Handlers) Pages(w http.ResponseWriter, r *http.Request) {
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")

	limit := 100
	offset := 0

	if limitStr != "" {
		if v, err := strconv.Atoi(limitStr); err == nil && v > 0 && v <= 500 {
			limit = v
		}
	}
	if offsetStr != "" {
		if v, err := strconv.Atoi(offsetStr); err == nil && v >= 0 {
			offset = v
		}
	}

	pages, err := storage.GetPages(limit, offset)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
		return
	}

	writeJSON(w, http.StatusOK, pages)
}

type crawlRequest struct {
	URL string `json:"url"`
}

func (h *Handlers) StartCrawl(w http.ResponseWriter, r *http.Request) {
	var req crawlRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request body"})
		return
	}

	if req.URL == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "url is required"})
		return
	}

	job := h.jobManager.Create(req.URL)
	metrics.JobsTotal.Inc()
	metrics.JobsRunning.Inc()

	h.jobManager.Update(job.ID, "running")

	go func() {
		h.startCrawl(req.URL)
		h.jobManager.Update(job.ID, "completed")
		metrics.JobsRunning.Dec()
		metrics.JobsCompleted.Inc()
	}()

	writeJSON(w, http.StatusAccepted, map[string]string{
		"job_id": job.ID,
		"status": job.Status,
	})
}

func (h *Handlers) exportStats() (int, int64) {
	chunks, err := storage.GetAllChunks()
	if err != nil {
		return 0, 0
	}
	var totalWords int64
	for _, c := range chunks {
		totalWords += int64(c.WordCount)
	}
	return len(chunks), totalWords
}

func (h *Handlers) ExportJSONL(w http.ResponseWriter, r *http.Request) {
	chunks, err := storage.GetAllChunks()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
		return
	}

	metrics.ExportsTotal.Inc()

	w.Header().Set("Content-Type", "application/jsonl")
	w.Header().Set("Content-Disposition", "attachment; filename=dataset.jsonl")

	for _, c := range chunks {
		line, _ := json.Marshal(c)
		fmt.Fprintln(w, string(line))
	}
}

func (h *Handlers) ListJobs(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, h.jobManager.List())
}

func (h *Handlers) GetCrawlStatus(w http.ResponseWriter, r *http.Request) {
	jobID := chi.URLParam(r, "jobID")

	job, ok := h.jobManager.Get(jobID)
	if !ok {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "job not found"})
		return
	}

	writeJSON(w, http.StatusOK, job)
}

func (h *Handlers) ExportPreviewList(w http.ResponseWriter, r *http.Request) {
	limitStr := r.URL.Query().Get("limit")
	offsetStr := r.URL.Query().Get("offset")
	search := r.URL.Query().Get("search")

	limit := 20
	offset := 0

	if limitStr != "" {
		if v, err := strconv.Atoi(limitStr); err == nil && v > 0 && v <= 100 {
			limit = v
		}
	}
	if offsetStr != "" {
		if v, err := strconv.Atoi(offsetStr); err == nil && v >= 0 {
			offset = v
		}
	}

	summaries, err := storage.GetDocumentSummaries(limit, offset)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
		return
	}

	pages, chunks, words, structDocs := storage.GetPreviewStats()

	type docItem struct {
		URL            string `json:"url"`
		Title          string `json:"title"`
		WordCount      int    `json:"word_count"`
		ChunkCount     int    `json:"chunk_count"`
		LastProcessed  string `json:"last_processed"`
		HasStructured  bool   `json:"has_structured"`
	}

	var filtered []docItem
	for _, s := range summaries {
		if search != "" && !containsSearch(s.Title, s.URL, search) {
			continue
		}
		filtered = append(filtered, docItem{
			URL: s.URL, Title: s.Title, WordCount: s.WordCount,
			ChunkCount: s.ChunkCount, LastProcessed: s.LastProcessed, HasStructured: s.HasStructured,
		})
	}

	count := len(filtered)
	pageResults := filtered
	if search == "" {
		pageResults = filtered
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"documents":        pageResults,
		"total":            count,
		"total_pages":      pages,
		"total_chunks":     chunks,
		"total_words":      words,
		"structured_count": structDocs,
	})
}

func (h *Handlers) ExportPreviewDetail(w http.ResponseWriter, r *http.Request) {
	docURL := r.URL.Query().Get("url")
	if docURL == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "url query parameter required"})
		return
	}

	detail, err := storage.GetDocumentDetail(docURL)
	if err != nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "document not found"})
		return
	}

	writeJSON(w, http.StatusOK, detail)
}

func containsSearch(title, url, search string) bool {
	searchLower := strings.ToLower(search)
	return strings.Contains(strings.ToLower(title), searchLower) || strings.Contains(strings.ToLower(url), searchLower)
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(v)
}
