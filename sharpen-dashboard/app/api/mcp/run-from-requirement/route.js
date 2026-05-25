import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { IntelligenceService } from '@/services/intelligence-service';
import { AIService } from '@/services/ai-service';
import { executeScripts } from '@/lib/execution/scriptExecutor';
import { createBug } from '@/lib/adapters/jiraAdapter';

export const dynamic = 'force-dynamic';

/**
 * MCP Requirement → Execution Autonomous Flow
 * 
 * POST /api/mcp/run-from-requirement
 * Body: { requirement: "...", mode: "generate" }
 */
export async function POST(request) {
  console.log("[MCP API] Starting full flow from requirement...");

  try {
    const body = await request.json();
    const { requirement } = body;

    if (!requirement) {
      return NextResponse.json({ 
        success: false, 
        message: "Requirement text is required." 
      }, { status: 400 });
    }

    // --- Phase 1: Requirement Synthesis ---
    console.log("[MCP API] (Phase 1) Generating test cases...");
    const testCases = await IntelligenceService.generateTestCasesFromRequirement(requirement);

    if (testCases.length === 0) {
        return NextResponse.json({
            success: false,
            message: "No test cases could be generated from the provided requirement."
        }, { status: 422 });
    }
    console.log(`[MCP API] Generated ${testCases.length} test cases.`);

    // --- Phase 1.5: Priority Sorting ---
    console.log("[MCP API] (Phase 1.5) Executing high priority tests first...");
    const priorityWeight = { high: 3, medium: 2, low: 1, critical: 4 };
    testCases.sort((a, b) => (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0));

    // --- Phase 2 & 3: Script Generation & Persistence ---
    const scriptsDirectory = path.join(process.cwd(), 'automation-repo', 'generated');
    if (!fs.existsSync(scriptsDirectory)) {
        fs.mkdirSync(scriptsDirectory, { recursive: true });
    }

    const mappedScripts = [];
    const timestamp = Date.now();

    for (let i = 0; i < testCases.length; i++) {
        const testCase = testCases[i];
        console.log(`[MCP API] (Phase 2) Generating script for: ${testCase.title}`);
        const scriptCode = IntelligenceService.generateScript(testCase);
        
        const fileName = `generated_test_${timestamp}_${i}.spec.js`;
        const filePath = path.join(scriptsDirectory, fileName);
        
        console.log(`[MCP API] (Phase 3) Saving script to: ${fileName}`);
        fs.writeFileSync(filePath, scriptCode);

        mappedScripts.push({
            testCaseId: testCase.id,
            testName: testCase.title,
            priority: testCase.priority,
            script: {
                name: fileName,
                path: path.join('generated', fileName)
            }
        });
    }

    // --- Phase 4: Execution ---
    console.log("[MCP API] (Phase 4) Executing generated scripts...");
    const repoPath = "./automation-repo";
    const results = await executeScripts(mappedScripts, repoPath, (testName, message) => {
        console.log(`[MCP FullFlow] [${testName}] ${message}`);
    });

    // --- Phase 5: Diagnostics & Bug Creation ---
    console.log("[MCP API] (Phase 5) Processing results and diagnostics...");
    for (const res of results) {
        if (res.status === 'failed') {
            const testCase = testCases.find(tc => tc.id === res.testCaseId);
            if (testCase) {
                try {
                    // AI Analysis
                    const analysis = await AIService.analyzeFailure({
                      testName: res.testName,
                      error: res.error || "Execution fault",
                      logs: res.logs ? res.logs.map(l => l.message) : []
                    });
                    res.analysis = analysis;

                    // Bug Creation
                    const bugPayload = IntelligenceService.formatBug(testCase, res);
                    const bugResponse = await createBug(bugPayload);
                    res.bug = {
                        id: bugResponse.issueId,
                        status: bugResponse.status,
                        key: bugResponse.key
                    };
                } catch (diagError) {
                    console.error(`[MCP API] Diagnostic failure for ${testCase.title}:`, diagError);
                }
            }
        }
    }

    return NextResponse.json({
      success: true,
      testCases,
      results
    });

  } catch (error) {
    console.error("[MCP API] Full Flow Error:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.message || "Failed to execute autonomous QA flow." 
    }, { status: 500 });
  }
}
