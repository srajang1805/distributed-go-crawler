export interface Stats {
  pages_crawled: number
  db_writes: number
  db_errors: number
  robots_allowed: number
  robots_blocked: number
  requests_made: number
  rate_limit_waits: number
  chunks_generated: number
  words_processed: number
}

export interface CrawlJob {
  id: string
  url: string
  status: "queued" | "running" | "completed" | "failed"
  created_at: string
}

export interface CrawlResult {
  url: string
  title: string
  links_found: number
  crawled_at: string
}

export interface CrawlResponse {
  job_id: string
  status: string
}

export interface DocumentSummary {
  url: string
  title: string
  word_count: number
  chunk_count: number
  last_processed: string
  has_structured: boolean
}

export interface PreviewListResponse {
  documents: DocumentSummary[]
  total: number
  total_pages: number
  total_chunks: number
  total_words: number
  structured_count: number
}

export interface DocMetadata {
  description: string
  canonical: string
  language: string
}

export interface StructuredData {
  jsonLd: Record<string, any>[]
  metaTags: Record<string, string>
  openGraph: Record<string, string>
  twitterCards: Record<string, string>
  nextData: Record<string, any>
}

export interface ChunkData {
  url: string
  title: string
  crawl_timestamp: string
  chunk_id: number
  heading: string
  content: string
  word_count: number
}

export interface DocDetail {
  url: string
  title: string
  crawl_timestamp: string
  word_count: number
  chunk_count: number
  content: string
  metadata_json: string
  structured_json: string
  chunks: ChunkData[]
}
