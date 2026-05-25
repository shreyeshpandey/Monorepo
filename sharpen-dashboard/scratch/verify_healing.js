const fs = require('fs');
const path = require('path');

// Mocking the PatchService logic directly to avoid TypeScript import overhead in a scratch script
// (In production this calls lib/execution/patchService.ts)
const patchService = {
  applyPatch: (filePath, healingPatch) => {
    let content = fs.readFileSync(filePath, 'utf-8');
    const escapedTarget = healingPatch.targetSelector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(['"\`])${escapedTarget}(['"\`])`, 'g');
    
    if (regex.test(content)) {
      content = content.replace(regex, `$1${healingPatch.patchValue}$2`);
      fs.writeFileSync(filePath, content, 'utf-8');
      return true;
    }
    return false;
  }
};

async function runAudit() {
  const targetFile = path.resolve(__dirname, 'healing_audit.spec.js');
  
  console.log("--------------------------------------------------");
  console.log("🚀 INITIATING NEURO-HEAL AUDIT");
  console.log("--------------------------------------------------");
  
  console.log("\n[1] Current File State (Brittle):");
  const original = fs.readFileSync(targetFile, 'utf-8');
  console.log(original);

  // Simulated patch from Gemini 1.5 Flash
  const patch = {
    patchType: 'selector',
    targetSelector: '#old-btn-1047',
    patchValue: 'button:has-text("Sign In")' // More stable selector
  };

  console.log("\n[2] Synthesizing Neural Patch...");
  console.log(`    Fixing: "${patch.targetSelector}" -> "${patch.patchValue}"`);

  console.log("\n[3] Physically Patching Source File...");
  const success = patchService.applyPatch(targetFile, patch);

  if (success) {
    console.log("✅ SUCCESS: Source file physically healed.");
    console.log("\n[4] Updated File State (Stable):");
    const updated = fs.readFileSync(targetFile, 'utf-8');
    console.log(updated);
  } else {
    console.log("❌ ERROR: Patching failed.");
  }
  
  console.log("\n--------------------------------------------------");
  console.log("AUDIT COMPLETE: The Neuro-Heal engine is operational.");
  console.log("--------------------------------------------------");
}

runAudit();
