import fs from 'fs';
import path from 'path';
import { semanticMemoryStore } from '../automation/runtime/SemanticMemoryStore';

const WISDOM_PATH = path.join(process.cwd(), 'data', 'patterns', 'wisdom.json');

export interface WisdomEntry {
  testName: string;
  error: string;
  patch: any;
  learnedAt: string;
  occurrences: number;
}

/**
 * WisdomService: The Learning Core of TestMagic.
 * Manages the persistent memory of autonomous heals to achieve recursive wisdom.
 * 
 * UPGRADED: Now uses Semantic Persistence Layer (SMP-1.0) for vector-similarity recall.
 */
class WisdomService {
  /**
   * Reads all learned patterns from the repository.
   */
  getPatterns(): WisdomEntry[] {
    try {
      if (!fs.existsSync(WISDOM_PATH)) {
        // Ensure directory exists
        const dir = path.dirname(WISDOM_PATH);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        return [];
      }
      const content = fs.readFileSync(WISDOM_PATH, 'utf-8');
      return JSON.parse(content || '[]');
    } catch (err) {
      console.error("[WisdomService] Read failure:", err);
      return [];
    }
  }

  /**
   * Ingests a high-confidence heal into the cognitive repository.
   */
  learn(testName: string, error: string, patch: any): boolean {
    const patterns = this.getPatterns();
    
    // Normalize error for better matching
    const normalizedError = error.toLowerCase().trim();
    
    // Check if we already have a similar pattern (lexical fallback)
    const existingIdx = patterns.findIndex(p => 
      p.testName === testName && 
      p.error.toLowerCase().trim() === normalizedError
    );
    
    const entry: WisdomEntry = {
      testName,
      error: normalizedError,
      patch,
      learnedAt: new Date().toISOString(),
      occurrences: existingIdx > -1 ? patterns[existingIdx].occurrences + 1 : 1
    };

    if (existingIdx > -1) {
      patterns[existingIdx] = entry;
    } else {
      patterns.push(entry);
    }

    try {
      fs.writeFileSync(WISDOM_PATH, JSON.stringify(patterns, null, 2));
      
      // SMP-1.0: Also record in Semantic Persistence Layer
      semanticMemoryStore.remember({
          missionId: `WISDOM-${Date.now()}`,
          requirement: testName,
          phaseType: 'recovery',
          memoryCategory: 'recovery_pattern',
          targetText: 'self_heal_patch',
          actionType: 'patch',
          outcome: 'success',
          confidence: 1.0,
          errorContext: error,
          semanticAnchors: {
              uiIntent: 'autonomous_healing'
          },
          traceContext: {
              missionId: testName,
              stateHash: 'wisdom_entry'
          }
      });

      console.log(`[WisdomService] Cognitive ingestion successful for: ${testName}`);
      return true;
    } catch (err) {
      console.error("[WisdomService] Write failure:", err);
      return false;
    }
  }

  /**
   * Searches the repository for a matching fix based on test context and error.
   * UPGRADED: Now uses semantic vector similarity (SMP-1.0).
   */
  recall(testName: string, error: string): any | null {
    // 1. Semantic Recall (Primary)
    const query = `${testName} ${error}`;
    const semanticMatches = semanticMemoryStore.recallSuccessPatterns(query, 1);
    
    if (semanticMatches.length > 0 && semanticMatches[0].similarity > 0.7) {
        console.log(`[WisdomService] Semantic recall successful (Sim: ${semanticMatches[0].similarity.toFixed(2)}) for: ${testName}`);
        // We need to map semantic match back to a wisdom entry patch.
        // For now, we search for the exact match in the patterns file to get the full patch object.
        const patterns = this.getPatterns();
        const match = patterns.find(p => p.testName === testName && p.error === semanticMatches[0].entry.errorContext);
        if (match) return match.patch;
    }

    // 2. Lexical Fallback (Secondary)
    const patterns = this.getPatterns();
    const normalizedError = error.toLowerCase().trim();
    
    const lexicalMatch = patterns.find(p => 
      p.testName === testName && 
      (normalizedError.includes(p.error) || p.error.includes(normalizedError))
    );

    if (lexicalMatch) {
      console.log(`[WisdomService] Lexical fallback successful for: ${testName}`);
      return lexicalMatch.patch;
    }

    return null;
  }

  /**
   * Returns statistics about the wisdom repository.
   */
  getStats() {
    const patterns = this.getPatterns();
    const smpStats = semanticMemoryStore.getStats();
    return {
      totalPatterns: patterns.length,
      totalRecalls: patterns.reduce((acc, p) => acc + p.occurrences, 0),
      semanticMemoryEntries: smpStats.totalEntries,
      lastLearned: patterns.length > 0 
        ? patterns.sort((a, b) => new Date(b.learnedAt).getTime() - new Date(a.learnedAt).getTime())[0].learnedAt 
        : null
    };
  }
}

export const wisdomService = new WisdomService();

