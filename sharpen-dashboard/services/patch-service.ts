import fs from 'fs';
import path from 'path';

const PATCHES_PATH = path.join(process.cwd(), 'data', 'patches.json');

export interface Patch {
  id: string;
  testName: string;
  code: string;
  status: 'proposed' | 'approved' | 'rejected';
  timestamp: string;
}

function ensureDirectory() {
  const dir = path.dirname(PATCHES_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function getAllPatches(): Patch[] {
  if (!fs.existsSync(PATCHES_PATH)) return [];
  try {
    const data = fs.readFileSync(PATCHES_PATH, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

export function savePatch(patch: Patch) {
  ensureDirectory();
  const patches = getAllPatches();
  const index = patches.findIndex(p => p.id === patch.id);
  if (index >= 0) {
    patches[index] = patch;
  } else {
    patches.push(patch);
  }
  fs.writeFileSync(PATCHES_PATH, JSON.stringify(patches, null, 2));
}

export function approvePatch(testName: string) {
  const patches = getAllPatches();
  const patch = patches.find(p => p.testName === testName && p.status === 'proposed');
  
  if (patch) {
    patch.status = 'approved';
    patch.timestamp = new Date().toISOString();
    savePatch(patch);
    return patch;
  }
  
  // Create a default patch if none exists (simulation)
  const newPatch: Patch = {
    id: `patch_${Date.now()}`,
    testName,
    code: "// AI Stabilized Path\nawait page.click('.re-routed-selector');",
    status: 'approved',
    timestamp: new Date().toISOString()
  };
  savePatch(newPatch);
  return newPatch;
}
