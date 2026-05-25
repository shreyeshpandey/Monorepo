# Skill Identity Platform - System Architecture

This document defines the core architecture, data schemas, and API contracts for the Skill Identity Platform. 

## 1. Execution Engine Architecture (Layer 1)

The Execution Engine is responsible for spinning up secure, isolated candidate workspace environments, injecting the simulation tracks, and capturing telemetry logic.

### 1.1 Docker Orchestration
- **Container Isolation:** Each candidate session receives a dedicated Docker container running on a secure overlay network with **disabled outbound internet access** (unless explicitly required by the simulation track).
- **Resource Constraints:**
  - CPU: Cap at `1.0` cores per container.
  - Memory: Cap at `1.5GB` RAM per container.
  - Disk: Temporary `tmpfs` mounts for `/tmp` to prevent disk exhaustion.
- **Base Images:**
  - Node.js API track: `node:20-alpine`
  - Python Data track: `python:3.11-slim`
  - QA Playwright track: `mcr.microsoft.com/playwright:v1.40.0-jammy`

### 1.2 Interactive Hooks
- **Terminal Emulator (WebSocket):** The NestJS backend establishes a reverse WebSocket proxy (`/api/proxy/terminal`) to the active container's TTY instance using `node-pty`.
- **File Synchronization:** The frontend Monaco editor communicates file saves via a REST endpoint `PUT /api/sessions/:id/files`. The backend executes a container `docker cp` or file write stream to update the target file inside the container.

---

## 2. Telemetry Schema (Layer 2)

Telemetry events are the source of truth for deterministic candidate evaluation. Events are emitted directly by the container runtime, test runners, or API interceptors and pushed to a fast ingestion layer (e.g., Redis Streams) before being batch-processed into PostgreSQL.

### 2.1 Standard Event Payload (`TelemetryEvent`)

```typescript
interface TelemetryEvent {
  eventId: string;          // UUID v4
  sessionId: string;        // UUID of the Candidate Workspace session
  timestamp: string;        // ISO 8601 UTC timestamp
  eventType: EventType;     // See enum below
  component: string;        // Source component e.g., 'playwright', 'monaco', 'terminal'
  payload: Record<string, any>; // Flexible JSON payload depending on eventType
}

enum EventType {
  FILE_EDIT = 'FILE_EDIT',               // Code changed in editor
  TEST_RUN = 'TEST_RUN',                 // Candidate executed a test suite
  API_REQUEST = 'API_REQUEST',           // Outbound/Inbound API call captured
  TERMINAL_CMD = 'TERMINAL_CMD',         // Shell command executed
  BROWSER_NAV = 'BROWSER_NAV',           // Playwright/Puppeteer browser navigation
  ERROR_RAISED = 'ERROR_RAISED'          // Application or syntax error
}
```

### 2.2 Domain-Specific Payloads

**Test Run Payload (`TEST_RUN`)**
```json
{
  "testName": "missing user returns 404",
  "status": "pass", 
  "durationMs": 345,
  "errorTrace": null
}
```

**Terminal Command Payload (`TERMINAL_CMD`)**
```json
{
  "command": "npm install lodash",
  "exitCode": 0,
  "durationMs": 4500
}
```

---

## 3. API Contracts (Backend Core)

The Next.js frontend interacts with the NestJS application suite via strict REST definitions.

### 3.1 Session Management

**Create Candidate Session (`POST /api/sessions`)**
*Provisions a new Docker container and returns access tokens.*
- **Request Body:** `{ "candidateId": "uuid", "simulationTrackId": "qa-v1" }`
- **Response:** `{ "sessionId": "uuid", "wsToken": "jwt", "status": "provisioning" }`

**Get Session Readiness (`GET /api/sessions/:id/status`)**
- **Response:** `{ "status": "ready" | "failed", "containerIp": "10.0.x.x" }`

### 3.2 Workspace Interactivity

**Update File (`PUT /api/sessions/:id/files`)**
*Overwrites a file inside the isolated container.*
- **Request Body:** `{ "filePath": "tests/api.spec.ts", "content": "import { test }..." }`
- **Response:** `200 OK`

### 3.3 Evaluation Dashboard

**Get Candidate Report (`GET /api/dashboard/candidates/:id/report`)**
*Aggregates raw telemetry events into scoring rubrics.*
- **Response:**
```json
{
  "overallScore": 85,
  "dimensions": [
    { "skill": "testing", "score": 90, "rationale": "Successfully wrote 5 edge-case tests." },
    { "skill": "debugging", "score": 80, "rationale": "Found 2/3 intentional bugs." }
  ],
  "timeSpentSeconds": 3400,
  "keyEvents": [ /* Array of critical TelemetryEvents */ ]
}
```
