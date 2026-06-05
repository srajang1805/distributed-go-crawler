package processing

import (
	"fmt"
	"strings"
	"unicode"

	"github.com/PuerkitoBio/goquery"
)

var headingTags = map[string]string{
	"h1": "# ",
	"h2": "## ",
	"h3": "### ",
	"h4": "#### ",
	"h5": "##### ",
	"h6": "###### ",
}

func ExtractMarkdown(html string) string {
	doc, err := goquery.NewDocumentFromReader(strings.NewReader(html))
	if err != nil {
		return ""
	}

	doc.Find("script, style, nav, footer, aside, noscript, iframe, svg, form").Remove()

	var parts []string

	doc.Children().Each(func(_ int, root *goquery.Selection) {
		root.Contents().Each(func(_ int, el *goquery.Selection) {
			processNode(el, &parts, "")
		})
	})

	return strings.TrimSpace(strings.Join(parts, ""))
}

func processNode(el *goquery.Selection, parts *[]string, currentHeading string) {
	if el.Length() == 0 {
		return
	}

	tag := goquery.NodeName(el)

	switch {
	case el.Nodes != nil && len(el.Nodes) > 0 && el.Nodes[0].Type == 3:
		text := strings.TrimSpace(el.Text())
		if text != "" {
			*parts = append(*parts, text+"\n\n")
		}
		return
	case tag == "br":
		*parts = append(*parts, "\n")
		return
	case tag == "hr":
		*parts = append(*parts, "---\n\n")
		return
	case tag == "li":
		prefix := "- "
		if el.Parent() != nil {
			parentTag := goquery.NodeName(el.Parent())
			if parentTag == "ol" {
				idx := 1
				el.Parent().Children().Each(func(i int, s *goquery.Selection) {
					if s.Nodes != nil && len(s.Nodes) > 0 && s.Nodes[0] == el.Nodes[0] {
						idx = i + 1
					}
				})
				prefix = fmt.Sprintf("%d. ", idx)
			}
		}
		text := strings.TrimSpace(el.Text())
		if text != "" {
			*parts = append(*parts, prefix+text+"\n")
		}
		return
	case tag == "ul", tag == "ol":
		el.Children().Each(func(_ int, child *goquery.Selection) {
			processNode(child, parts, currentHeading)
		})
		*parts = append(*parts, "\n")
		return
	case tag == "pre":
		code := strings.TrimSpace(el.Text())
		if code != "" {
			*parts = append(*parts, "```\n"+code+"\n```\n\n")
		}
		return
	case tag == "code":
		text := strings.TrimSpace(el.Text())
		if text != "" {
			*parts = append(*parts, "`"+text+"` ")
		}
		return
	case tag == "a":
		href, exists := el.Attr("href")
		text := strings.TrimSpace(el.Text())
		if text != "" && exists && href != "" {
			*parts = append(*parts, "["+text+"]("+href+") ")
		} else if text != "" {
			*parts = append(*parts, text+" ")
		}
		return
	case tag == "img":
		src, _ := el.Attr("src")
		alt, _ := el.Attr("alt")
		if src != "" {
			*parts = append(*parts, "!["+alt+"]("+src+") ")
		}
		return
	case tag == "blockquote":
		text := strings.TrimSpace(el.Text())
		if text != "" {
			lines := strings.Split(text, "\n")
			for _, line := range lines {
				*parts = append(*parts, "> "+line+"\n")
			}
			*parts = append(*parts, "\n")
		}
		return
	}

	if prefix, ok := headingTags[tag]; ok {
		text := strings.TrimSpace(el.Text())
		if text != "" {
			*parts = append(*parts, "\n"+prefix+text+"\n\n")
			currentHeading = text
		}
		el.Contents().Each(func(_ int, child *goquery.Selection) {
			processNode(child, parts, currentHeading)
		})
		return
	}

	if tag == "p" || tag == "div" || tag == "section" || tag == "article" || tag == "main" {
		hasBlockChild := false
		el.Children().Each(func(_ int, child *goquery.Selection) {
			childTag := goquery.NodeName(child)
			if _, ok := headingTags[childTag]; ok || childTag == "p" || childTag == "ul" || childTag == "ol" || childTag == "blockquote" || childTag == "pre" || childTag == "table" {
				hasBlockChild = true
			}
		})

		if hasBlockChild {
			el.Contents().Each(func(_ int, child *goquery.Selection) {
				processNode(child, parts, currentHeading)
			})
		} else {
			text := strings.TrimSpace(el.Text())
			if text != "" {
				*parts = append(*parts, text+"\n\n")
			}
		}
		return
	}

	if tag == "table" {
		el.Find("tr").Each(func(_ int, row *goquery.Selection) {
			var cells []string
			row.Find("th, td").Each(func(_ int, cell *goquery.Selection) {
				cells = append(cells, strings.TrimSpace(cell.Text()))
			})
			if len(cells) > 0 {
				*parts = append(*parts, "| "+strings.Join(cells, " | ")+" |\n")
			}
		})
		*parts = append(*parts, "\n")
		return
	}

	el.Contents().Each(func(_ int, child *goquery.Selection) {
		processNode(child, parts, currentHeading)
	})
}

func NormalizeWhitespace(s string) string {
	lines := strings.Split(s, "\n")
	var cleaned []string
	for _, line := range lines {
		trimmed := strings.TrimSpace(line)
		if trimmed == "" {
			cleaned = append(cleaned, "")
		} else {
			inWord := false
			var sb strings.Builder
			for _, r := range trimmed {
				if unicode.IsSpace(r) {
					if inWord {
						sb.WriteRune(' ')
						inWord = false
					}
				} else {
					sb.WriteRune(r)
					inWord = true
				}
			}
			cleaned = append(cleaned, sb.String())
		}
	}

	var result []string
	lastBlank := false
	for _, line := range cleaned {
		if line == "" {
			if !lastBlank {
				result = append(result, "")
			}
			lastBlank = true
		} else {
			result = append(result, line)
			lastBlank = false
		}
	}

	return strings.TrimSpace(strings.Join(result, "\n"))
}
