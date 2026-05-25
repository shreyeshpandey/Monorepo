# TestMagic | Product Backlog 📋

This is the living registry of all Epics, Stories, Change Requests (CRs), and Defect reports.

## 🧱 PI-01 | Foundation & Elite Unification
**Focus**: Establishing the platform architecture, unified navigation, and AI telemetry hub.

| ID | Title | Epic | Status |
|---|---|---|---|
| **ST-101** | **Elite Navigation Unification** | **EPIC-02** | ✅ DONE |
| **ST-102** | **Intelligent HUD Restoration** | **EPIC-03** | ✅ DONE |
| **ST-103** | **Product Governance Framework** | **ARCH** | ✅ DONE |
| **ST-104** | **Unified Telemetry HUD Restoration** | **EPIC-03** | ✅ DONE |
| **ST-105** | **Requirement-to-Test Logic** | **EPIC-04** | 📋 PLANNED |
| **ST-106** | **Auditor-Grade Deep Scorch** | **ARCH** | ✅ DONE |
| **ST-107** | **Legendary Branding Overhaul** | **EPIC-02** | ✅ DONE |

---

## 🧱 PI-02 | Next-Generation Operating System Backbone
**Focus**: Evolving TestMagic into a durable distributed execution platform with structured cognition.

| ID | Title | Epic | Status |
|---|---|---|---|
| **ST-201** | **Structured Cognition API Implementation (STCP-1.0)** | **EPIC-06** | ✅ DONE |
| **ST-202** | **Hierarchical Planning Orchestrator (MPO-1.0)** | **EPIC-06** | ✅ DONE |
| **ST-203** | **Semantic Persistence Layer (SMP-1.0)** | **EPIC-06** | ✅ DONE |
| **ST-204** | **Durable Workflow Layer (DWP-1.0)** | **EPIC-06** | ✅ DONE |
| **ST-205** | **Distributed Browser Fleet Decoupling (BFP-1.0)** | **EPIC-06** | ✅ DONE |

## 🧱 PI-03 | Distributed Cognitive Execution & Enterprise Scale
**Focus**: Evolving the Sovereign Runtime into a Deterministic Distributed Cognitive Execution Platform with graph-based orchestration, event-sourced durability, and human-in-the-loop governance.

| ID | Title | Epic | Status |
|---|---|---|---|
| **ST-301** | **Graph Execution Engine (MPO-2.0)** | **EPIC-07** | ✅ DONE |
| **ST-302** | **Event-Sourced Durable Computation (DWP-2.0)** | **EPIC-07** | ✅ DONE |
| **ST-303** | **Distributed Lease & Fleet Governance** | **EPIC-07** | 📋 PLANNED |
| **ST-304** | **Neural Intervention Interface (Cortex)** | **EPIC-07** | 📋 PLANNED |
| **ST-305** | **Multi-Agent Coordination Protocol** | **EPIC-07** | 📋 PLANNED |
| **ST-306** | **Sovereign Audit Bundle & ROI Dashboard** | **EPIC-08** | ✅ DONE |

---

## 📑 Change Request (CR) Log
Tracking major architectural pivots or scope changes.

| CR ID | Story ID | Title | Rationale | Status |
|---|---|---|---|---|
| **CR-01** | ST-101 | **Legacy Route Retirement** | Consolidation of `/runs` and `/results` into the unified Dashboard/History hub to prevent UX fragmentation. | ✅ APPROVED |
| **CR-02** | ST-103 | **Governance Hub Launch** | Introducing formal PO documentation to prevent "mix-ups" and ensure traceability. | ✅ APPROVED |
| **CR-03** | ST-301 | **Cortex Viewport Anchoring** | Implement a "Hand-off" scroll logic where global scroll stops and internal container scroll takes over precisely at the viewport ceiling to prevent header cut-off. | 📋 PENDING |

---

## 🐞 Defect Registry (Bugs)
Tracking and prioritizing technical debt and regressions.

| BUG ID | Title | Severity | Status | Fix |
|---|---|---|---|---|
| **BUG-01** | **Execution Detail Hydration Crash** | **P0 (Blocker)** | ✅ FIXED | Unwrapped `params` using `React.use()` for Next.js 15+ compatibility. |
| **BUG-02** | **Intelligence Sidebar 404** | **P1 (High)** | ✅ FIXED | Renamed `/flaky-tests` to `/intelligence` to align with AppShell Map. |
| **BUG-03** | **Dashboard Graph Hydration Mismatch** | **P2 (Med)** | ✅ FIXED | Stabilized graph heights to ensure deterministic SSR and client hydration. |
| **BUG-04** | **Root Layout Hydration Mismatch** | **P2 (Med)** | ✅ FIXED | Suppressed warnings for environment-injected attributes (jetski-tab-id). |
| **BUG-05** | **Execution Detail TypeError** | **P1 (High)** | ✅ FIXED | Added safety fallbacks for `execution.results` and harmonized service mapping. |
| **BUG-06** | **Summary Data TypeError** | **P1 (High)** | ✅ FIXED | Hardened component access to `execution.summary` with optional chaining. |
| **BUG-07** | **Investigation Hub Regression** | **P1 (High)** | ✅ FIXED | Unified property access via `results` constant and added AI pulse safety. |

---

## 📈 Story Breakdown

### **ST-102 | Intelligent HUD Restoration**
- **Parent**: Restoration of drill-down capability in the Archive/Live view.
- **Child Tasks**:
    - [x] Implement selectable test list in `/executions/[id]`.
    - [x] Integrate high-fidelity persistent telemetry terminal (Logs).
    - [x] Restore AI Healing sidebar (RightDrawer) and Recovery Pulse.
    - [x] Implement "Demo Mode" fallback for zero-mapped script scenarios.
    - [x] Link Dashboard "Deep-Dive" to active detail.

### **ST-103 | Product Governance Framework**
- **Parent**: Establishing the World-Class PO framework.
- **Child Tasks**:
    - [x] Draft `PRODUCT_GOVERNANCE.md` (North Star).
    - [x] Populate full story backlog for PI-02.
    - [x] **ST-301: Nexus/Cortex Route Synchronization** (Audit Remediation) -> ✅ DONE
    - [ ] **ST-302: Neuro-Heal Autonomous Loop Implementation** (PI-06 Core)
    - [ ] **ST-303: External Telemetry Gateway (Data Sync)**
    - [ ] Integrate Story IDs into internal Task tracking.

### **ST-107 | Legendary Branding Overhaul**
- **Parent**: Unifying the TestMagic brand identity and simplifying nomenclature.
- **Child Tasks**:
    - [x] Standardize Master Logo component with `compact` mode support.
    - [x] Apply elite naming conventions: Command Center, Nexus, Cortex, Pulse, Chronicles.
    - [x] Synchronize Landing Page and Sidebar branding.
    - [x] Update Product Governance and Backlog records.

---
*Last Sync: 2026-04-20T11:45 (System Auto-Sync)*
