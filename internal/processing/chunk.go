package processing

import (
	"fmt"
	"math"
	"strings"
	"time"
	"unicode"

	"github.com/PuerkitoBio/goquery"
)

const (
	targetWords    = 750
	maxWords       = 1000
	minWords       = 500
)

type section struct {
	heading string
	content string
}

func wordCount(s string) int {
	count := 0
	inWord := false
	for _, r := range s {
		if unicode.IsSpace(r) {
			inWord = false
		} else if !inWord {
			count++
			inWord = true
		}
	}
	return count
}

func ProcessPage(url, title, html, crawlTimestamp string) ([]Chunk, *ProcessedDocument, error) {
	if crawlTimestamp == "" {
		crawlTimestamp = time.Now().Format(time.RFC3339)
	}

	md := ExtractMarkdown(html)
	md = NormalizeWhitespace(md)

	if md == "" {
		return nil, nil, fmt.Errorf("no extractable content for %s", url)
	}

	doc, err := goquery.NewDocumentFromReader(strings.NewReader(html))
	if err != nil {
		doc = nil
	}

	var metadata Metadata
	var structured StructuredData
	if doc != nil {
		metadata = ExtractMetadata(doc)
		structured = ExtractStructuredData(doc)
	}

	sections := splitByHeadings(md)
	var chunks []Chunk
	chunkID := 1

	if len(sections) == 0 {
		wc := wordCount(md)
		chunks = []Chunk{{
			URL: url, Title: title, CrawlTimestamp: crawlTimestamp,
			ChunkID: 1, Heading: title, Content: md, WordCount: wc,
		}}
	} else {
		for _, sec := range sections {
			wc := wordCount(sec.content)
			if wc <= maxWords {
				if wc >= minWords || len(sections) == 1 {
					chunks = append(chunks, Chunk{
						URL: url, Title: title, CrawlTimestamp: crawlTimestamp,
						ChunkID: chunkID, Heading: sec.heading, Content: sec.content, WordCount: wc,
					})
					chunkID++
					continue
				}
			}
			subChunks := splitSection(sec.content, sec.heading)
			for _, sc := range subChunks {
				wc := wordCount(sc)
				h := sec.heading
				if h == "" {
					h = title
				}
				chunks = append(chunks, Chunk{
					URL: url, Title: title, CrawlTimestamp: crawlTimestamp,
					ChunkID: chunkID, Heading: h, Content: sc, WordCount: wc,
				})
				chunkID++
			}
		}
	}

	totalWords := 0
	for _, c := range chunks {
		totalWords += c.WordCount
	}

	docCopy := make([]Chunk, len(chunks))
	copy(docCopy, chunks)

	docResult := &ProcessedDocument{
		URL:            url,
		Title:          title,
		CrawlTimestamp: crawlTimestamp,
		WordCount:      totalWords,
		ChunkCount:     len(chunks),
		Metadata:       metadata,
		StructuredData: structured,
		Content:        md,
		Chunks:         docCopy,
	}

	return chunks, docResult, nil
}

func splitByHeadings(md string) []section {
	lines := strings.Split(md, "\n")
	var sections []section
	var current section

	isHeading := func(line string) (string, bool) {
		trimmed := strings.TrimSpace(line)
		for _, prefix := range []string{"# ", "## ", "### ", "#### ", "##### ", "###### "} {
			if strings.HasPrefix(trimmed, prefix) {
				return strings.TrimPrefix(trimmed, prefix), true
			}
		}
		return "", false
	}

	for _, line := range lines {
		if heading, ok := isHeading(line); ok {
			if strings.TrimSpace(current.content) != "" {
				sections = append(sections, current)
			}
			current = section{heading: heading, content: line + "\n"}
		} else {
			current.content += line + "\n"
		}
	}

	if strings.TrimSpace(current.content) != "" {
		sections = append(sections, current)
	}

	return sections
}

func splitSection(content, heading string) []string {
	paragraphs := strings.Split(content, "\n\n")
	var chunks []string
	var current []string
	currentWc := 0

	addParagraph := func(para string) {
		wc := wordCount(para)
		if currentWc+wc <= maxWords {
			current = append(current, para)
			currentWc += wc
		} else {
			if len(current) > 0 {
				chunks = append(chunks, strings.Join(current, "\n\n"))
			}
			if wc > maxWords {
				subParts := splitLongParagraph(para)
				for i, sp := range subParts {
					if i == 0 {
						current = []string{sp}
						currentWc = wordCount(sp)
					} else {
						chunks = append(chunks, sp)
					}
				}
			} else {
				current = []string{para}
				currentWc = wc
			}
		}
	}

	for _, para := range paragraphs {
		trimmed := strings.TrimSpace(para)
		if trimmed == "" {
			continue
		}
		addParagraph(trimmed)
	}

	if len(current) > 0 {
		chunks = append(chunks, strings.Join(current, "\n\n"))
	}

	if len(chunks) == 0 {
		chunks = append(chunks, content)
	}

	return chunks
}

func splitLongParagraph(para string) []string {
	sentences := splitSentences(para)
	var chunks []string
	var current []string
	currentWc := 0

	for _, s := range sentences {
		wc := wordCount(s)
		if currentWc+wc <= maxWords {
			current = append(current, s)
			currentWc += wc
		} else {
			if len(current) > 0 {
				chunks = append(chunks, strings.Join(current, " "))
			}
			current = []string{s}
			currentWc = wc
		}
	}

	if len(current) > 0 {
		chunks = append(chunks, strings.Join(current, " "))
	}

	return chunks
}

func splitSentences(para string) []string {
	var sentences []string
	current := strings.Builder{}

	for _, r := range para {
		current.WriteRune(r)
		if r == '.' || r == '!' || r == '?' {
			s := strings.TrimSpace(current.String())
			if s != "" {
				sentences = append(sentences, s)
			}
			current.Reset()
		}
	}

	remaining := strings.TrimSpace(current.String())
	if remaining != "" {
		sentences = append(sentences, remaining)
	}

	if len(sentences) == 0 {
		return []string{para}
	}

	total := 0
	for _, s := range sentences {
		total += wordCount(s)
	}
	avgSize := float64(total) / float64(len(sentences))

	if avgSize > float64(maxWords)*1.5 {
		var merged []string
		buf := strings.Builder{}
		for _, s := range sentences {
			if buf.Len() > 0 {
				buf.WriteRune(' ')
			}
			buf.WriteString(s)
			if wordCount(buf.String()) >= targetWords {
				merged = append(merged, buf.String())
				buf.Reset()
			}
		}
		if buf.Len() > 0 {
			merged = append(merged, buf.String())
		}
		return merged
	}

	return sentences
}

func CountChunks(chunks []Chunk) (totalChunks, totalWords int) {
	for _, c := range chunks {
		totalChunks++
		totalWords += c.WordCount
	}
	return
}

func EstimateDatasetSizeMB(chunks []Chunk) float64 {
	var totalBytes int
	for _, c := range chunks {
		totalBytes += len(c.URL) + len(c.Title) + len(c.Content) + len(c.Heading)
	}
	return math.Round(float64(totalBytes)/1024/1024*100) / 100
}
