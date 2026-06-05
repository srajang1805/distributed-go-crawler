FROM golang:1.26 AS builder

WORKDIR /build

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux go build -o crawler .

FROM alpine:3.21

RUN apk add --no-cache ca-certificates tzdata

WORKDIR /app

COPY --from=builder /build/crawler .

# Storage mode: "json" or "postgres" (default: auto-detect)
ENV STORAGE_MODE=
# PostgreSQL connection (only needed when using postgres mode)
ENV POSTGRES_HOST=localhost
ENV POSTGRES_PORT=5432
ENV POSTGRES_USER=postgres
ENV POSTGRES_DB=crawler

ENTRYPOINT ["./crawler"]
