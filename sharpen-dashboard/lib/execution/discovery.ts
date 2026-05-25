import fs from 'fs';
import path from 'path';

/**
 * Execution Discovery Service
 * 
 * Responsible for scanning the unified automation-repo 
 * to identify deterministic unit scripts.
 */
export function getAllTestFiles(repoPath: string): string[] {
  const absoluteDir = path.resolve(process.cwd(), repoPath);
  
  if (!fs.existsSync(absoluteDir)) {
    console.warn(`[Discovery] Target repository path not found: ${absoluteDir}`);
    return [];
  }

  const files: string[] = [];
  
  function scan(dir: string) {
    const list = fs.readdirSync(dir);
    list.forEach(file => {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      
      if (stat && stat.isDirectory()) {
        if (file !== 'node_modules' && !file.startsWith('.')) {
          scan(fullPath);
        }
      } else {
        if (file.endsWith('.spec.js') || file.endsWith('.test.js') || 
            file.endsWith('.spec.ts') || file.endsWith('.test.ts')) {
          // Return relative path from repo root
          files.push(path.relative(absoluteDir, fullPath).replace(/\\/g, '/'));
        }
      }
    });
  }

  scan(absoluteDir);
  return files;
}
