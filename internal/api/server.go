package api

import (
	"context"
	"fmt"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
)

type Server struct {
	*chi.Mux
	addr string
	srv  *http.Server
}

func New(addr string, h *Handlers) *Server {
	r := chi.NewRouter()
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	r.Use(corsMiddleware)

	r.Get("/health", h.Health)
	r.Get("/stats", h.Stats)
	r.Get("/pages", h.Pages)
	r.Post("/crawl", h.StartCrawl)
	r.Get("/jobs", h.ListJobs)
	r.Get("/crawl/{jobID}", h.GetCrawlStatus)
	r.Get("/api/export/jsonl", h.ExportJSONL)
	r.Get("/api/export/preview", h.ExportPreviewList)
	r.Get("/api/export/preview/detail", h.ExportPreviewDetail)
	r.Post("/api/demo/load", h.LoadDemo)
	r.Post("/api/demo/reset", h.ResetDemo)
	r.Get("/metrics", h.Metrics)

	return &Server{
		Mux:  r,
		addr: addr,
		srv: &http.Server{
			Addr:         addr,
			Handler:      r,
			ReadTimeout:  15 * time.Second,
			WriteTimeout: 60 * time.Second,
			IdleTimeout:  60 * time.Second,
		},
	}
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func (s *Server) Start() error {
	fmt.Printf("Server listening on %s\n", s.addr)
	return s.srv.ListenAndServe()
}

func (s *Server) Shutdown(ctx context.Context) error {
	return s.srv.Shutdown(ctx)
}
