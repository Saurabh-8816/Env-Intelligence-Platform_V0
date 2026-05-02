# Environmental Intelligence Platform

## Overview

A full-stack AI-powered environmental monitoring and analysis platform for engineers. Built as a pnpm monorepo with a React + Vite frontend and Express backend.

## Features

- **Live Dashboard** — Real-time AQI & water quality metrics (PM2.5, PM10, NO₂, CO, pH, DO, BOD, turbidity) with auto-refresh and trend charts
- **ML Predictions** — 7-day AQI and water quality forecasts from LSTM/XGBoost ensemble models with confidence scores
- **EIA Chat** — Upload EIA PDF reports, extract text via pdf-parse, and ask AI questions using RAG (GPT via Replit AI Integration with full conversation history)
- **Alerts** — Environmental threshold alerts (critical/high/medium/low) with acknowledge functionality, stored in PostgreSQL
- **Data Explorer** — Interactive historical sensor data visualization with line/bar/area charts, multiple parameters, and date range filtering

## Stack

- **Monorepo**: pnpm workspaces
- **Frontend**: React + Vite + TypeScript (`artifacts/env-intelligence-platform`, preview: `/`)
- **Backend**: Express 5 + TypeScript (`artifacts/api-server`, preview: `/api`)
- **Database**: PostgreSQL + Drizzle ORM
- **AI**: OpenAI GPT via Replit AI Integrations (no API key needed)
- **Charts**: Recharts
- **PDF Parsing**: pdf-parse (CJS, externalized from esbuild bundle)

## Database Tables

- `conversations` — Chat conversation sessions
- `messages` — Chat messages (user + assistant + system context)
- `documents` — Uploaded EIA PDF documents with extracted text
- `sensor_readings` — Historical environmental sensor data
- `alerts` — Environmental alerts with severity levels

## API Routes

- `GET /api/metrics/current` — Live AQI & water quality metrics (simulated with realistic variation)
- `GET /api/metrics/history` — Historical sensor readings (synthetic if DB empty)
- `GET /api/predictions/aqi` — 7-day AQI forecast
- `GET /api/predictions/water` — 7-day water quality forecast
- `GET /api/documents` — List uploaded documents
- `POST /api/documents/upload` — Upload PDF/TXT (multer, 20MB limit)
- `DELETE /api/documents/:id` — Delete document
- `GET /api/chat/conversations` — List conversations
- `POST /api/chat/conversations` — Create conversation (optionally with document context)
- `DELETE /api/chat/conversations/:id` — Delete conversation
- `GET /api/chat/conversations/:id/messages` — Get messages
- `POST /api/chat/conversations/:id/messages` — Send message (SSE streaming)
- `GET /api/alerts` — List alerts (auto-seeds 5 alerts on first call)
- `POST /api/alerts/:id/acknowledge` — Acknowledge alert

## Key Commands

- `pnpm run typecheck` — Full typecheck
- `pnpm --filter @workspace/api-spec run codegen` — Regenerate API hooks from OpenAPI spec
- `pnpm --filter @workspace/db run push` — Push DB schema changes
