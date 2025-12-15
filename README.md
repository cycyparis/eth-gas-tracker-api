# Ethereum Gas Tracker API

Production-ready REST API (Node.js + Express + TypeScript) that exposes live Ethereum gas prices with caching, rate limiting, logging, and mock 24h history. Includes Docker support, Swagger docs, and a Postman collection for quick testing.

## Tech Stack
- ![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?logo=node.js)
- ![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express)
- ![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)
- ![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker)

## Endpoints

### GET `/api/health`
- Method: GET
- Description: Health check
- Response:
```
{ "status": "ok", "timestamp": 1699999999999 }
```
- cURL: `curl -s http://localhost:3000/api/health`

### GET `/api/gas`
- Method: GET
- Description: Current gas prices (fetched from Etherscan) cached for 30s
- Response format:
```
{
  "timestamp": 1234567890,
  "prices": {
    "slow": { "gwei": 20, "usd": 1.2, "time": "~5min" },
    "standard": { "gwei": 25, "usd": 1.5, "time": "~3min" },
    "fast": { "gwei": 30, "usd": 1.8, "time": "~1min" },
    "instant": { "gwei": 40, "usd": 2.4, "time": "~15sec" }
  }
}
```
- Example response (real structure, mock numbers):
```
{
  "timestamp": 1700000000000,
  "prices": {
    "slow": { "gwei": 17, "usd": 1.2, "time": "~5min" },
    "standard": { "gwei": 21, "usd": 1.5, "time": "~3min" },
    "fast": { "gwei": 28, "usd": 1.9, "time": "~1min" },
    "instant": { "gwei": 34, "usd": 2.3, "time": "~15sec" }
  }
}
```
- cURL: `curl -s http://localhost:3000/api/gas`

### GET `/api/gas/history`
- Method: GET
- Description: Mock 24h gas price history derived from the latest values
- Response: `[{ timestamp, prices: { slow|standard|fast|instant } }, ...]`
- cURL: `curl -s http://localhost:3000/api/gas/history`

### Swagger / OpenAPI UI
- Visit: `http://localhost:3000/api/docs`

## Rate Limiting
- 100 requests per 15 minutes per IP (HTTP 429 when exceeded).

## Environment Variables
- `PORT` - server port (default 3000)
- `ETHERSCAN_API_KEY` - required Etherscan API key
- `ETHERSCAN_API_URL` - base URL for Etherscan (default `https://api.etherscan.io/api`)

Copy `.env.example` to `.env` and populate the key:
```
cp .env.example .env
```

## Installation & Setup
1) Install dependencies
```
npm install
```
2) Create environment file
```
cp .env.example .env
# add ETHERSCAN_API_KEY to .env
```
3) Run in development
```
npm run dev
```
4) Build & start (production)
```
npm run build && npm start
```

## Docker
```
docker build -t eth-gas-tracker .
docker run -p 3000:3000 --env-file .env eth-gas-tracker
```

## Deployment (Railway / Render)
- Set environment variable `ETHERSCAN_API_KEY`
- Use `npm run build` then `npm start` as the start command
- Expose port `3000` (or your chosen `PORT`)
- Optional health check: `/api/health`

## Postman
- Import `postman_collection.json` and set `baseUrl` (default `http://localhost:3000`).

## Testing
- No automated tests included. Add your preferred test runner (e.g., Jest) for integration and contract tests against the endpoints.

## License
- MIT

