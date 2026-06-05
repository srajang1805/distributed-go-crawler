package utils

import (
	"net"
	"net/url"
	"sort"
	"strings"
)

func Normalize(rawURL string) string {
	u, err := url.Parse(rawURL)
	if err != nil {
		return rawURL
	}

	u.Scheme = strings.ToLower(u.Scheme)
	u.Host = strings.ToLower(u.Host)

	if h, p, _ := net.SplitHostPort(u.Host); p != "" {
		defaultPort := map[string]string{"http": "80", "https": "443"}
		if dp, ok := defaultPort[u.Scheme]; ok && p == dp {
			u.Host = h
		}
	}

	u.Fragment = ""

	if u.RawQuery != "" {
		params := strings.Split(u.RawQuery, "&")
		sort.Strings(params)
		u.RawQuery = strings.Join(params, "&")
	}

	return strings.TrimSuffix(u.String(), "/")
}
