package processing

import (
	"encoding/json"
	"strings"

	"github.com/PuerkitoBio/goquery"
)

func ExtractMetadata(doc *goquery.Document) Metadata {
	m := Metadata{}

	if lang, ok := doc.Find("html").Attr("lang"); ok && lang != "" {
		m.Language = lang
	}

	doc.Find("meta[name=description]").Each(func(_ int, s *goquery.Selection) {
		if desc, ok := s.Attr("content"); ok {
			m.Description = strings.TrimSpace(desc)
		}
	})

	doc.Find("link[rel=canonical]").Each(func(_ int, s *goquery.Selection) {
		if href, ok := s.Attr("href"); ok {
			m.Canonical = href
		}
	})

	return m
}

func ExtractStructuredData(doc *goquery.Document) StructuredData {
	sd := StructuredData{
		MetaTags:  make(map[string]string),
		OpenGraph: make(map[string]string),
		Twitter:   make(map[string]string),
	}

	doc.Find("script[type=\"application/ld+json\"]").Each(func(_ int, s *goquery.Selection) {
		var data map[string]any
		if err := json.Unmarshal([]byte(s.Text()), &data); err == nil {
			sd.JsonLD = append(sd.JsonLD, data)
		}
	})

	doc.Find("meta[property^=\"og:\"]").Each(func(_ int, s *goquery.Selection) {
		if prop, ok := s.Attr("property"); ok {
			if content, ok := s.Attr("content"); ok {
				sd.OpenGraph[strings.TrimPrefix(prop, "og:")] = content
			}
		}
	})

	doc.Find("meta[name^=\"twitter:\"]").Each(func(_ int, s *goquery.Selection) {
		if name, ok := s.Attr("name"); ok {
			if content, ok := s.Attr("content"); ok {
				sd.Twitter[strings.TrimPrefix(name, "twitter:")] = content
			}
		}
	})

	doc.Find("meta").Each(func(_ int, s *goquery.Selection) {
		name, hasName := s.Attr("name")
		prop, hasProp := s.Attr("property")
		content, hasContent := s.Attr("content")
		if !hasContent {
			return
		}
		if hasName && !strings.HasPrefix(name, "twitter:") && name != "description" {
			sd.MetaTags[name] = content
		}
		if hasProp && !strings.HasPrefix(prop, "og:") {
			sd.MetaTags[prop] = content
		}
	})

	doc.Find("script#__NEXT_DATA__").Each(func(_ int, s *goquery.Selection) {
		var data map[string]any
		if err := json.Unmarshal([]byte(s.Text()), &data); err == nil {
			sd.NextData = data
		}
	})

	return sd
}
