import { TestCase, TestCaseStep, TCMProvider } from './mcp-models';

/**
 * Universal MCP Normalizer
 * 
 * Transforms non-deterministic vendor-specific data formats into the 
 * standardized Intelligent Journey schema.
 */
export function normalizeTestCases(rawCases: any[], provider: TCMProvider): TestCase[] {
  return rawCases.map((tc): TestCase => {
    return {
      id: tc.id || `M-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
      title: tc.title || tc.name || "Untitled Unit",
      steps: normalizeSteps(tc.steps),
      priority: normalizePriority(tc.metadata?.priority || tc.priority),
      tags: tc.tags || [],
      metadata: tc.metadata || {}
    };
  });
}

/**
 * Handles fragmented step formats:
 * - String (semicolon or numbered list)
 * - Array of strings
 * - Array of objects { text: "..." }
 */
function normalizeSteps(rawSteps: any): TestCaseStep[] {
  if (!rawSteps) return [];

  let stepsArray: any[] = [];

  if (typeof rawSteps === 'string') {
    // Handle delimited strings (ADO pattern)
    // Supports: "1. Step one; 2. Step two" or "Step one; Step two"
    stepsArray = rawSteps.split(/[;|\n]/)
      .filter(s => s.trim())
      .map(s => s.replace(/^\d+\.\s*/, '').trim());
  } else if (Array.isArray(rawSteps)) {
    stepsArray = rawSteps;
  }

  return stepsArray.map((step, index): TestCaseStep => {
    const text = typeof step === 'string' ? step : step.text || step.description || "Incomplete step";
    return {
      index: index + 1,
      text: text.trim()
    };
  });
}

function normalizePriority(p: any): TestCase['priority'] {
  const label = String(p || '').toLowerCase();
  if (label.includes('critical')) return 'critical';
  if (label.includes('high')) return 'high';
  if (label.includes('medium')) return 'medium';
  return 'low';
}
