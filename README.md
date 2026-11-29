# V-Portal

Personal VTuber portal built with React, Vite, and the PersonalHub Flask API.

## Development

```bash
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Backend connection

The Vite development server proxies requests from `/api` to the PersonalHub Flask server at `http://localhost:5000`.

Start the Flask application separately before using API-backed pages.

## Available pages

- Dashboard
- VTuber list
- Favorites
- Videos and streams (placeholder)
- Settings (placeholder)
