package processing

type Chunk struct {
	URL            string `json:"url"`
	Title          string `json:"title"`
	CrawlTimestamp string `json:"crawl_timestamp"`
	ChunkID        int    `json:"chunk_id"`
	Heading        string `json:"heading"`
	Content        string `json:"content"`
	WordCount      int    `json:"word_count"`
}

type Metadata struct {
	Description string `json:"description"`
	Canonical   string `json:"canonical"`
	Language    string `json:"language"`
}

type StructuredData struct {
	JsonLD    []map[string]any `json:"jsonLd"`
	MetaTags  map[string]string `json:"metaTags"`
	OpenGraph map[string]string `json:"openGraph"`
	Twitter   map[string]string `json:"twitterCards"`
	NextData  map[string]any    `json:"nextData"`
}

type ProcessedDocument struct {
	URL            string         `json:"url"`
	Title          string         `json:"title"`
	CrawlTimestamp string         `json:"crawl_timestamp"`
	WordCount      int            `json:"word_count"`
	ChunkCount     int            `json:"chunk_count"`
	Metadata       Metadata       `json:"metadata"`
	StructuredData StructuredData `json:"structuredData"`
	Content        string         `json:"content"`
	Chunks         []Chunk        `json:"chunks"`
}

type DocumentSummary struct {
	URL            string `json:"url"`
	Title          string `json:"title"`
	WordCount      int    `json:"word_count"`
	ChunkCount     int    `json:"chunk_count"`
	LastProcessed  string `json:"last_processed"`
	HasStructured  bool   `json:"has_structured"`
}
