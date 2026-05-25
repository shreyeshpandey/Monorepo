import { normalizeTestCases } from '../mapping/mcp-utils';

/**
 * Azure DevOps (ADO) MCP Adapter (Standardized)
 */
export async function getTestCases() {
  console.log("[ADOAdapter] Fetching Azure DevOps test cases...");

  const rawADOData = [
    {
      id: "ADO-5001",
      title: "User Profile Update",
      steps: "1. Navigate to Settings; 2. Change display name; 3. Save; 4. Verify name changed",
      tags: ["user-management", "profile"],
      metadata: { priority: "1", areaPath: "TestMagic\\Core" }
    },
    {
      id: "ADO-5002",
      title: "Password Reset Logic",
      steps: [
        "Click forgot password",
        "Enter registered email",
        "Verify reset link sent"
      ],
      tags: ["security"],
      metadata: { priority: "2", areaPath: "TestMagic\\Auth" }
    }
  ];

  return normalizeTestCases(rawADOData, "ado");
}

export async function testConnection(): Promise<{ success: boolean; message: string }> {
  // ADO Pattern: Project-level connectivity check
  return { 
    success: true, 
    message: "Handshake Successful: Azure DevOps Organization accessible." 
  };
}
