import fs from 'fs';
import path from 'path';

export const patchService = {
  /**
   * Physically modifies the Playwright script file to apply the Gemini patch.
   */
  async applyPatch(
    repoPath: string, 
    scriptPath: string, 
    healingPatch: { patchType: string, patchValue: string, targetSelector?: string }
  ): Promise<boolean> {
    try {
      const absolutePath = path.resolve(process.cwd(), repoPath, scriptPath);
      
      if (!fs.existsSync(absolutePath)) {
        console.error(`[PatchService] Script not found: ${absolutePath}`);
        return false;
      }

      let content = fs.readFileSync(absolutePath, 'utf-8');

      if (healingPatch.patchType === 'selector' && healingPatch.targetSelector) {
        // Find exact matches of the string inside quotes (single or double or backticks)
        const escapedTarget = healingPatch.targetSelector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(['"\`])${escapedTarget}(['"\`])`, 'g');
        
        if (regex.test(content)) {
          content = content.replace(regex, `$1${healingPatch.patchValue}$2`);
          console.log(`[PatchService] Physically patched selector in ${scriptPath}`);
        } else {
          // Fallback: literal string replace if regex fails
          if (content.includes(healingPatch.targetSelector)) {
             content = content.split(healingPatch.targetSelector).join(healingPatch.patchValue);
          } else {
             console.warn(`[PatchService] Target selector "${healingPatch.targetSelector}" not found in file.`);
             return false;
          }
        }
      } else if (healingPatch.patchType === 'config') {
        // Prepend a config override if possible, though env var is safer
        console.log(`[PatchService] Skipping physical config patch. Will rely on CORTEX_HEAL_PATCH env var.`);
        return false;
      } else {
        return false;
      }

      fs.writeFileSync(absolutePath, content, 'utf-8');
      return true;

    } catch (err) {
      console.error(`[PatchService] Failed to apply physical patch:`, err);
      return false;
    }
  }
};
