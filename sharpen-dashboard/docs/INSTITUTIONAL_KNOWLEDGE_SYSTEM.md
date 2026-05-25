# TestMagic & Sovereign Engine — Institutional Knowledge System

**Document Classification:** Definitive Engineering Operating Standard & Principal Architect Systems Baseline  
**Target Platform:** TestMagic Ecosystem (Autonomous QA Operating System)  
**Target Readers:** Platform Architects, Distributed Systems Engineers, Cloud Automation Engineers  

---

## 1. Master Architecture Document

### Architectural Charter
**TestMagic** operates as a resilient, enterprise-grade autonomous software quality engine designed to verify dynamic web client states deterministically. Unlike traditional automated frameworks that require hand-crafted, brittle selector assertions, TestMagic functions as a closed-loop runtime governed by **Deterministic Cognition**.

The system establishes complete ownership over physical client processes, delegating probabilistic target selection to an isolated external inference module.

### System Topology & Process Isolation

```mermaid
graph TB
    %% Presentation Tier
    subgraph Client_Tier ["Presentation Shell (Next.js 16 Client Router)"]
        UI_Launch["/app/page.tsx<br/>(Intent Mapping Hub)"]
        UI_Dash["/app/dashboard<br/>(Executive Metrics HUD)"]
        UI_Deck["/app/battle-deck<br/>(Live Telemetry & Logs)"]
        UI_Pulse["/app/pulse<br/>(Sub-Pixel Visual Gateway)"]
        UI_Nexus["/app/nexus<br/>(Diagnostic Post-Mortems)"]
        UI_Chron["/app/chronicles<br/>(Temporal Execution Vault)"]
    end

    %% Protocol Interface Gateway
    subgraph Gateway_Tier ["Universal Bridge Layer (MCP API Endpoints)"]
        API_Req["/api/mcp/run-from-requirement<br/>(Intent Synthesis Trigger)"]
        API_Run["/api/mcp/run<br/>(Unit Verification Trigger)"]
        API_Ins["/api/mcp/insights<br/>(Execution Trace Subscriber)"]
    end

    %% Service Processing Modules
    subgraph Service_Tier ["Core Orchestration Tier"]
        RunSvc["RunService Engine<br/>(services/run-service.ts)"]
        AISvc["AIService Gateway<br/>(services/ai-service.ts)"]
        HistSvc["History Engine<br/>(lib/history/historyService.ts)"]
        VisSvc["Visual Analytics<br/>(lib/visual/visualService.ts)"]
    end

    %% Core Sovereign Execution Runtime
    subgraph Sovereign_Tier ["Sovereign Cognitive Engine Layer"]
        SovEng["SovereignEngine Execution Loop<br/>(sovereign-engine.ts)"]
        SessOrch["SessionOrchestrator<br/>(Epoch & Handle Auditing)"]
        HydInt["HydrationIntelligence<br/>(Mutational Pauses & Layout-Shifts)"]
        SemHash["SemanticHasher<br/>(SHA-256 State Verification)"]
        CandGen["CandidateGenerator<br/>(Zoning Constraints Layer)"]
        TacComp["TacticalCompressionEngine<br/>(Bento-Box Zoning Compression)"]
        TacMem["TacticalMemoryEngine<br/>(Historical Action Tracing)"]
        CogFW["Cognitive Firewall<br/>(Schema Format & Grounding Protections)"]
        Brain["BrainService Provider adapter<br/>(Cohere Command-R / Gemini Client)"]
    end

    %% Infrastructure Worker Pool
    subgraph Infra_Tier ["Browser Execution Infrastructure"]
        PW_Run["Playwright Runner<br/>(lib/execution/scriptExecutor.ts)"]
        PW_Core["Industrial Playwright Engine<br/>(Chromium / CDP WebSocket Interface)"]
        TargetDOM["Target Web Application<br/>(React Virtual DOM Framework)"]
    end

    %% Long-Term Persistent Storage
    subgraph Persistent_Tier ["System Storage Databases"]
        DB[(System Execution DB<br/>lib/db/store.ts)]
        WisDB[(Wisdom Pattern Cache Cache<br/>data/patterns/wisdom.json)]
        MediaFS[(MediaFS Archive Vault<br/>videos/ traces/ screenshots/)]
    end

    %% Directional Connections
    Client_Tier -->|HTTP / JSON / SSE| Gateway_Tier
    Gateway_Tier --> RunSvc
    RunSvc -->|Synthesize Scope| AISvc
    RunSvc -->|Discovers / Execs| PW_Run
    PW_Run -->|Spawns Pods| PW_Core
    PW_Core <-->|CDP Hooks| TargetDOM
    
    RunSvc -->|Spawns Mission Sequences| SovEng
    SovEng --> SessOrch
    SovEng --> HydInt
    SovEng --> SemHash
    SovEng --> TacMem
    SovEng --> CandGen
    CandGen --> TacComp
    TacComp -->|Compressed UI Scope| Brain
    Brain --> CogFW
    CogFW -->|Validated Action Command| PW_Core
    TacMem <-->|Query Learned Patterns| WisDB
    RunSvc -->|Commits Results| HistSvc
    HistSvc --> DB
    RunSvc -->|Saves Optical Baselines| VisSvc
    VisSvc --> MediaFS
```

### Dependency Ownership & Directional Flow
1. **The Orchestration Layer (`RunService`)** acts as the single entry point. It discovers unit tests, invokes synthetic planner generators, manages local test script compilation boundaries, and initializes asynchronous execution instances.
2. **The Automation Core (`SovereignEngine`)** functions exclusively as an infrastructure sandbox. It directly manages Playwright CDP transport layers, extracts UI coordinate layouts recursively, validates state mutations, and triggers localized HTTP client calls to candidate decision engines.
3. **The Cognitive Layer (`BrainService`)** functions as an isolated client adapter. It receives contextually mapped interface representations, returning scoped target execution payloads. It retains zero local session continuity across steps.

---

## 2. Architecture Decision Records (ADRs)

### ADR-001: Deterministic Runtime Governance
- **Context:** Automated reasoning systems frequently hallucinate interaction targets, execute endless procedural click loops, or generate invalid script code when granted direct document manipulation access.
- **Problem:** Allowing an unconstrained language model to dictate test automation flow introduces critical system instability, multi-second execution recovery timeouts, and broken interaction sequences.
- **Decision:** The framework enforces absolute **Runtime Governance**. All physical client interactions must route through pre-computed DOM evaluations validated deterministically by infrastructure runtime layers.
- **Tradeoffs:** Increases operational memory footprints due to recursive native JS mapping execution steps; limits zero-shot autonomous feature discovery.

### ADR-002: Tactical IDs vs. CSS Selectors
- **Context:** Modern reactive single-page applications frequently assign highly dynamic client CSS class names (e.g. standard Tailwind/CSS-module token string compilations).
- **Problem:** Compiling static validation scripts targeting explicit class selectors ensures test fragility immediately as build pipelines re-hash target presentation styling strings.
- **Decision:** The runtime abstraction abstracts DOM selection completely via transient **Tactical IDs** (`TID`). Elements passing spatial visibility bounds are assigned dynamic structural indices (`F{frameIndex}-E{elementIndex}`) computed instantly at every individual step frame.
- **Tradeoffs:** Elements cannot be referenced across distinct web requests without re-hashing spatial coordinate references.

### ADR-003: Workflow-Aware Candidate Generation
- **Context:** Large complex client enterprise dashboards expose extensive navigation headers, filter drawers, global search elements, and localized data grid rows simultaneously.
- **Problem:** Exposing every uncompressed UI target directly to an LLM attention block causes severe contextual attention diffusion, degrading tactical target selection speed.
- **Decision:** Implemented custom **Candidate Generation** modules (`CandidateGenerator.ts`) that evaluate inferred application stages dynamically, multiplying primary workflow candidates by `5x` while punishing off-zone elements by `0.01x` to trim context views proactively.
- **Tradeoffs:** Relies on hardcoded string regex evaluations to map inferred runtime stage boundaries.

### ADR-004: Cognitive Firewall Integration
- **Context:** Language inference endpoints occasionally omit output schema attributes or emit hallucinated target TID references.
- **Problem:** Injecting incomplete or ungrounded JSON schemas directly into automated page evaluation layers causes execution thread exceptions and broken automation sockets.
- **Decision:** Established a dedicated **Cognitive Firewall Layer** that verifies payload keys (`targetText`) and validates that targeted element references belong explicitly to active candidate lists and match active DOM epoch states.
- **Tradeoffs:** Introduces localized synchronous execution blocking boundaries prior to physical interaction dispatching.

### ADR-005: Iterative Protocol Repair over Runtime Resets
- **Context:** When a schema validation violation triggers within standard automated execution engines, traditional safety systems perform full session recovery resets or refresh application windows.
- **Problem:** Resetting browser states obliterates client authentication context, modal overlays, and complex multi-step navigation paths, causing persistent deterministic loop deadlocks.
- **Decision:** Implemented an **Inner Protocol Repair Layer** utilizing **Minimal Delta Prompting**. When a parser/firewall rule fails, the engine retains the browser state exactly, executing targeted secondary queries commanding the LLM to update formatting string schema errors without resetting local session history trees.
- **Tradeoffs:** Multiplies provider query token costs linearly across repeated inner repair iteration passes.

### ADR-006: Hydration Intelligence Implementation
- **Context:** Modern web components load layouts lazily, firing complex data fetch hooks long after native `DOMContentLoaded` browser events fire.
- **Problem:** Forcing action targets before background client mutation threads settle triggers elements missing event-listener attachments or targets hidden beneath shifting loading spinners.
- **Decision:** Created **Hydration Intelligence** monitoring metrics that actively audit ongoing DOM mutation counts, active network request queues, and visual layout-shift performance frames, pausing attention generation until metrics settle below infrastructure thresholds.
- **Tradeoffs:** Increases baseline test iteration completion delays by multiple seconds per action loop.

### ADR-007: Semantic Compression via Bento-Box Zoning
- **Context:** Freeform textual UI mapping representations routinely exceed standard LLM maximum processing window limits.
- **Problem:** Sending raw extracted element matrices causes attention drop-offs, resulting in poor reasoning focus.
- **Decision:** Structured extracted candidate parameters into strict Markdown views separated by conceptual application boundaries (`[ZONE: PRIMARY_WORKFLOW]` vs. `[ZONE: NAVIGATION]`), optimizing attention weight mapping.
- **Tradeoffs:** Demands continuous string manipulation and object serialization transformations.

### ADR-008: Constrained Planner Cognition
- **Context:** Unrestricted reasoning agents are highly susceptible to exploration traps, wandering down non-essential links.
- **Problem:** Freeform exploration patterns explode compute token costs and introduce unpredictable suite run durations.
- **Decision:** The AI engine acts exclusively as a **Constrained Tactical Decision Module** that selects target items purely from qualified candidate views. It is explicitly blocked from outputting procedural automation step scripts.
- **Tradeoffs:** Prevents the agent from performing high-level multi-step scenario generation.

### ADR-009: Mandatory Structured Cognition Protocols
- **Context:** Relying on regular expression matching to isolate freeform JSON strings from natural language blocks (`replace(/```json/g)`) introduces critical parsing liabilities.
- **Problem:** Unexpected conversational string insertions from provider response wrappers break JSON parsing loops instantly.
- **Decision:** Mandate architectural migration to **Structured Cognition APIs**, deprecating prompt strings in favor of strict typed schema validation endpoints (Provider JSON Schema enforcement).
- **Tradeoffs:** Ties integration logic directly to specific provider structural support capabilities.

### ADR-010: Orchestration-First Architecture
- **Context:** Relying on localized runtime engine instances to manage long-term workflow state limits fault recovery capabilities.
- **Problem:** If a local runtime executing worker thread encounters hardware power resets or out-of-memory container crashes, active testing states are dropped permanently.
- **Decision:** Prioritize durable workflow orchestration layers (**Temporal**) above localized execution sandbox engines, ensuring tasks can be paused, retried, and resumed automatically across distributed worker infrastructure fleets.
- **Tradeoffs:** Demands complex state tracking and event routing infrastructure.

### ADR-011: Strict Separation of Runtime vs. Planner Ownership
- **Context:** Permitting the external reasoning module to update internal session contexts creates race conditions.
- **Problem:** If an LLM logic module fails validation checks but updates local history arrays simultaneously, subsequent planning steps operate on corrupted memory maps.
- **Decision:** The runtime maintains absolute ownership over session histories, DOM epochs, and state maps. The planner remains completely stateless, outputting isolated decision strings evaluated by internal infrastructure rules before updates commit.
- **Tradeoffs:** Demands rigorous internal state synchronization logic.

---

## 3. Runtime Protocol Specification

### The Constitution of the Runtime

```text
[ RUNTIME STATE PROTOCOL ]
  ├── Owns DOM Epoch Counts & Navigation Histories
  ├── Invalidation Trigger: Page frames navigate or reload
  └── Continuity Guarantee: Maintains context mapping across inner repairs
         |
         v
[ PLANNER PROTOCOL ]
  ├── Input Contract: Ingests compressed Bento Views & lastAction records
  ├── Output Schema: { action: string, target: string, targetText: string }
  └── Grounding Bounds: Must select a pre-qualified candidate TID
         |
         v
[ COGNITIVE FIREWALL PROTOCOL ]
  ├── Rules Engine: Validates non-null schema keys & epoch bounds
  ├── Escalation Path: Throws typed error classes instantly
  └── Repair Enforcement: Triggers up to 3 delta repair loop attempts
         |
         v
[ CANDIDATE GENERATION PROTOCOL ]
  ├── Input Engine: Ingests raw extracted UI node objects
  ├── Scoring Logic: Multiplies base scores via WorkflowStage heuristics
  └── Protection Gate: Drops items possessing confidence scores < 0.05
```

### Protocol Contracts Matrix
- **`Planner Protocol`:** The model receives structural target sets and contextual data blocks. It must emit valid single-action payloads matching explicit pre-computed target parameters.
- **`Firewall Protocol`:** Intercepts out-of-bounds interactions. If an LLM target TID points to an outdated epoch count, it drops the action command instantly and triggers repair modes.
- **`Candidate Protocol`:** Evaluates element attributes natively. If an interface element ID possesses a recent historical contradiction outcome record, its resulting candidate viability score defaults to `0`, ensuring complete removal from the bento-box view.
- **`Hydration Protocol`:** Governs mutational wait boundaries. If mutational metrics or layout shift evaluations spike during an active evaluation block, execution queues pause until stabilization metrics clear.

---

## 4. Mission Execution Lifecycle Specification

The execution lifecycle of a single autonomous mission follows an infrastructure-controlled execution loop inside `SovereignEngine.execute()`.

```mermaid
sequenceDiagram
    autonumber
    participant RunSvc as RunService
    participant Eng as SovereignEngine
    participant Hyd as HydrationIntelligence
    participant PW as Playwright Page
    participant Map as Native JS Extractor
    participant Hash as SemanticHasher
    participant Mem as TacticalMemoryEngine
    participant Cand as CandidateGenerator
    participant Comp as TacticalCompressionEngine
    participant LLM as BrainService
    participant FW as Cognitive Firewall

    RunSvc->>Eng: execute(requirement, url, missionId)
    Eng->>PW: chromium.launch() / connectOverCDP()
    Eng->>PW: goto(url, { waitUntil: "networkidle" })
    
    loop OODA Cycle (MAX_STEPS = 10)
        Eng->>Hyd: waitForStability(10000ms)
        Note over Hyd: Audits pendingReqs, domMutationVelocity, layoutShiftScore
        Hyd-->>Eng: Network & UI Render Stable
        
        Eng->>PW: screenshot({ quality: 60 })
        Eng->>Map: Inject recursive coordinates evaluation script
        Map-->>Eng: Raw interactive element node arrays (Max 80 items)
        
        Eng->>Hash: generate({ url, workflowStage, primaryElements })
        Hash-->>Eng: SHA-256 State Hash string
        
        Eng->>Mem: isOscillating(stateHash)?
        alt Identical State Hash Encountered across step n-2
            Mem-->>Eng: true
            Eng->>Eng: decreaseConfidence()
            Note over Eng: Retain lastAction cognitive continuity
        end
        
        Eng->>Cand: generate(elements, stage, domEpoch, memory)
        Note over Cand: Multiplies element priority by contextual zone heuristics
        Cand-->>Eng: Qualified Candidate Array
        
        Eng->>Comp: compress(candidates)
        Comp-->>Eng: MISSION-SCOPED TACTICAL VIEW (Bento-Box classification)
        
        Eng->>LLM: think(requirement, compressedView, lastAction)
        LLM-->>Eng: Raw JSON Action string
        
        %% Protocol Repair Validation Loop
        loop Inner Protocol Repair Loop (Max 3 Attempts)
            Eng->>FW: Verify JSON keys & grounding target bindings
            alt JSON Schema omitted 'targetText' key
                FW-->>Eng: throw protocol_violation
                Eng->>LLM: repair(MinimalDeltaContext)
                LLM-->>Eng: Corrected JSON serialization block
            else Chosen Target TID references stale/disallowed ID
                FW-->>Eng: throw semantic_contradiction
                Eng->>LLM: repair(MinimalDeltaContext)
                LLM-->>Eng: Re-evaluated structural target JSON
            end
        end
        
        Eng->>Mem: recordAction({ outcome: 'pending' })
        Eng->>PW: performAction(targetSelector, actionType)
        PW-->>Eng: DOM mutation cycle complete
        Eng->>PW: waitForTimeout(2000)
        Eng->>Mem: updateOutcome('success', resultingStateHash)
    end
```

---

## 5. State & Memory Specification

The runtime isolates state layers to guarantee clear separation between continuous task context arrays, transient model reasoning logic, and global historical diagnostic telemetry.

### Core Memory Matrix

| State Subsystem | Data Type Interface Shape | Lifespan Boundary | Invalidation Policy Triggers | Ownership Module |
| :--- | :--- | :--- | :--- | :--- |
| **`RuntimeState`** | `{ navigationEpoch: number, domEpoch: number, runtimeConfidenceScore: number }` | Active Mission Lifetime | Resets on parent page closes; drops confidence on loop intersections. | `SessionOrchestrator` |
| **`StabilityMetrics`** | `{ domMutationVelocity: number, layoutShiftScore: number, pendingNetworkRequests: number }` | Single Poll Frame | Re-evaluated completely every 100ms inside hydration sweeps. | `HydrationIntelligence` |
| **`ActionMemory`** | `Array<{ actionId: string, timestamp: number, targetTid: string, outcome: string }>` | Persists across OODA iterations | Retained indefinitely throughout mission lifetime to catch recent contradictions. | `TacticalMemoryEngine` |
| **`WisdomEntry`** | `Array<{ testName: string, error: string, patch: any, occurrences: number }>` | Infinite (Global File Cache) | Modified or appended only when auto-healing loops succeed. | `WisdomService` |
| **`StateHash`** | `string` (SHA-256 Hex Substring) | Single OODA iteration | Re-computed at every step using live element contents. | `SemanticHasher` |
| **`lastAction`** | `BrainAction` object | OODA to OODA context | Preserved during protocol repair loops; updated only after validation layers succeed. | `SovereignEngine` |

### Architectural Preservation Rules
- **Memory Continuity:** Actions are logged as `pending` before execution calls execute. If physical API dispatches fault, records are updated to `failed` to maintain exact chronological execution maps.
- **Context Retention:** The engine decouples schema format exceptions from logical exploration tracking. If an LLM response triggers inner repair passes, the system preserves previous `lastAction` contexts exactly.

---

## 6. Failure Taxonomy & Recovery Specification

```text
[ LEVEL 1: COGNITIVE FIREWALL ]
  ├── Catches omitted targetText fields & stale DOM epoch indices
  └── Resolution: Intercepts error natively; invokes inner repair layer
         |
         v
[ LEVEL 2: GROUNDING LAYER ]
  ├── Bi-directional string matching on intended vs. map text
  └── Resolution: Throws fatal Cognitive Mismatch errors; stops execution
         |
         v
[ LEVEL 3: PHYSICAL INTERACTION ]
  ├── Traps Playwright socket execution faults natively
  └── Resolution: Falls back to raw JS dispatch evaluation loops
         |
         v
[ LEVEL 4: TACTICAL AMNESIA RESET ]
  ├── Triggers when click loop bounds exceed >3 invocations
  └── Resolution: Scrolls page coordinates natively; clears counters
```

### Typed Error Classifications
- **`protocol_violation`:** Missing schema attributes (e.g., omitted `targetText` strings). Triggers minimal delta formatting correction passes.
- **`semantic_contradiction`:** Targeting candidate IDs dropped during stage evaluation logic. Triggers target selection overrides.
- **`execution_failure`:** Playwright socket communication or element targeting timeouts. Triggers raw JavaScript dispatch evaluation invocations.
- **`state_oscillation`:** Bouncing between identical application UI frames. Triggers numerical confidence degradation metrics.

---

## 7. Observability & Replay Specification

### Telemetry Modules
- **Real-Time Consumer Sinks:** Emits strongly typed event telemetry objects (`ExecutionEvent`) exposing runtime logic levels (`info`, `neural`, `critical`) directly to external client dashboards via callback hooks.
- **Audit Logging Vault:** Mirrors generated events directly into persistent database tables (`AuditService.logEvent()`), establishing verified operational audit bundles supporting compliance reviews.
- **Media Archiving Service:** Saves execution artifacts automatically at mission completion boundaries, storing standard compressed `trace.zip` bundles, execution screenshot logs, and WebM session videos.
- **Sub-Pixel Optics Archiving:** The visual analytics layer tracks layout verification cycles by saving live execution images (`saveActual`) alongside promoted baseline screens (`promoteToBaseline`), making sub-pixel regressions highly visible inside the Pulse HUD.

---

## 8. Browser Runtime Specification

### Process Architecture
The framework controls raw browser rendering processes using direct Playwright API abstractions and low-level JavaScript evaluation scopes.

```mermaid
graph LR
    subgraph Browser_Space ["Chromium Process Space"]
        Context["BrowserContext<br/>(Isolated Session Context)"]
        Page["Playwright Page<br/>(Active Render Frame)"]
        Frames["Frames Array<br/>(Main + Cross-Origin Iframes)"]
        DOM["Live DOM Tree<br/>(Standard Node Hierarchy)"]
        Shadow["ShadowRoots<br/>(Encapsulated UI Web Components)"]
    end

    subgraph Native_Actuator ["Injected Mapping Script"]
        Extractor["page.evaluate() Native Extractor<br/>(Traverses Node Tree)"]
        Rect["getBoundingClientRect()<br/>(Visibility Bounding Coordinates)"]
        ZIndex["getComputedStyle().zIndex<br/>(Layering Matrix)"]
    end

    subgraph Output_Stream ["Sovereign Processing Engine"]
        TID["Tactical IDs<br/>(e.g., F0-E12)"]
        Map["Semantic Tree Array<br/>(Max 80 interactive targets)"]
    end

    Context --> Page
    Page --> Frames
    Frames --> DOM
    DOM --> Shadow
    Extractor --> DOM
    Extractor --> Shadow
    Extractor --> Rect
    Extractor --> ZIndex
    Rect --> TID
    ZIndex --> Map
    TID --> Map
```

### Sub-System Workflows
- **Frame Traversal:** Maps interactive structures across browser frames by recursively executing evaluation strings inside separate frame origin arrays (`page.frames()`), bypassing cross-frame visibility blind spots.
- **Shadow DOM Traversal:** Identifies encapsulated web components by running evaluation algorithms inside discovered `ShadowRoot` target properties (`walk(root.shadowRoot)`).
- **Tactical ID Assignment:** Assigns dynamic transient identifiers based on frame index tracking arrays and processing position indices: `F{frameIndex}-E{elementIndex}`.

---

## 9. Security & Governance Specification

### Process Isolation Layers
- **Container Sandboxing:** Worker threads launch Chromium processes securely inside headless sandbox scopes using standard isolation arguments (`--no-sandbox`, `--disable-setuid-sandbox`).
- **Cognitive Containment:** The inference model is explicitly prevented from injecting raw JavaScript logic blocks into dynamic evaluation routines. It can only reference qualified integer indices (`TID`) evaluated against native internal mapping bounds before physical invocation dispatches commit.

---

## 10. Product Vision & Strategic Direction Document

### Strategic Enterprise Positioning
TestMagic is maturing into an **Autonomous QA Operating System**. It completely rejects traditional brittle script generation approaches in favor of a hybrid **Deterministic Cognitive Runtime**. 

The system treats client application verification as an execution orchestration task governed deterministically by infrastructure runtime layers. It separates probabilistic target generation from physical client execution controls, ensuring maximum performance, security, and runtime stability.

---

## 11. Research & Frontier Exploration Journal

### Distributed Architectural Research Matrix

| Project Name | Architectural Core Pattern | Potential Insertion Boundary | Technical Constraints | Strategic Enterprise Value |
| :--- | :--- | :--- | :--- | :--- |
| **`LangGraph`** | Graph-based state orchestration | Top-level parent planner above `SovereignEngine` | Demands comprehensive checkpointing infrastructure | Enables complex multi-agent strategic reasoning loops |
| **`Temporal`** | Durable distributed orchestration | Service layer execution orchestrator | High event-routing configuration overhead | Guarantees resilient workflow continuation across pod failures |
| **`LiteWebAgent`** | Decoupled CDP-native execution | Dynamic script compilation layer | Lacks deep enterprise state validations | Provides lightweight browser target selection primitives |
| **`Apache Burr`** | Deterministic AI state machine | Replacement for internal state engine loops | Tightly coupled Python execution design | Enhances workflow state visualization tracking |
| **`Browser Use`** | Semantic element abstractions | User interface design patterns | Highly token-expensive prompt mappings | Simplifies early developer experimentation workflows |
| **`BrowserOS`** | Agent-native OS architecture | Cloud execution infrastructure models | Complex remote session persistence demands | Establishes dedicated browser ownership boundaries |
| **`Steel Browser`** | Containerized browser fleets | Dynamic constructor CDP parameters | Demands cloud cluster resource allocation | Decouples framework execution from physical browsers |
| **`Stagehand`** | Replay and caching patterns | Optimization layer inside mapping loops | Tightly coupled API acceleration design | Reduces redundant node layout evaluations |
| **`Skyvern`** | Enterprise test automation | User interface workflow execution models | Monolithic workflow processing paths | Provides strong enterprise reporting dashboards |
| **`MolmoWeb`** | Vision-native web reasoning | Visual verification engine layer | Extremely high token processing costs | Bridges visual validation into DOM extraction |
| **`BrowserAgent`** | Long-horizon browser memory | Persistence mapping engine layers | Demands extensive vector space tracking | Supports cross-session memory preservation |
| **`ColorBrowserAgent`**| Progressive attention memory | Context pruning processing hooks | Complex multi-pass attention mappings | Reduces attention-head extraction drift |

---

## 12. Enterprise Scalability Roadmap

### Multi-Tenant Scaling Topology
The runtime abstraction separates physical browser allocation from core framework execution via dynamic WebSocket endpoint injection profiles (`wsEndpoint`).

```mermaid
graph LR
    subgraph Cloud_Runners ["Distributed Execution Framework Tier"]
        Sov1["Sovereign Task Runner Pod 1"]
        Sov2["Sovereign Task Runner Pod 2"]
        SovN["Sovereign Task Runner Pod N"]
    end

    subgraph Router_Gateway ["WebSocket Routing Infrastructure"]
        CDP_Proxy["CDP Remote Connection Load Balancer"]
    end

    subgraph Browser_Fleet ["Dynamic Scalable Browser Fleet"]
        Pod1["Containerized Sandbox Pod 1 (Chromium Process)"]
        Pod2["Containerized Sandbox Pod 2 (Chromium Process)"]
        PodN["Containerized Sandbox Pod N (Chromium Process)"]
    end

    Sov1 -->|ConnectOverCDP| CDP_Proxy
    Sov2 -->|ConnectOverCDP| CDP_Proxy
    SovN -->|ConnectOverCDP| CDP_Proxy
    CDP_Proxy --> Pod1
    CDP_Proxy --> Pod2
    CDP_Proxy --> PodN
```

---

## 13. Developer Runtime Guide

### Operational Mental Model
Engineers extending the platform must adopt an **Orchestration-First** paradigm. The engine functions as a deterministic state evaluator. When writing custom candidate evaluation scoring rules or expanding workflow inference modules, remember that **the planner remains stateless**. 

To debug looping OODA sequences, review the generated `trace.zip` visual artifacts alongside real-time `ExecutionEvent` streams inside the Battle Deck HUD. If an action fails validation checks, verify the target `TID` against active Bento-Box zone compression arrays.

### Definitive Subsystem Implementation Blueprints

To guarantee rigorous type safety and deterministic execution continuity across framework extensions, developers must adhere to the following internal sub-system implementations:

#### 1. Session Orchestration Handles (`PageRegistry`)
```typescript
export abstract class PageRegistry {
  abstract getActivePage(): Promise<import("playwright").Page>;
  abstract refreshHandles(): Promise<void>;
  abstract recoverDetachedPage(): Promise<import("playwright").Page>;
}
```

#### 2. Bento-Box Semantic Zoning Classifications (`SemanticZone`)
```typescript
export type SemanticZone =
  | 'primary_workflow'
  | 'navigation'
  | 'search'
  | 'filters'
  | 'marketing'
  | 'sidebar'
  | 'modal'
  | 'background'
  | 'footer';
```

#### 3. Hydration Stabilization Scoring (`stabilityScore`)
Execution threads pause attention mapping until runtime mutational metrics converge below system thresholds:
```typescript
const stabilityScore =
  domMutationVelocity +
  layoutShiftRate +
  frameMutationRate +
  pendingNetworkRequests +
  tacticalIdVolatility;
```

#### 4. Candidate Viability Priority Scoring (`priorityScore`)
```typescript
const priorityScore =
  missionAlignment *
  visualProminence *
  interactionRelevance *
  workflowContinuity *
  viewportWeight;
```

#### 5. State Snapshot Diffing Interfaces (`StateSnapshotDiff`)
```typescript
export interface StateSnapshotDiff {
  addedElements: Array<{ tid: string; text: string; zone: SemanticZone }>;
  removedElements: Array<{ tid: string; text: string }>;
  changedText: Array<{ tid: string; oldText: string; newText: string }>;
  changedVisibility: Array<{ tid: string; visible: boolean }>;
  changedHierarchy: Array<{ tid: string; newParentTid?: string }>;
  changedFrameTree: Array<{ frameId: string; detached: boolean }>;
  modalChanges: Array<{ activeModalType: string }>;
  routeChanges: Array<{ currentUrl: string; previousUrl: string }>;
}
```

---

## 14. Testing Philosophy & Validation Specification

### Correctness Framework
TestMagic enforces runtime correctness by treating UI testing as a deterministic system verification problem. The runtime does not trust external models to understand document mutational timing. It validates action commands using spatial coordinate bounds and layout epoch matching logic. 

Confidence degradation tracking metrics ensure that recursive or looping states are flagged and handled via safe fallback routines automatically.

---

## 15. API & Integration Specifications

### Standard Payload Contracts

#### `Execution Event Telemetry Schema`
```typescript
interface ExecutionEvent {
  level: "info" | "neural" | "critical";
  message: string;
  subtext?: string;
  timestamp: string;
  data?: any;
  reasoning?: string;
}
```

#### `Inner Protocol Repair Input Schema`
```typescript
interface MinimalRepairContext {
  failureType: "protocol_violation" | "semantic_contradiction" | "state_oscillation";
  firewallError: string;
  lastInvalidResponse: any;
  instruction: string;
}
```

---

## 16. Future Evolution Insertion Points

Based strictly on active framework contracts, future development steps should integrate into the specific module interfaces mapped below:

```text
+-------------------------------------------------------------------------+
|                  1. STRUCTURED COGNITION PROTOCOLS                      |
|  * TARGET INTERFACE: BrainService.think() & BrainService.repair()       |
|  * INSERTION BOUNDARY: Swap out template prompt strings and regex blocks|
|    in favor of native Provider Structured Outputs (OpenAI/Gemini JSON   |
|    Schemas) or direct tool-calling API contracts.                       |
+-------------------------------------------------------------------------+
                                    |
                                    v
+-------------------------------------------------------------------------+
|                  2. HIERARCHICAL PLANNING ENGINE                        |
|  * TARGET INTERFACE: RunService.subscribeToRun()                        |
|  * INSERTION BOUNDARY: Wrap execution logic paths inside stateful parent|
|    LangGraph/Temporal orchestrators that output strategic task graphs.  |
+-------------------------------------------------------------------------+
                                    |
                                    v
+-------------------------------------------------------------------------+
|                  3. SEMANTIC PERSISTENCE LAYER                          |
|  * TARGET INTERFACE: SemanticHasher.generate()                          |
|  * INSERTION BOUNDARY: Supplement standard SHA-256 state string hashes  |
|    with persistent UI spatial vector embeddings backed by pgvector.     |
+-------------------------------------------------------------------------+
                                    |
                                    v
+-------------------------------------------------------------------------+
|                  4. DISTRIBUTED BROWSER FLEETS                          |
|  * TARGET INTERFACE: SovereignEngine constructor endpoints              |
|  * INSERTION BOUNDARY: Decouple physical local container dependencies;  |
|    route CDP calls across external browser pools (e.g. Steel Browser).  |
+-------------------------------------------------------------------------+
```

---
*End of Systems Standard. Generated autonomously for the TestMagic platform organization.*
