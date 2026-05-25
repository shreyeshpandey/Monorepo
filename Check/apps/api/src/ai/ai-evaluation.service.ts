import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { AiEvaluation } from './ai-evaluation.entity';

/**
 * AI Qualitative Evaluation Service
 *
 * CRITICAL CONSTRAINTS:
 *   - LLM may NOT assign any numeric score component
 *   - All output must be structured JSON
 *   - Raw response stored for audit and reprocessing
 *   - Runs asynchronously after deterministic scoring is complete
 *   - If this fails, scoring is already saved — no data loss
 *
 * The LLM receives:
 *   - Deterministic metrics (read-only context)
 *   - Session behavioral summary
 *   - Final score (already computed — for context only)
 *
 * The LLM returns structured commentary in 5 dimensions.
 */
@Injectable()
export class AiEvaluationService {
    private readonly logger = new Logger(AiEvaluationService.name);
    private readonly PROMPT_VERSION = 'qa-eval-v1.0';

    constructor(
        @InjectRepository(AiEvaluation)
        private evaluationRepo: Repository<AiEvaluation>,
        private config: ConfigService,
    ) { }

    async evaluateAsync(
        sessionId: string,
        qaMetrics: Record<string, any>,
        scoringResult: Record<string, any>,
    ): Promise<void> {
        const apiKey = this.config.get<string>('OPENAI_API_KEY');
        if (!apiKey) {
            this.logger.warn('OPENAI_API_KEY not set — skipping AI evaluation');
            return;
        }

        const prompt = this.buildEvaluationPrompt(qaMetrics, scoringResult);
        const model = 'gpt-4o';

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model,
                    response_format: { type: 'json_object' },
                    messages: [
                        {
                            role: 'system',
                            content: `You are a senior engineering hiring evaluator reviewing a QA engineer's simulation session.
You will receive deterministic behavioral metrics. Your job is to produce structured qualitative commentary.

STRICT RULES:
1. Do NOT assign or suggest any numeric scores.
2. Do NOT say "I would give X/100" or any equivalent.
3. Only provide structured commentary in the 5 required dimensions.
4. Output valid JSON only.`,
                        },
                        { role: 'user', content: prompt },
                    ],
                    temperature: 0.3,   // Low temp for consistency
                    max_tokens: 1200,
                }),
            });

            const data = await response.json() as any;

            if (!response.ok) {
                throw new Error(`OpenAI error: ${data.error?.message}`);
            }

            const rawContent = data.choices?.[0]?.message?.content ?? '{}';
            let parsed: Record<string, any>;

            try {
                parsed = JSON.parse(rawContent);
            } catch {
                throw new Error('LLM returned non-JSON response');
            }

            // Validate required fields — reject if LLM hallucinated numeric scores
            this.validateNoNumericScores(parsed);

            const evaluation = this.evaluationRepo.create({
                sessionId,
                modelUsed: model,
                promptVersion: this.PROMPT_VERSION,
                reasoningSummary: parsed.reasoning_summary ?? '',
                codeClarityAnalysis: parsed.code_clarity ?? '',
                architectureMaturity: parsed.architecture_maturity ?? '',
                stabilityAwareness: parsed.stability_awareness ?? '',
                systemThinking: parsed.system_thinking ?? '',
                strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
                concerns: Array.isArray(parsed.concerns) ? parsed.concerns : [],
                rawLlmResponse: { model, promptVersion: this.PROMPT_VERSION, rawContent, usage: data.usage },
            });

            await this.evaluationRepo.save(evaluation);
            this.logger.log(`AI evaluation saved for session: ${sessionId}`);
        } catch (err) {
            this.logger.error(`AI evaluation failed for ${sessionId}: ${err.message}`);
            // Deliberately do not propagate — scoring has already succeeded
        }
    }

    private buildEvaluationPrompt(
        metrics: Record<string, any>,
        scoring: Record<string, any>,
    ): string {
        return `
## QA Simulation Session Metrics

**Test Stability:**
- Initial failure count: ${metrics.initialFailureCount ?? 'N/A'}
- Final failure count: ${metrics.finalFailureCount ?? 'N/A'}
- Flakiness improvement: ${metrics.flakinessImprovementDelta?.toFixed(1) ?? 'N/A'}%
- Test run attempts: ${metrics.testRunAttempts ?? 'N/A'}
- Flaky tests detected: ${metrics.flakyTestsDetected ?? 0}

**Assertion Quality:**
- Assertions added: ${(metrics.assertionCountFinal ?? 0) - (metrics.assertionCountInitial ?? 0)}
- Negative cases added: ${metrics.negativeCasesAdded ?? 0}

**Behavioral Signals:**
- Retry loops (poor debugging): ${metrics.retryLoopCount ?? 0}
- Terminal debugging ratio: ${((metrics.terminalDebuggingRatio ?? 0) * 100).toFixed(0)}%
- Diff complexity score: ${metrics.diffComplexityScore ?? 0}/100
- Integration breaks: ${metrics.integrationBreaks ?? 0}

**Final Recommendation (computed deterministically, for context only):** ${scoring.recommendation}

---

Provide commentary in this exact JSON format:
{
  "reasoning_summary": "2-3 sentence description of how the candidate approached the problem",
  "code_clarity": "Commentary on code quality, naming, structure",
  "architecture_maturity": "Commentary on systemic thinking, patterns used",
  "stability_awareness": "Commentary on how they approached making tests stable",
  "system_thinking": "Commentary on cross-layer awareness and integration understanding",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "concerns": ["concern 1", "concern 2"]
}
`.trim();
    }

    /**
     * Guards against LLM hallucinating numeric score assignments.
     * Check that none of the text fields contain score-like language.
     */
    private validateNoNumericScores(parsed: Record<string, any>): void {
        const scorePattern = /\b(?:score|rating|give|assign|rank|rate|points?)\b.*\b\d+/gi;
        const textFields = ['reasoning_summary', 'code_clarity', 'architecture_maturity', 'stability_awareness', 'system_thinking'];

        for (const field of textFields) {
            if (scorePattern.test(parsed[field] ?? '')) {
                this.logger.warn(`LLM attempted to assign numeric score in field: ${field} — sanitizing`);
                // Strip the offending sentence rather than discarding entire response
                parsed[field] = (parsed[field] as string).replace(scorePattern, '[score omitted]');
            }
        }
    }
}
