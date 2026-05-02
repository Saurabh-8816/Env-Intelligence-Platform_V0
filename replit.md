# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### env-intelligence-platform (React + Vite, previewPath: `/`)
A professional, interactive system architecture diagram for the **Environmental Intelligence Platform** final year engineering project.

- Renders all 5 architecture layers: Data Sources → ML Training Pipeline → Deployment & AI Services → Frontend → User Interaction
- Shows the complete ML pipeline: Data Collection → Preprocessing → Feature Engineering → Train/Test Split → Model Training → Evaluation → Model Registry
- Includes NLP/RAG sub-pipeline: PDF Extractor → Text Chunking → Embedding Generator → Vector DB → LLM Response Generator
- Blue/green environmental color theme, white background, presentation-ready
- Training pipeline vs. inference pipeline clearly separated in a summary bar at the bottom

### api-server (Express 5, previewPath: `/api`)
Shared REST API backend. Currently has a health check endpoint only.

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
