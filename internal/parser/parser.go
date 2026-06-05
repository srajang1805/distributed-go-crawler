package parser

import (
	"strings"

	"github.com/PuerkitoBio/goquery"
)

type ParsedPage struct {
	Title string
	Links []string
}

func Parse(html string) (*ParsedPage, error) {
	doc, err := goquery.NewDocumentFromReader(
		strings.NewReader(html),
	)
	if err != nil {
		return nil, err
	}

	result := &ParsedPage{
		Title: doc.Find("title").Text(),
	}

	doc.Find("a").Each(func(i int, s *goquery.Selection) {
		link, exists := s.Attr("href")
		if exists {
			result.Links = append(result.Links, link)
		}
	})

	return result, nil
}