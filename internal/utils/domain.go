package utils

import (
	"net/url"
	"strings"
)

func SameDomain(seedURL string, targetURL string) bool {

	seed, err1 := url.Parse(seedURL)
	target, err2 := url.Parse(targetURL)

	if err1 != nil || err2 != nil {
		return false
	}

	return target.Host == seed.Host || strings.HasSuffix(target.Host, "."+seed.Host)
}