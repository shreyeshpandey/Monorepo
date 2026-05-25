const { IntelligenceService } = require('./services/intelligence-service');
const dotenv = require('dotenv');
dotenv.config();

async function testCortex() {
  console.log("--- Testing Cortex (Gemini 1.5 Flash) ---");
  const requirement = "As a guest user, I want to search for 'Playwright' on the landing page and verify the results appear.";
  
  try {
    const testCases = await IntelligenceService.generateTestCasesFromRequirement(requirement);
    console.log("SYNTHeSIZED TEST CASES:");
    console.log(JSON.stringify(testCases, null, 2));
    
    if (testCases.length > 0) {
      console.log("\nPASS: Cortex generated valid structured units.");
    } else {
      console.log("\nFAIL: Cortex returned an empty set.");
    }
  } catch (err) {
    console.error("CRITICAL ERROR:", err);
  }
}

testCortex();
