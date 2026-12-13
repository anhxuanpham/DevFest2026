# Snack Quest (DevFest 2026)

> Bài lab của DevFest 2026 — **Unlock the Agentic Era – Mở khóa kỷ nguyên AI Agent**

A cozy kawaii café web app that helps people choose a snack, built with Node.js 22+, Express, and plain HTML/CSS/JS.

## Features

- 9 immutable snack & drink items (3 Savory, 3 Sweet, 3 Drinks) with locally bundled food photos
- `GET /get` JSON API with category counts and optional `?category=` filtering (`400` on invalid category)
- Chizu the expressive cheese mascot, pastel café palette, rounded cards, and confetti **Surprise Me!** picker
- No database, no login, and no runtime AI API

## Local Development

```bash
npm install
npm start
# Open http://localhost:3000
```

## Tests

```bash
npm test
```

## Deploy to Google Cloud Run

```bash
gcloud run deploy snack-quest \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated
```
