# Check — Skill Identity Platform

> Trust infrastructure for engineering hiring. Not a coding test. A behavioral signal layer.

## What is this?

**Check** replaces resume-based hiring with simulation-based skill verification. Candidates work inside controlled, production-like repositories. The platform observes *how* engineers work, not just *what* they produce.

## Architecture

```
Layer 1: Secure Simulation Execution Engine     → /packages/execution-engine
Layer 2: Telemetry Capture System               → /packages/telemetry
Layer 3: Deterministic Metrics Engine           → /packages/metrics
Layer 4: AI Qualitative Evaluation Layer        → /apps/api (async worker)
Layer 5: Weighted Scoring Engine                → /apps/api (scoring module)
Layer 6: Candidate Workspace UI                 → /apps/web (workspace route)
Layer 7: Company Dashboard UI                   → /apps/web (dashboard route)
```

## Monorepo Structure

```
check-platform/
├── apps/
│   ├── web/          # Next.js 15 — Candidate workspace + Company dashboard
│   └── api/          # NestJS — Core API, scoring engine, AI evaluation
├── packages/
│   ├── execution-engine/   # Docker orchestration, container lifecycle
│   ├── telemetry/          # Telemetry schema, event types, ingestion
│   └── metrics/            # Deterministic metric calculators (role-agnostic)
├── simulations/
│   └── qa-track/           # Phase 1: QA Integrated Simulation repository
├── docker/
│   ├── workspace.Dockerfile
│   └── api.Dockerfile
└── docker-compose.yml
```

## Phase 1: QA Simulation

The initial track evaluates QA engineers via a controlled simulation that includes:

- Broken REST API endpoint (500 on valid edge case)
- UI rendering bug (React state issue)
- Failing Playwright test suite (intentional flakiness + missing assertions)
- CI-style terminal log output

Candidates must debug, stabilize, and expand coverage. Every keystroke, terminal command, file change, and test run is captured.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, TypeScript, TailwindCSS, ShadCN UI, Monaco Editor, Recharts |
| Backend | NestJS, TypeScript, PostgreSQL, Redis |
| Execution | Docker (per-candidate isolated containers), no-outbound-internet |
| Telemetry | WebSocket streaming, Redis Pub/Sub, PostgreSQL time-series |
| AI Layer | OpenAI / Anthropic — structured JSON output only, no numeric scoring |

## Guiding Principles

- **Signal > Features**
- **Behavior > Output**
- **Telemetry > Cosmetics**
- **Infrastructure > Hype**
- **Integrity > Speed**
