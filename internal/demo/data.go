package demo

import "time"

type PageRecord struct {
	URL        string    `json:"url"`
	Title      string    `json:"title"`
	LinksFound int       `json:"links_found"`
	CrawledAt  time.Time `json:"crawled_at"`
}

type DocRecord struct {
	URL            string    `json:"url"`
	Title          string    `json:"title"`
	CrawlTimestamp time.Time `json:"crawl_timestamp"`
	WordCount      int       `json:"word_count"`
	ChunkCount     int       `json:"chunk_count"`
	Content        string    `json:"content"`
	MetadataJSON   string    `json:"metadata_json"`
	StructuredJSON string    `json:"structured_json"`
}

type ChunkRecord struct {
	URL            string    `json:"url"`
	Title          string    `json:"title"`
	CrawlTimestamp time.Time `json:"crawl_timestamp"`
	ChunkID        int       `json:"chunk_id"`
	Heading        string    `json:"heading"`
	Content        string    `json:"content"`
	WordCount      int       `json:"word_count"`
}

type DemoSet struct {
	Pages     []PageRecord
	Documents []DocRecord
	Chunks    []ChunkRecord
}

func Generate() *DemoSet {
	now := time.Date(2026, 5, 15, 10, 30, 0, 0, time.UTC)
	set := &DemoSet{}

	type docDef struct {
		url, title, content, metaJSON, structJSON string
		wordCount, chunkCount                     int
	}

	docs := []docDef{
		{
			url: "https://go.dev/",
			title: "Go Programming Language",
			content: `# Go Programming Language

Go is a statically typed, compiled programming language designed at Google. It is syntactically similar to C, but with memory safety, garbage collection, structural typing, and CSP-style concurrency.

## Why Go

Go was created to address the challenges of modern software development: fast compilation, efficient execution, and ease of programming. It has gained widespread adoption for cloud services, CLI tools, microservices, and DevOps infrastructure.

## Key Features

Go offers a clean syntax with no unnecessary complexity. It includes built-in concurrency primitives (goroutines and channels), a robust standard library, and a fast build system. The language is designed to be simple enough to learn in a few hours while being powerful enough for production systems.`,
			metaJSON:    `{"description":"Go is a statically typed, compiled programming language designed at Google for building efficient, reliable software.","canonical":"https://go.dev/","language":"en"}`,
			structJSON:  `{"jsonLd":[{"@context":"https://schema.org","@type":"SoftwareSourceCode","name":"Go Programming Language","description":"Go is a statically typed, compiled programming language.","author":{"@type":"Organization","name":"Google"},"programmingLanguage":"Go"}],"openGraph":{"og:title":"Go Programming Language","og:description":"Go is a statically typed, compiled programming language.","og:type":"website"},"metaTags":{"keywords":"Go, golang, programming language, concurrency, open source"}}`,
			wordCount: 140,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/doc/",
			title: "Go Documentation",
			content: `# Go Documentation

The Go documentation provides comprehensive guides, tutorials, and references for the Go programming language. Whether you are a beginner or an experienced developer, you will find resources to help you write better Go code.

## Getting Started

Begin with the installation guide to set up your Go environment. Then work through the tutorials to learn the fundamentals. The effective Go guide covers idiomatic Go programming patterns used by experienced developers.

## Standard Library

Go's standard library is one of its greatest strengths. It includes packages for HTTP servers and clients, JSON encoding, template processing, cryptography, compression, and much more. Each package is well-documented with examples.

## Tools

Go includes a suite of tools for formatting (gofmt), dependency management (go mod), testing (go test), profiling (pprof), and documentation (godoc). These tools are integrated into the Go workflow and help maintain code quality.`,
			metaJSON:    `{"description":"Official Go documentation covering tutorials, guides, references, and the standard library.","canonical":"https://go.dev/doc/","language":"en"}`,
			structJSON:  `{"openGraph":{"og:title":"Go Documentation","og:description":"Official Go documentation and guides.","og:type":"article"},"metaTags":{"keywords":"Go, documentation, tutorials, guides, standard library"}}`,
			wordCount: 148,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/doc/install",
			title: "Download and Install Go",
			content: `# Download and Install Go

This guide walks through downloading and installing the Go programming language on your system.

## System Requirements

Go supports Linux, macOS, Windows, and FreeBSD. You need administrator access to install Go system-wide, or you can install it in a user directory. The minimum operating system versions are documented on the download page.

## Installation Steps

Download the appropriate package for your operating system from the official download page. Run the installer and follow the prompts. After installation, verify your setup by opening a terminal and running 'go version'. You should see the installed version number.

## Setting Up Your Workspace

Go modules are the standard way to manage dependencies. Initialize a new module with 'go mod init <module-name>'. Your code can be organized in any directory structure. The GOPATH environment variable is no longer required for module-based development.`,
			metaJSON:    `{"description":"Step-by-step guide to download and install the Go programming language on Linux, macOS, and Windows.","canonical":"https://go.dev/doc/install","language":"en"}`,
			structJSON:  `{"jsonLd":[{"@context":"https://schema.org","@type":"HowTo","name":"Download and Install Go","description":"Step-by-step guide to install Go.","step":[{"@type":"HowToStep","text":"Download the appropriate package for your OS"},{"@type":"HowToStep","text":"Run the installer"},{"@type":"HowToStep","text":"Verify with go version"}]}],"metaTags":{"keywords":"Go, install, download, setup, getting started"}}`,
			wordCount: 135,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/doc/tutorial/getting-started",
			title: "Getting Started with Go",
			content: `# Getting Started with Go

This tutorial introduces the basics of Go programming. You will write a simple Hello World program and learn about Go's core concepts.

## Hello World

Create a new directory for your project and initialize a module. Write a main package with a main function that prints a message to the console. Run the program with 'go run' to see the output.

## Variables and Types

Go is statically typed. Variables are declared with the var keyword or using short variable declaration with :=. Go supports basic types like int, float64, string, bool, and composite types like arrays, slices, and structs.

## Functions

Functions are declared with the func keyword. Go supports multiple return values, named return values, and first-class functions. Functions are values that can be passed as arguments to other functions.`,
			metaJSON:    `{"description":"A beginner-friendly tutorial introducing Go programming basics including hello world, variables, and functions.","canonical":"https://go.dev/doc/tutorial/getting-started","language":"en"}`,
			structJSON:  `{"openGraph":{"og:title":"Getting Started with Go","og:description":"A beginner-friendly Go tutorial.","og:type":"article"},"twitterCards":{"twitter:card":"summary","twitter:title":"Getting Started with Go"},"metaTags":{"keywords":"Go, tutorial, getting started, hello world, variables, functions"}}`,
			wordCount: 138,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/doc/tutorial/create-module",
			title: "Create a Go Module",
			content: `# Create a Go Module

This tutorial demonstrates how to create a Go module, add dependencies, and publish your module for others to use.

## Module Basics

A Go module is a collection of Go packages stored in a directory tree with a go.mod file at its root. The go.mod file defines the module path and its dependencies. Create a new module with 'go mod init'.

## Adding Dependencies

Use 'go get' to add external packages to your module. The go.mod file tracks the exact versions of all dependencies. Run 'go mod tidy' to clean up unused dependencies and add missing ones.

## Publishing

Share your module by pushing it to a version control repository. Tag releases with semantic version numbers. Other developers can add your module as a dependency with 'go get'.`,
			metaJSON:    `{"description":"Learn how to create and publish Go modules, manage dependencies, and version your packages.","canonical":"https://go.dev/doc/tutorial/create-module","language":"en"}`,
			structJSON:  `{"metaTags":{"keywords":"Go, module, dependency management, go.mod, publish, versioning"}}`,
			wordCount: 125,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/doc/tutorial/web-service-gin",
			title: "Developing a RESTful API with Go and Gin",
			content: `# Developing a RESTful API with Go and Gin

This tutorial introduces building a RESTful web API with Go and the Gin web framework.

## Setting Up

Create a new module and install the Gin package with 'go get github.com/gin-gonic/gin'. Gin provides a fast routing engine and middleware support for building web applications.

## Defining Routes

Define API endpoints using Gin's router. Handle GET requests for retrieving data, POST for creating resources, PUT for updates, and DELETE for removals. Group related routes under path prefixes.

## Request Handling

Parse request parameters and JSON bodies to extract input data. Return structured JSON responses with appropriate HTTP status codes. Gin provides helper functions for binding request data to Go structs.`,
			metaJSON:    `{"description":"Build a RESTful API with Go and the Gin web framework, covering routing, request handling, and JSON responses.","canonical":"https://go.dev/doc/tutorial/web-service-gin","language":"en"}`,
			structJSON:  `{"openGraph":{"og:title":"Developing a RESTful API with Go and Gin","og:description":"Build a RESTful API with Go and Gin.","og:type":"article"},"twitterCards":{"twitter:card":"summary_large_image","twitter:title":"RESTful API with Go and Gin"},"metaTags":{"keywords":"Go, Gin, REST, API, tutorial, web service"}}`,
			wordCount: 132,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/doc/tutorial/generics",
			title: "Getting Started with Go Generics",
			content: `# Getting Started with Go Generics

Generics add type parameters to Go functions and types, enabling you to write code that works with multiple types without sacrificing type safety.

## Type Parameters

Define type parameters using square brackets. Type parameters are placeholders for concrete types that are specified when calling generic functions or instantiating generic types. Use the 'any' constraint to accept any type.

## Constraints

Constraints specify the set of types a type parameter can accept. The constraints package provides common constraints like 'Comparable' and 'Ordered'. You can define custom constraints using interfaces with type sets.

## Generic Functions

Generic functions work with any type that satisfies their constraints. Common use cases include data structures like linked lists, trees, and maps, as well as utility functions like sorting and filtering that work across types.`,
			metaJSON:    `{"description":"Introduction to Go generics: type parameters, constraints, and writing type-safe generic functions and types.","canonical":"https://go.dev/doc/tutorial/generics","language":"en"}`,
			structJSON:  `{"jsonLd":[{"@context":"https://schema.org","@type":"TechArticle","name":"Getting Started with Go Generics","description":"Introduction to Go generics.","author":{"@type":"Organization","name":"Go Authors"}}],"metaTags":{"keywords":"Go, generics, type parameters, constraints, generic functions"}}`,
			wordCount: 134,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/doc/effective_go",
			title: "Effective Go",
			content: `# Effective Go

This document gives tips for writing clear, idiomatic Go code. It covers formatting, naming conventions, control structures, and best practices used by the Go community.

## Formatting

Go enforces a standard code format through the gofmt tool. Run gofmt on your code to ensure consistent formatting across your project. The Go compiler accepts any formatting, but the community standard is defined by gofmt.

## Naming

Use camelCase for local variables and functions. Exported identifiers begin with a capital letter. Use short names for local variables and longer descriptive names for package-level declarations. Package names should be lowercase and descriptive.

## Control Structures

Go supports if, for, switch, and defer. The if statement can include a short initialization statement. The for loop is Go's only looping construct and can be used in several forms. Defer ensures a function call is performed later when the surrounding function returns.`,
			metaJSON:    `{"description":"Tips for writing clear, idiomatic Go code covering formatting, naming, control structures, and best practices.","canonical":"https://go.dev/doc/effective_go","language":"en"}`,
			structJSON:  `{"openGraph":{"og:title":"Effective Go","og:description":"Tips for writing clear, idiomatic Go code.","og:type":"article"},"metaTags":{"keywords":"Go, effective, idiomatic, best practices, formatting, naming"}}`,
			wordCount: 142,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/doc/faq",
			title: "Go Frequently Asked Questions",
			content: `# Go Frequently Asked Questions

This document answers common questions about the Go programming language, its design, and its ecosystem.

## Language Design

Go was designed to address the shortcomings of existing languages while maintaining simplicity and readability. The language omits features like inheritance, generics (before Go 1.18), and exceptions in favor of composition, interfaces, and explicit error handling.

## Performance

Go compiles directly to machine code and has no virtual machine overhead. The garbage collector is designed for low latency, making Go suitable for latency-sensitive applications. Goroutines are lightweight threads that enable efficient concurrent programming.

## Standard Library

Go ships with a comprehensive standard library that covers networking, HTTP, encryption, compression, templating, testing, and more. The standard library is designed to be sufficient for most application development without third-party packages.`,
			metaJSON:    `{"description":"Frequently asked questions about Go language design, performance, standard library, and ecosystem.","canonical":"https://go.dev/doc/faq","language":"en"}`,
			structJSON:  `{"jsonLd":[{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"What is Go?","acceptedAnswer":{"@type":"Answer","text":"Go is a statically typed, compiled programming language designed at Google."}},{"@type":"Question","name":"Is Go good for web development?","acceptedAnswer":{"@type":"Answer","text":"Yes, Go has an excellent standard library for building web applications."}}]}],"metaTags":{"keywords":"Go, FAQ, questions, answers, performance, design"}}`,
			wordCount: 145,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/pkg/",
			title: "Go Packages",
			content: `# Go Packages

Go's standard library provides a rich set of packages for common programming tasks. Browse the documentation to find packages for your needs.

## Standard Packages

The standard library includes packages for I/O, text processing, networking, cryptography, compression, database drivers, and more. Each package has comprehensive documentation with examples showing common usage patterns.

## Package Layout

Each Go package has a well-defined API surface. Import packages using their full path from the module root. Packages expose exported identifiers that begin with a capital letter. Unexported identifiers are private to the package.

## Documentation

Package documentation is written as comments preceding the package declaration. Example functions demonstrate usage. Run 'go doc' to view package documentation from the command line. The Go documentation server provides a web interface.`,
			metaJSON:    `{"description":"Index of Go standard library packages with documentation, examples, and usage guides.","canonical":"https://go.dev/pkg/","language":"en"}`,
			structJSON:  `{"metaTags":{"keywords":"Go, packages, standard library, documentation, API"}}`,
			wordCount: 138,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/pkg/fmt/",
			title: "Package fmt",
			content: `# Package fmt

Package fmt implements formatted I/O with functions analogous to C's printf and scanf. It provides formatting for Go values using format verbs.

## Printing

The Printf function formats according to a format specifier and writes to standard output. Sprint formats and returns a string without printing. Fprint writes to an io.Writer. Each function has a corresponding version ending in 'f' that takes a format string.

## Format Verbs

General format verbs include %v for the default format, %T for the type, and %% for a literal percent. Integer verbs include %d for decimal, %b for binary, %x for hexadecimal. Floating point verbs include %f for decimal and %e for scientific notation.

## Scanning

Scan functions read formatted input from various sources. Scan reads from standard input, Scanf reads with a format string, and Scanln reads until a newline. Each has a corresponding version for strings and io.Reader inputs.`,
			metaJSON:    `{"description":"Package fmt implements formatted I/O with printf and scanf-like functions for Go values.","canonical":"https://go.dev/pkg/fmt/","language":"en"}`,
			structJSON:  `{"openGraph":{"og:title":"Package fmt","og:description":"Formatted I/O in Go.","og:type":"article"},"metaTags":{"keywords":"Go, fmt, printf, scanning, formatting, I/O"}}`,
			wordCount: 141,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/pkg/net/http/",
			title: "Package net/http",
			content: `# Package net/http

Package net/http provides HTTP client and server implementations for building web applications in Go.

## HTTP Server

Create an HTTP server using the DefaultServeMux or a custom multiplexer. Register handlers with Handle or HandleFunc. Each handler receives an http.ResponseWriter and an http.Request. Start the server with ListenAndServe.

## HTTP Client

The http.Client type provides methods for making HTTP requests. Use Get, Post, and Do methods to send requests. Configure timeouts, transport settings, and redirect policies on the client for fine-grained control.

## Middleware

Go HTTP handlers can be composed using middleware patterns. A middleware is a function that takes and returns an http.Handler. Common middleware includes logging, authentication, rate limiting, and request tracking. The standard library supports middleware through the Handler interface.`,
			metaJSON:    `{"description":"Package net/http provides HTTP client and server implementations for Go web applications.","canonical":"https://go.dev/pkg/net/http/","language":"en"}`,
			structJSON:  `{"jsonLd":[{"@context":"https://schema.org","@type":"TechArticle","name":"Package net/http","description":"HTTP client and server in Go.","author":{"@type":"Organization","name":"Go Authors"}}],"openGraph":{"og:title":"Package net/http","og:description":"HTTP client and server implementations.","og:type":"article"},"twitterCards":{"twitter:card":"summary","twitter:title":"Package net/http"},"metaTags":{"keywords":"Go, HTTP, server, client, web, router, middleware"}}`,
			wordCount: 146,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/pkg/strings/",
			title: "Package strings",
			content: `# Package strings

Package strings implements simple functions to manipulate UTF-8 encoded strings in Go.

## Searching

The Contains function checks if a substring exists within a string. Index returns the position of a substring. HasPrefix and HasSuffix check for leading and trailing substrings. Count returns the number of non-overlapping instances.

## Manipulation

Split divides a string into substrings separated by a delimiter. Join concatenates elements of a slice into a single string. Replace substitutes occurrences of a substring. Trim removes leading and trailing characters. ToUpper and ToLower change case.

## Building

The Builder type efficiently constructs strings through repeated concatenation. It minimizes memory copying by maintaining an internal buffer. Use WriteString to append strings and String to retrieve the result. Builder is preferred over + concatenation in loops.`,
			metaJSON:    `{"description":"Package strings provides simple functions for manipulating UTF-8 encoded strings in Go.","canonical":"https://go.dev/pkg/strings/","language":"en"}`,
			structJSON:  `{"metaTags":{"keywords":"Go, strings, search, manipulation, builder, UTF-8"}}`,
			wordCount: 133,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/pkg/time/",
			title: "Package time",
			content: `# Package time

Package time provides functionality for measuring and displaying time in Go programs.

## Current Time

Use time.Now to get the current local time. The Time type represents an instant in time with nanosecond precision. Time values can be compared, formatted, and converted between time zones.

## Formatting and Parsing

Go uses a reference time for formatting: Mon Jan 2 15:04:05 MST 2006. Format converts a Time to a string using the reference layout. Parse converts a string to a Time. The package provides predefined layouts for common formats.

## Durations

Duration represents elapsed time between two instants. Use functions like Add, Sub, and Since to work with durations. Sleep pauses execution for a given duration. Ticker and Timer provide periodic and one-shot event notification.`,
			metaJSON:    `{"description":"Package time provides time measurement, display, formatting, and duration functionality for Go programs.","canonical":"https://go.dev/pkg/time/","language":"en"}`,
			structJSON:  `{"openGraph":{"og:title":"Package time","og:description":"Time measurement and display in Go.","og:type":"article"},"metaTags":{"keywords":"Go, time, duration, formatting, parsing, timer"}}`,
			wordCount: 134,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/pkg/encoding/json/",
			title: "Package encoding/json",
			content: `# Package encoding/json

Package encoding/json implements encoding and decoding of JSON data for Go programs.

## Marshaling

The Marshal function converts a Go value to JSON. MarshalIndent produces pretty-printed JSON. Both functions work with any Go type that has exported fields. Use struct tags to control JSON field names.

## Unmarshaling

The Unmarshal function parses JSON data into Go values. It uses reflection to map JSON fields to struct fields. The decoder handles JSON types: objects map to structs or maps, arrays to slices, strings to string, numbers to float64.

## Streaming

The Encoder and Decoder types provide streaming JSON processing. Use NewEncoder to write JSON directly to an io.Writer. Use NewDecoder to read JSON from an io.Reader. Streaming is efficient for large datasets as it avoids loading everything into memory.`,
			metaJSON:    `{"description":"Package encoding/json implements JSON encoding and decoding for Go programs with marshal, unmarshal, and streaming.","canonical":"https://go.dev/pkg/encoding/json/","language":"en"}`,
			structJSON:  `{"jsonLd":[{"@context":"https://schema.org","@type":"TechArticle","name":"Package encoding/json","description":"JSON encoding and decoding in Go.","author":{"@type":"Organization","name":"Go Authors"}}],"metaTags":{"keywords":"Go, JSON, marshal, unmarshal, encoding, decoding, streaming"}}`,
			wordCount: 138,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/pkg/sync/",
			title: "Package sync",
			content: `# Package sync

Package sync provides basic synchronization primitives for concurrent Go programs.

## Mutex

A Mutex is a mutual exclusion lock. Lock acquires the lock, blocking until it is available. Unlock releases the lock. Mutexes protect shared data from concurrent access. Use defer to ensure Unlock is called even if a panic occurs.

## WaitGroup

A WaitGroup waits for a collection of goroutines to finish. Add sets the number of goroutines to wait for. Done decrements the counter, typically called at the end of each goroutine. Wait blocks until the counter reaches zero.

## Once

Once ensures a function is executed only once, even across multiple goroutines. It is useful for one-time initialization like setting up shared resources. The Do method takes a function and ensures it runs exactly once.`,
			metaJSON:    `{"description":"Package sync provides basic synchronization primitives including Mutex, WaitGroup, and Once for concurrent Go programs.","canonical":"https://go.dev/pkg/sync/","language":"en"}`,
			structJSON:  `{"openGraph":{"og:title":"Package sync","og:description":"Synchronization primitives for Go.","og:type":"article"},"metaTags":{"keywords":"Go, sync, mutex, waitgroup, once, concurrency, synchronization"}}`,
			wordCount: 127,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/blog/go1.22",
			title: "Go 1.22 Release Notes",
			content: `# Go 1.22 Release Notes

Go 1.22 introduces significant improvements to the language, standard library, and toolchain.

## Language Changes

The loop variable in for loops has been scoped per iteration, fixing a long-standing issue with goroutine closures. Integer range support has been added to the range clause. Enhanced routing patterns in the net/http package allow method-based routing.

## Standard Library Additions

The new math/rand/v2 package offers a cleaner API and better performance. The slices and maps packages provide generic operations on slices and maps. The log/slog package adds structured logging support to the standard library.

## Performance

Go 1.22 includes improvements to the garbage collector that reduce latency spikes. The compiler generates more efficient code for common patterns. Profile-guided optimization continues to improve with better PGO support.`,
			metaJSON:    `{"description":"Go 1.22 release notes covering language changes, standard library additions, and performance improvements.","canonical":"https://go.dev/blog/go1.22","language":"en"}`,
			structJSON:  `{"jsonLd":[{"@context":"https://schema.org","@type":"BlogPosting","name":"Go 1.22 Release Notes","description":"Go 1.22 release highlights.","author":{"@type":"Organization","name":"Go Team"},"datePublished":"2024-02-01"}],"openGraph":{"og:title":"Go 1.22 Release Notes","og:description":"Go 1.22 release highlights.","og:type":"article"},"twitterCards":{"twitter:card":"summary","twitter:title":"Go 1.22 Release Notes"},"metaTags":{"keywords":"Go, 1.22, release, notes, features, improvements"}}`,
			wordCount: 140,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/blog/generics",
			title: "An Introduction to Go Generics",
			content: `# An Introduction to Go Generics

This blog post introduces generics in Go, a feature added in Go 1.18 that enables writing type-safe, reusable code.

## Why Generics

Before generics, Go programmers had to use interface{} for generic data structures, losing type safety. Generics allow writing functions and types that work with any type while maintaining compile-time type checking.

## Type Inference

Go can often infer type arguments from function arguments, reducing verbosity. When type inference is not possible, type arguments can be specified explicitly. The compiler checks type constraint satisfaction at compile time.

## Adoption

Generics are being adopted across the Go ecosystem. The standard library includes generic functions in the slices, maps, and sync packages. Popular third-party libraries are adding generic APIs for better type safety and developer experience.`,
			metaJSON:    `{"description":"An introduction to Go generics covering type parameters, constraints, and practical usage patterns.","canonical":"https://go.dev/blog/generics","language":"en"}`,
			structJSON:  `{"openGraph":{"og:title":"An Introduction to Go Generics","og:description":"Introduction to Go generics.","og:type":"article"},"metaTags":{"keywords":"Go, generics, type parameters, constraints, introduction, blog"}}`,
			wordCount: 132,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/blog/error-handling",
			title: "Error Handling in Go",
			content: `# Error Handling in Go

This post explores Go's approach to error handling and the best practices that have emerged in the Go community.

## Error Values

Go uses explicit error returns rather than exceptions. Functions that can fail return an error as their last return value. Callers check the error immediately using if statements. This explicit style makes error paths visible in the code.

## Error Wrapping

Go 1.13 introduced error wrapping with the %w verb in fmt.Errorf. Wrapped errors can be unwrapped for inspection using errors.Is and errors.As. This creates error chains that preserve context while allowing programmatic inspection.

## Best Practices

Handle errors where they occur. Return early when errors are encountered. Use sentinel errors for expected failure conditions. Define custom error types for additional context. Never ignore errors unless you have a specific reason and document it.`,
			metaJSON:    `{"description":"Best practices for error handling in Go, covering error values, wrapping, sentinel errors, and custom error types.","canonical":"https://go.dev/blog/error-handling","language":"en"}`,
			structJSON:  `{"metaTags":{"keywords":"Go, error handling, errors, wrapping, best practices, blog"}}`,
			wordCount: 134,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/blog/survey2023",
			title: "Go Developer Survey 2023 Results",
			content: `# Go Developer Survey 2023 Results

The annual Go Developer Survey provides insights into how the Go community uses the language and what improvements they want to see.

## Adoption Trends

Go adoption continues to grow across industries, with particular strength in cloud infrastructure, microservices, and DevOps tools. Most respondents use Go at work, and satisfaction ratings remain high. Developers appreciate Go's simplicity, performance, and deployment ease.

## Development Practices

Most Go developers use modules for dependency management and VS Code as their primary editor. The Go toolchain is widely used for formatting, testing, and building. Containerized deployment is the most common production deployment method.

## Community Priorities

The community's top priorities include improved generics support, better error handling, and faster compilation. Developers also want improvements to the standard library, particularly for HTTP routing and structured logging.`,
			metaJSON:    `{"description":"Results from the annual Go Developer Survey showing adoption trends, development practices, and community priorities.","canonical":"https://go.dev/blog/survey2023","language":"en"}`,
			structJSON:  `{"openGraph":{"og:title":"Go Developer Survey 2023","og:description":"Results from the annual Go Developer Survey.","og:type":"article"},"twitterCards":{"twitter:card":"summary_large_image","twitter:title":"Go Developer Survey 2023"},"metaTags":{"keywords":"Go, survey, developer, community, trends, 2023"}}`,
			wordCount: 136,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/blog/wspr",
			title: "Go Modules: v2 and Beyond",
			content: `# Go Modules: v2 and Beyond

This post explains how to publish and consume Go module versions beyond v1, including incompatible API changes.

## Versioning Strategy

Go modules follow semantic versioning. Major version changes are indicated by incrementing the major version number. For v2 and higher, the module path includes the major version suffix like /v2 in the module path.

## Migration

To upgrade a module to v2, create a new major version directory or branch. Update the module declaration to include the version suffix. Import paths change to include the version suffix. Existing v1 consumers continue to work unchanged.

## Best Practices

Avoid breaking changes when possible. When breaking changes are necessary, plan the migration carefully and document the changes clearly. Provide migration guides and compatibility shims for existing users where practical.`,
			metaJSON:    `{"description":"Guide to publishing and consuming Go module versions beyond v1, including major version upgrades.","canonical":"https://go.dev/blog/wspr","language":"en"}`,
			structJSON:  `{"metaTags":{"keywords":"Go, modules, v2, versioning, semantic, migration, best practices"}}`,
			wordCount: 128,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/play/",
			title: "Go Playground",
			content: `# Go Playground

The Go Playground provides a web interface for writing, running, and sharing Go code snippets.

## Features

The playground runs Go programs in a sandboxed environment. It supports the full Go standard library with limitations on network access and file system operations. Programs can be shared via unique URLs generated for each snippet.

## Limitations

The playground runs in a restricted environment. Network access is limited to the Go standard library's testing infrastructure. File system operations are confined to a temporary directory. Execution time is limited to prevent abuse.

## Integration

The playground can be embedded in web pages using an iframe. Many Go documentation pages include runnable playground examples. The playground backend is open source and can be self-hosted for internal use.`,
			metaJSON:    `{"description":"The Go Playground is a web service for writing, running, and sharing Go code snippets online.","canonical":"https://go.dev/play/","language":"en"}`,
			structJSON:  `{"openGraph":{"og:title":"Go Playground","og:description":"Write, run, and share Go code online.","og:type":"website"},"metaTags":{"keywords":"Go, playground, code, share, run, online"}}`,
			wordCount: 126,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/about/",
			title: "About Go",
			content: `# About Go

Go is an open-source programming language that makes it easy to build simple, reliable, and efficient software.

## History

Go was created at Google in 2007 by Robert Griesemer, Rob Pike, and Ken Thompson. It was publicly announced in 2009 and version 1.0 was released in 2012. Go has grown rapidly and is now used by companies worldwide for production systems.

## Design Principles

Go prioritizes simplicity, readability, and productivity. The language has a small feature set that is easy to learn. Go programs compile quickly and deploy as single static binaries. The garbage collector is designed for low-latency applications.

## Community

Go has a welcoming and active community. The Go project accepts contributions through the open-source repository. Community resources include the official blog, mailing lists, Slack workspace, and user groups worldwide.`,
			metaJSON:    `{"description":"About the Go programming language: history, design principles, and community information.","canonical":"https://go.dev/about/","language":"en"}`,
			structJSON:  `{"jsonLd":[{"@context":"https://schema.org","@type":"Organization","name":"Go Programming Language","description":"An open-source programming language for building simple, reliable, and efficient software.","url":"https://go.dev"}],"metaTags":{"keywords":"Go, about, history, design, community, open source"}}`,
			wordCount: 139,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/security/",
			title: "Go Security",
			content: `# Go Security

Go is designed with security as a fundamental consideration, from memory safety to supply chain security.

## Memory Safety

Go's type system and garbage collector prevent common memory safety vulnerabilities like buffer overflows and use-after-free. The compiler enforces type safety at compile time. The runtime includes bounds checking on slice and array access.

## Supply Chain Security

The Go module system includes cryptographic checksums and verification. The checksum database provides a trusted source of module hashes. Module proxies can enforce security policies for your organization's dependencies.

## Vulnerability Management

The Go team maintains a vulnerability database and the govulncheck tool for scanning dependencies. The standard library is regularly audited for security issues. Security patches are backported to supported Go versions.`,
			metaJSON:    `{"description":"Go language security features including memory safety, supply chain security, and vulnerability management.","canonical":"https://go.dev/security/","language":"en"}`,
			structJSON:  `{"metaTags":{"keywords":"Go, security, memory safety, supply chain, vulnerability, cryptography"}}`,
			wordCount: 136,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/learn/",
			title: "Learn Go",
			content: `# Learn Go

This page curates the best resources for learning the Go programming language, from beginner to advanced.

## Interactive Tutorials

The Go tour provides an interactive introduction to Go programming. It runs entirely in the browser with no installation required. Complete the tour to learn the fundamentals of Go syntax, data structures, and concurrency.

## Books and Courses

Several excellent books cover Go programming in depth. The Go Programming Language by Donovan and Kernighan is the authoritative text. Online courses from universities and platforms provide structured learning paths for developers at all levels.

## Community Resources

The Go community produces a wealth of learning resources including blog posts, video tutorials, and open-source projects. Join the Go community forums to ask questions and share your learning journey with other developers.`,
			metaJSON:    `{"description":"Curated resources for learning Go programming including interactive tutorials, books, courses, and community resources.","canonical":"https://go.dev/learn/","language":"en"}`,
			structJSON:  `{"openGraph":{"og:title":"Learn Go","og:description":"Resources for learning Go programming.","og:type":"article"},"metaTags":{"keywords":"Go, learn, tutorials, courses, books, resources"}}`,
			wordCount: 131,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/doc/tutorial/workspaces",
			title: "Go Workspaces",
			content: `# Go Workspaces

Go workspaces allow you to work on multiple modules simultaneously, making it easier to develop and test interrelated packages.

## When to Use Workspaces

Workspaces are useful when you are developing multiple modules that depend on each other. Instead of publishing changes to test them, you can use a workspace to work with local versions of your dependencies.

## Setting Up

Create a go.work file that lists the modules in your workspace. Use the use directive to add local module directories. The replace directive in go.mod can also redirect dependencies, but workspaces provide a cleaner approach for multi-module development.

## Workflow

With a workspace, go commands like go build and go test use the local module versions. Changes in one module are immediately available to dependent modules. When development is complete, publish the modules and remove the workspace.`,
			metaJSON:    `{"description":"Go workspaces enable working on multiple modules simultaneously for easier development of interrelated packages.","canonical":"https://go.dev/doc/tutorial/workspaces","language":"en"}`,
			structJSON:  `{"metaTags":{"keywords":"Go, workspaces, modules, multi-module, development, go.work"}}`,
			wordCount: 133,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/doc/go1.21",
			title: "Go 1.21 Release Notes",
			content: `# Go 1.21 Release Notes

Go 1.21 introduces improvements to the language, standard library, and tooling with a focus on toolchain management.

## Toolchain

Go 1.21 introduces automatic toolchain management. When a go.mod file specifies a Go version that is not installed, the go command automatically downloads the appropriate toolchain. This simplifies development across projects using different Go versions.

## Language Changes

The new built-in functions min, max, and clear are now available. The slices package provides efficient generic operations. The log/slog package standardizes structured logging. The cmp package provides ordered comparison utilities.

## Portability

Go 1.21 improves WebAssembly support with better integration with JavaScript environments. The WASI preview 1 target has been stabilized. Cross-compilation continues to be a first-class feature with support for many platform combinations.`,
			metaJSON:    `{"description":"Go 1.21 release notes covering toolchain management, language changes, and portability improvements.","canonical":"https://go.dev/doc/go1.21","language":"en"}`,
			structJSON:  `{"openGraph":{"og:title":"Go 1.21 Release Notes","og:description":"Go 1.21 release highlights.","og:type":"article"},"metaTags":{"keywords":"Go, 1.21, release, toolchain, WebAssembly, structured logging"}}`,
			wordCount: 137,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/pkg/testing/",
			title: "Package testing",
			content: `# Package testing

Package testing provides support for automated testing of Go packages, including unit tests, benchmarks, and fuzzing.

## Unit Tests

Write test functions with the signature 'func TestXxx(t *testing.T)'. Tests are discovered by the go test command. Use the Error and Fatal methods to report failures. Table-driven tests are a common pattern for testing multiple cases.

## Benchmarks

Benchmark functions have the signature 'func BenchmarkXxx(b *testing.B)'. The b.N field specifies the number of iterations. Run benchmarks with 'go test -bench'. The benchmarking framework measures execution time and allocs per operation.

## Fuzzing

Go 1.18 introduced fuzz testing with the 'func FuzzXxx(f *testing.F)' signature. Add seed corpus entries and implement fuzz logic. Run fuzzing with 'go test -fuzz'. The fuzzer automatically discovers inputs that trigger failures.`,
			metaJSON:    `{"description":"Package testing provides support for unit tests, benchmarks, and fuzzing in Go packages.","canonical":"https://go.dev/pkg/testing/","language":"en"}`,
			structJSON:  `{"jsonLd":[{"@context":"https://schema.org","@type":"TechArticle","name":"Package testing","description":"Testing support for Go packages.","author":{"@type":"Organization","name":"Go Authors"}}],"metaTags":{"keywords":"Go, testing, benchmarks, fuzzing, unit tests, TDD"}}`,
			wordCount: 140,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/doc/tutorial/database-access",
			title: "Accessing a Database in Go",
			content: `# Accessing a Database in Go

This tutorial demonstrates how to access relational databases from Go programs using the database/sql package.

## Database Drivers

Go's database/sql package provides a generic interface for SQL databases. Specific database drivers implement the underlying protocol. Popular drivers exist for PostgreSQL, MySQL, SQLite, and other databases. Import the driver with a blank identifier import.

## Querying

Use db.Query to execute SELECT queries and return rows. Scan row results into Go variables. Use db.QueryRow for queries that return a single row. Prepared statements improve performance for repeated queries and prevent SQL injection.

## Transactions

Use db.Begin to start a transaction. Commit or Rollback to finalize. Transactions ensure atomicity when executing multiple operations. Use defer to handle rollback in case of errors.`,
			metaJSON:    `{"description":"Learn how to access SQL databases from Go using the database/sql package with queries, prepared statements, and transactions.","canonical":"https://go.dev/doc/tutorial/database-access","language":"en"}`,
			structJSON:  `{"metaTags":{"keywords":"Go, database, SQL, PostgreSQL, MySQL, queries, transactions, tutorial"}}`,
			wordCount: 129,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/doc/tutorial/web-service",
			title: "Developing a RESTful Web Service in Go",
			content: `# Developing a RESTful Web Service in Go

This tutorial covers building a RESTful web service using the standard library's net/http package without external frameworks.

## Handler Functions

HTTP handlers implement the http.Handler interface. Define handler functions that accept http.ResponseWriter and http.Request. Register handlers with the default mux using http.HandleFunc. Each handler processes requests for a specific URL pattern.

## JSON Responses

Use encoding/json to marshal Go structs to JSON for API responses. Set the Content-Type header to application/json. Write the JSON bytes to the response writer. Handle errors gracefully and return appropriate HTTP status codes.

## Route Parameters

The default mux supports path-based routing but not path parameters directly. Use query parameters for optional inputs. For complex routing needs, consider using a third-party router or extracting parameters from URL paths manually.`,
			metaJSON:    `{"description":"Build a RESTful web service using Go's standard library net/http package without external frameworks.","canonical":"https://go.dev/doc/tutorial/web-service","language":"en"}`,
			structJSON:  `{"openGraph":{"og:title":"Developing a RESTful Web Service in Go","og:description":"Build a RESTful web service using the standard library.","og:type":"article"},"metaTags":{"keywords":"Go, REST, web service, HTTP, JSON, standard library"}}`,
			wordCount: 132,
			chunkCount: 3,
		},
		{
			url: "https://go.dev/pkg/io/",
			title: "Package io",
			content: `# Package io

Package io provides basic interfaces for I/O operations in Go, serving as the foundation for the standard library's I/O abstractions.

## Reader and Writer

The io.Reader interface represents a source of data that can be read. The io.Writer interface represents a destination for data. These interfaces are implemented by files, network connections, buffers, and many other types throughout the standard library.

## Utility Functions

The package provides utility functions like Copy, ReadAll, and WriteString. Copy transfers data from a Reader to a Writer efficiently. ReadAll reads all data from a Reader until EOF. WriteString writes a string to a Writer.

## Composing Interfaces

I/O interfaces can be composed to create richer abstractions. io.ReadWriter combines reading and writing. io.ReadCloser adds Close to Reader. io.ReadSeeker adds Seek to Reader. These composed interfaces are used throughout the standard library.`,
			metaJSON:    `{"description":"Package io provides basic I/O interfaces including Reader, Writer, and utility functions for Go programs.","canonical":"https://go.dev/pkg/io/","language":"en"}`,
			structJSON:  `{"metaTags":{"keywords":"Go, I/O, reader, writer, interfaces, streams, copy"}}`,
			wordCount: 132,
			chunkCount: 3,
		},
	}

	// Build records with timestamps
	headings := []string{"Overview", "Details", "Usage"}
	for i, d := range docs {
		ts := now.Add(-time.Duration(len(docs)-i) * 30 * time.Minute)

		set.Pages = append(set.Pages, PageRecord{
			URL:        d.url,
			Title:      d.title,
			LinksFound: 5 + (i * 3) % 20,
			CrawledAt:  ts,
		})

		set.Documents = append(set.Documents, DocRecord{
			URL:            d.url,
			Title:          d.title,
			CrawlTimestamp: ts,
			WordCount:      d.wordCount,
			ChunkCount:     d.chunkCount,
			Content:        d.content,
			MetadataJSON:   d.metaJSON,
			StructuredJSON: d.structJSON,
		})

		for ci := 0; ci < d.chunkCount; ci++ {
			h := headings[ci]
			if ci >= len(headings) {
				h = "Section"
			}
			chunkWords := d.wordCount / d.chunkCount
			if chunkWords < 10 {
				chunkWords = 10
			}
			set.Chunks = append(set.Chunks, ChunkRecord{
				URL:            d.url,
				Title:          d.title,
				CrawlTimestamp: ts,
				ChunkID:        ci + 1,
				Heading:        h,
				Content:        d.content,
				WordCount:      chunkWords,
			})
		}
	}

	return set
}
