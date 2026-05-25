import fs from 'fs';
import path from 'path';

/**
 * Mapping Service
 * Connects Zephyr Test Case IDs to Playwright Script files using a static mapping file.
 */

export interface MappedTest {
  testCaseId: string;
  testName: string;
  priority?: 'low' | 'medium' | 'high' | 'critical';
  isFlaky?: boolean;
  script: {
    name: string;
    path: string;
  };
}

/**
 * Maps a list of Zephyr test cases to their corresponding discovered Playwright scripts.
 * 
 * @param testCases - List of test case objects from Zephyr.
 * @param availableScripts - List of discovered scripts from the repository.
 * @returns Array of mapped test cases with script metadata.
 */
export function mapTestCasesToScripts(testCases: any[], availableScripts: any[]): MappedTest[] {
  console.log("[Mapping] Mapping test cases to scripts...");
  
  // 1. Read the mapping file
  const mappingPath = path.resolve(process.cwd(), 'lib/mapping/testMapping.json');
  let mapping: Record<string, string> = {};
  
  try {
    const data = fs.readFileSync(mappingPath, 'utf8');
    mapping = JSON.parse(data);
  } catch (error) {
    console.error(`[Mapping] Error reading mapping file: ${error instanceof Error ? error.message : String(error)}`);
    return [];
  }

  const mappedResults: MappedTest[] = [];

  // 2. Process each test case
  for (const tc of testCases) {
    const scriptName = mapping[tc.id];

    if (!scriptName) {
      console.log(`[Mapping] Skipping ${tc.id} (no mapping found in testMapping.json)`);
      continue;
    }

    // 3. Find the script in the available list
    const foundScript = availableScripts.find(s => s.name === scriptName);

    if (foundScript) {
      console.log(`[Mapping] Mapped ${tc.id} → ${scriptName}`);
      mappedResults.push({
        testCaseId: tc.id,
        testName: tc.name,
        script: {
          name: foundScript.name,
          path: foundScript.path
        }
      });
    } else {
      console.error(`[Mapping] ⚠️ Mapped script "${scriptName}" for ${tc.id} was not found in the repository scan.`);
    }
  }

  return mappedResults;
}
