/**
 * Semantic Persistence Layer (SMP-1.0)
 * ======================================
 * The Semantic Runtime Memory System of the Sovereign Execution Platform.
 *
 * Provides cross-session persistent semantic memory via lightweight
 * dependency-free TF-IDF embeddings, cosine similarity retrieval,
 * memory lifecycle management (aging, decay, reinforcement), and
 * structured retrieval policies.
 *
 * This is NOT a vector search utility.
 * This is Version 1 of the Semantic Persistence Layer.
 *
 * Future evolution:
 *   TFIDFEmbeddingProvider → CohereEmbeddingProvider → pgvector store
 * with zero interface changes.
 */

import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';

// ─────────────────────────────────────────────────────────────────────────────
// Protocol Identity
// ─────────────────────────────────────────────────────────────────────────────

export const SMP_VERSION = "SMP-1.0" as const;
export const SML_SCHEMA_VERSION = "SML-1.0" as const;

export interface SemanticMemoryProtocol {
  protocolVersion: typeof SMP_VERSION;
  embeddingStrategy: string;
  similarityMetric: string;
  schemaVersion: typeof SML_SCHEMA_VERSION;
}

// ─────────────────────────────────────────────────────────────────────────────
// Memory Category Taxonomy
// ─────────────────────────────────────────────────────────────────────────────

export type MemoryCategory =
  | 'success_pattern'
  | 'failure_pattern'
  | 'recovery_pattern'
  | 'navigation_pattern'
  | 'workflow_pattern'
  | 'hydration_pattern';

// ─────────────────────────────────────────────────────────────────────────────
// Semantic Anchors
// ─────────────────────────────────────────────────────────────────────────────

export interface SemanticAnchors {
  /** Workflow stage at time of memory creation (authentication, dashboard, etc.) */
  workflowStage?: string;
  /** Bento-box semantic zone the target element was in (primary_workflow, modal, etc.) */
  semanticZone?: string;
  /** URL pattern that was active (e.g. "app.example.com/login") */
  urlPattern?: string;
  /** High-level UI intent inferred from context ("login form", "nav menu", etc.) */
  uiIntent?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Replay Trace Context
// ─────────────────────────────────────────────────────────────────────────────

export interface MemoryTraceContext {
  missionId: string;
  phaseId?: string;
  stateHash: string;
  domEpoch?: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Semantic Memory Entry (Persisted Schema)
// ─────────────────────────────────────────────────────────────────────────────

export type SemanticVector = number[];

export interface SemanticMemoryEntry {
  entryId: string;
  schemaVersion: typeof SML_SCHEMA_VERSION;
  // Semantic classification
  memoryCategory: MemoryCategory;
  // Mission context
  missionId: string;
  requirement: string;
  phaseType: string;
  // Action context
  targetText: string;
  actionType: string;
  outcome: string;
  errorContext?: string;
  // Structural anchors
  semanticAnchors: SemanticAnchors;
  // Replay linkage
  traceContext: MemoryTraceContext;
  // Vector
  vector: SemanticVector;
  // Lifecycle
  confidence: number;
  memoryDecayScore: number;     // 0.0–1.0; lower = more decayed/stale
  reinforcementCount: number;   // how many times this pattern was successfully recalled
  learnedAt: number;
  lastRecalledAt?: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Retrieval Confidence Contract
// ─────────────────────────────────────────────────────────────────────────────

export type ConfidenceBand = 'low' | 'medium' | 'high';

export interface SemanticRecallResult {
  entry: SemanticMemoryEntry;
  similarity: number;
  confidenceBand: ConfidenceBand;
  recallReasoning: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Retrieval Policy
// ─────────────────────────────────────────────────────────────────────────────

export interface RetrievalPolicy {
  allowFailurePatterns: boolean;
  allowCrossPhaseRecall: boolean;
  maxRecallEntries: number;
  minimumConfidence: number;
  minimumDecayScore: number;   // Entries more stale than this are excluded
}

export const DEFAULT_RETRIEVAL_POLICY: RetrievalPolicy = {
  allowFailurePatterns: false,
  allowCrossPhaseRecall: true,
  maxRecallEntries: 5,
  minimumConfidence: 0.3,
  minimumDecayScore: 0.2,
};

// ─────────────────────────────────────────────────────────────────────────────
// Memory Telemetry Events
// ─────────────────────────────────────────────────────────────────────────────

export type MemoryTelemetryEventType =
  | 'semantic_memory_written'
  | 'semantic_memory_recalled'
  | 'semantic_recall_injected'
  | 'semantic_recall_rejected'
  | 'semantic_memory_reinforced'
  | 'semantic_memory_decayed'
  | 'semantic_memory_pruned';

export interface MemoryTelemetryEvent {
  eventType: MemoryTelemetryEventType;
  protocolVersion: typeof SMP_VERSION;
  entryId?: string;
  memoryCategory?: MemoryCategory;
  similarity?: number;
  confidenceBand?: ConfidenceBand;
  totalEntries: number;
  timestamp: number;
  detail?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Embedding Provider Abstraction
// ─────────────────────────────────────────────────────────────────────────────

export interface EmbeddingProvider {
  readonly strategyName: string;
  embed(text: string): SemanticVector;
  similarity(a: SemanticVector, b: SemanticVector): number;
}

// ─────────────────────────────────────────────────────────────────────────────
// TF-IDF Embedding Provider (Default — Zero Dependencies)
// ─────────────────────────────────────────────────────────────────────────────

const STOPWORDS = new Set([
  'a','an','the','and','or','but','in','on','at','to','for','of','with',
  'by','from','this','that','is','are','was','were','be','been','being',
  'have','has','had','do','does','did','will','would','could','should',
  'may','might','it','its','i','you','he','she','we','they','not','no',
]);

export class TFIDFEmbeddingProvider implements EmbeddingProvider {
  readonly strategyName = 'tfidf-v1';
  private vocabulary: string[] = [];
  private readonly maxVocabSize = 512;

  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length > 2 && !STOPWORDS.has(t));
  }

  updateVocabulary(corpus: string[]): void {
    const freq = new Map<string, number>();
    for (const doc of corpus) {
      const tokens = new Set(this.tokenize(doc));
      for (const t of tokens) freq.set(t, (freq.get(t) ?? 0) + 1);
    }
    // Keep top-N by frequency
    this.vocabulary = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, this.maxVocabSize)
      .map(([term]) => term);
  }

  embed(text: string): SemanticVector {
    if (this.vocabulary.length === 0) {
      // Cold start — build minimal vocab from this text alone
      this.updateVocabulary([text]);
    }
    const tokens = this.tokenize(text);
    const termFreq = new Map<string, number>();
    for (const t of tokens) termFreq.set(t, (termFreq.get(t) ?? 0) + 1);

    return this.vocabulary.map(term => {
      const tf = (termFreq.get(term) ?? 0) / Math.max(tokens.length, 1);
      return tf;
    });
  }

  similarity(a: SemanticVector, b: SemanticVector): number {
    if (a.length === 0 || b.length !== a.length) return 0;
    let dot = 0, normA = 0, normB = 0;
    for (let i = 0; i < a.length; i++) {
      dot   += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    return denom === 0 ? 0 : dot / denom;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Persisted Store Shape
// ─────────────────────────────────────────────────────────────────────────────

interface SemanticStoreFile {
  protocol: SemanticMemoryProtocol;
  entries: SemanticMemoryEntry[];
  totalWritten: number;
  totalRecalled: number;
  lastUpdated: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Semantic Memory Store
// ─────────────────────────────────────────────────────────────────────────────

const STORE_PATH = path.join(process.cwd(), 'data', 'semantic-memory.json');
const MAX_STORE_ENTRIES = 2000;
const DECAY_PER_CYCLE   = 0.02;   // Each read cycle without recall decays by 2%
const PRUNE_THRESHOLD   = 0.05;   // Entries below 5% decay score are pruned

export class SemanticMemoryStore {
  private provider: EmbeddingProvider;
  private entries: SemanticMemoryEntry[] = [];
  private totalWritten = 0;
  private totalRecalled = 0;

  public onTelemetryEvent?: (event: MemoryTelemetryEvent) => void;

  constructor(provider: EmbeddingProvider = new TFIDFEmbeddingProvider()) {
    this.provider = provider;
    this.load();
  }

  // ───────────────────────────────────────────────────────────────────────────
  // Write
  // ───────────────────────────────────────────────────────────────────────────

  remember(input: {
    missionId: string;
    requirement: string;
    phaseType: string;
    memoryCategory: MemoryCategory;
    targetText: string;
    actionType: string;
    outcome: string;
    confidence: number;
    errorContext?: string;
    semanticAnchors?: SemanticAnchors;
    traceContext: MemoryTraceContext;
  }): string {
    // Warm up vocabulary with all existing requirements + this one
    const corpus = [
      ...this.entries.map(e => `${e.requirement} ${e.targetText} ${e.actionType}`),
      `${input.requirement} ${input.targetText} ${input.actionType}`,
    ];
    if (this.provider instanceof TFIDFEmbeddingProvider) {
      this.provider.updateVocabulary(corpus);
    }

    const queryText = `${input.requirement} ${input.targetText} ${input.actionType} ${input.phaseType}`;
    const vector = this.provider.embed(queryText);

    // Re-vectorize all existing entries when vocabulary expands (cold-start scenario)
    if (this.entries.length > 0 && this.entries[0].vector.length !== vector.length) {
      for (const entry of this.entries) {
        const entryText = `${entry.requirement} ${entry.targetText} ${entry.actionType} ${entry.phaseType}`;
        entry.vector = this.provider.embed(entryText);
      }
    }

    const entryId = randomUUID();
    const entry: SemanticMemoryEntry = {
      entryId,
      schemaVersion: SML_SCHEMA_VERSION,
      memoryCategory: input.memoryCategory,
      missionId: input.missionId,
      requirement: input.requirement,
      phaseType: input.phaseType,
      targetText: input.targetText,
      actionType: input.actionType,
      outcome: input.outcome,
      confidence: input.confidence,
      errorContext: input.errorContext,
      semanticAnchors: input.semanticAnchors ?? {},
      traceContext: input.traceContext,
      vector,
      memoryDecayScore: 1.0,
      reinforcementCount: 0,
      learnedAt: Date.now(),
    };

    this.entries.push(entry);
    this.totalWritten++;

    this.emit({
      eventType: 'semantic_memory_written',
      entryId,
      memoryCategory: entry.memoryCategory,
      totalEntries: this.entries.length,
      detail: `[${entry.memoryCategory}] ${input.actionType} → ${input.outcome} | "${input.targetText.slice(0, 40)}"`,
    });

    // Prune stale entries if store grows too large
    if (this.entries.length > MAX_STORE_ENTRIES) {
      this.prune();
    }

    this.persist();
    return entryId;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // Recall
  // ───────────────────────────────────────────────────────────────────────────

  recall(
    query: string,
    policy: Partial<RetrievalPolicy> = {},
  ): SemanticRecallResult[] {
    const p: RetrievalPolicy = { ...DEFAULT_RETRIEVAL_POLICY, ...policy };
    const queryVector = this.provider.embed(query);
    this.applyDecay(); // Decay on each recall cycle

    const results: SemanticRecallResult[] = [];

    for (const entry of this.entries) {
      // Apply policy filters
      if (!p.allowFailurePatterns && entry.memoryCategory === 'failure_pattern') continue;
      if (entry.confidence < p.minimumConfidence) continue;
      if (entry.memoryDecayScore < p.minimumDecayScore) continue;
      if (entry.vector.length !== queryVector.length) continue;

      const similarity = this.provider.similarity(queryVector, entry.vector);
      if (similarity < 0.01) continue;

      const confidenceBand = this.toConfidenceBand(similarity, entry.memoryDecayScore, entry.reinforcementCount);

      results.push({
        entry,
        similarity,
        confidenceBand,
        recallReasoning: this.buildRecallReasoning(entry, similarity, confidenceBand),
      });
    }

    const topResults = results
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, p.maxRecallEntries);

    // Reinforce recalled entries
    for (const r of topResults) {
      this.reinforce(r.entry.entryId);
    }

    if (topResults.length > 0) {
      this.emit({
        eventType: 'semantic_memory_recalled',
        totalEntries: this.entries.length,
        similarity: topResults[0]?.similarity,
        confidenceBand: topResults[0]?.confidenceBand,
        detail: `Recalled ${topResults.length} entries for query: "${query.slice(0, 50)}"`,
      });
    }

    return topResults;
  }

  /** Recall only success patterns — for pre-phase candidate boost injection. */
  recallSuccessPatterns(query: string, topK = 3): SemanticRecallResult[] {
    return this.recall(query, {
      allowFailurePatterns: false,
      maxRecallEntries: topK,
      minimumConfidence: 0.5,
    }).filter(r => r.entry.memoryCategory === 'success_pattern' || r.entry.memoryCategory === 'workflow_pattern');
  }

  /** Recall failure patterns — for recovery intelligence injection. */
  recallFailurePatterns(query: string, topK = 3): SemanticRecallResult[] {
    return this.recall(query, {
      allowFailurePatterns: true,
      maxRecallEntries: topK,
      minimumConfidence: 0.3,
    }).filter(r => r.entry.memoryCategory === 'failure_pattern' || r.entry.memoryCategory === 'recovery_pattern');
  }

  /** Recall by phase type for phase-scoped memory injection. */
  recallByPhase(query: string, phaseType: string, topK = 3): SemanticRecallResult[] {
    const base = this.recall(query, { maxRecallEntries: topK * 3 });
    return base.filter(r => r.entry.phaseType === phaseType).slice(0, topK);
  }

  // ───────────────────────────────────────────────────────────────────────────
  // Lifecycle: Reinforce, Decay, Prune
  // ───────────────────────────────────────────────────────────────────────────

  private reinforce(entryId: string): void {
    const entry = this.entries.find(e => e.entryId === entryId);
    if (!entry) return;
    entry.reinforcementCount++;
    entry.lastRecalledAt = Date.now();
    entry.memoryDecayScore = Math.min(1.0, entry.memoryDecayScore + 0.05);
    this.emit({
      eventType: 'semantic_memory_reinforced',
      entryId,
      memoryCategory: entry.memoryCategory,
      totalEntries: this.entries.length,
      detail: `Reinforcement #${entry.reinforcementCount} for "${entry.targetText.slice(0, 40)}"`,
    });
  }

  private applyDecay(): void {
    const now = Date.now();
    const oneWeekMs = 7 * 24 * 60 * 60 * 1000;
    for (const entry of this.entries) {
      const ageDays = (now - entry.learnedAt) / (1000 * 60 * 60 * 24);
      if (ageDays > 1) {
        entry.memoryDecayScore = Math.max(0, entry.memoryDecayScore - DECAY_PER_CYCLE);
        if (ageDays > 7 && !entry.lastRecalledAt) {
          entry.memoryDecayScore = Math.max(0, entry.memoryDecayScore - 0.05);
        }
      }
    }
  }

  private prune(): void {
    const before = this.entries.length;
    this.entries = this.entries.filter(e => e.memoryDecayScore >= PRUNE_THRESHOLD);
    const pruned = before - this.entries.length;
    if (pruned > 0) {
      this.emit({
        eventType: 'semantic_memory_pruned',
        totalEntries: this.entries.length,
        detail: `Pruned ${pruned} stale entries (decay < ${PRUNE_THRESHOLD}).`,
      });
    }
    this.persist();
  }

  // ───────────────────────────────────────────────────────────────────────────
  // Stats & Serialization
  // ───────────────────────────────────────────────────────────────────────────

  getStats() {
    const byCategory = this.entries.reduce((acc, e) => {
      acc[e.memoryCategory] = (acc[e.memoryCategory] ?? 0) + 1;
      return acc;
    }, {} as Record<MemoryCategory, number>);

    return {
      protocolVersion: SMP_VERSION,
      embeddingStrategy: this.provider.strategyName,
      totalEntries: this.entries.length,
      totalWritten: this.totalWritten,
      totalRecalled: this.totalRecalled,
      byCategory,
      averageDecayScore: this.entries.length > 0
        ? this.entries.reduce((s, e) => s + e.memoryDecayScore, 0) / this.entries.length
        : 1.0,
    };
  }

  // ───────────────────────────────────────────────────────────────────────────
  // Persistence
  // ───────────────────────────────────────────────────────────────────────────

  private load(): void {
    try {
      if (!fs.existsSync(STORE_PATH)) return;
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const file: SemanticStoreFile = JSON.parse(raw);
      this.entries = file.entries ?? [];
      this.totalWritten = file.totalWritten ?? 0;
      this.totalRecalled = file.totalRecalled ?? 0;
    } catch {
      this.entries = [];
    }
  }

  private persist(): void {
    try {
      const dir = path.dirname(STORE_PATH);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const file: SemanticStoreFile = {
        protocol: {
          protocolVersion: SMP_VERSION,
          schemaVersion: SML_SCHEMA_VERSION,
          embeddingStrategy: this.provider.strategyName,
          similarityMetric: 'cosine',
        },
        entries: this.entries,
        totalWritten: this.totalWritten,
        totalRecalled: this.totalRecalled,
        lastUpdated: Date.now(),
      };
      fs.writeFileSync(STORE_PATH, JSON.stringify(file, null, 2), 'utf-8');
    } catch (err) {
      console.error('[SMP-1.0] Persist fault:', err);
    }
  }

  // ───────────────────────────────────────────────────────────────────────────
  // Helpers
  // ───────────────────────────────────────────────────────────────────────────

  private toConfidenceBand(
    similarity: number,
    decayScore: number,
    reinforcements: number
  ): ConfidenceBand {
    const composite = similarity * decayScore * (1 + reinforcements * 0.1);
    if (composite >= 0.6) return 'high';
    if (composite >= 0.3) return 'medium';
    return 'low';
  }

  private buildRecallReasoning(
    entry: SemanticMemoryEntry,
    similarity: number,
    band: ConfidenceBand
  ): string {
    const anchor = entry.semanticAnchors.workflowStage ?? entry.phaseType;
    return `[${band.toUpperCase()}] Similarity: ${(similarity * 100).toFixed(1)}% | Category: ${entry.memoryCategory} | Stage: ${anchor} | Reinforced: ${entry.reinforcementCount}x | Decay: ${(entry.memoryDecayScore * 100).toFixed(0)}%`;
  }

  private emit(partial: Omit<MemoryTelemetryEvent, 'protocolVersion' | 'timestamp'>): void {
    this.onTelemetryEvent?.({
      ...partial,
      protocolVersion: SMP_VERSION,
      timestamp: Date.now(),
    });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Singleton export (shared across engine instances in the same process)
// ─────────────────────────────────────────────────────────────────────────────

export const semanticMemoryStore = new SemanticMemoryStore();
