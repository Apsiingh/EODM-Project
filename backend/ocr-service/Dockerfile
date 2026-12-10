FROM golang:1.22-alpine AS builder
WORKDIR /build
RUN apk add --no-cache git
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o ocr-service ./cmd/...

FROM alpine:3.19
RUN apk add --no-cache tesseract-ocr tesseract-ocr-data-eng ca-certificates
WORKDIR /app
COPY --from=builder /build/ocr-service .
EXPOSE 8085
ENTRYPOINT ["./ocr-service"]
