## Notification App Backend

Simple backend + simple UI for Stage 1.

### What It Does

- Fetches protected notifications from the evaluation API.
- Computes top unread notifications using priority:
	- Placement > Result > Event
	- Recency tie-breaker (latest first)
- Exposes API:
	- `GET /api/top-notifications?limit=10`
- Serves UI at:
	- `GET /`

### Setup

1. Copy `.env.example` to `.env`
2. Fill credentials in `.env`
3. Install deps and run

```bash
npm install
npm start
```

Open: `http://localhost:4000`
