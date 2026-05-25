import fs from 'fs';
import path from 'path';

const BASELINES_DIR = path.join(process.cwd(), 'data', 'visual', 'baselines');
const ACTUALS_DIR = path.join(process.cwd(), 'data', 'visual', 'actuals');

/**
 * VisualService: The Sight Engine of TestMagic.
 * Manages the persistence and governance of optical baselines.
 */
class VisualService {
  constructor() {
    this.ensureDirs();
  }

  ensureDirs() {
    [BASELINES_DIR, ACTUALS_DIR].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  /**
   * Retrieves the baseline path for a given test unit.
   */
  getBaselinePath(unitId) {
    return path.join(BASELINES_DIR, `${unitId}.png`);
  }

  /**
   * Checks if a baseline exists for a given test unit.
   */
  hasBaseline(unitId) {
    return fs.existsSync(this.getBaselinePath(unitId));
  }

  /**
   * Saves a new actual screenshot for a mission.
   */
  saveActual(unitId, missionId, buffer) {
    const filename = `${unitId}_${missionId}.png`;
    const actualPath = path.join(ACTUALS_DIR, filename);
    fs.writeFileSync(actualPath, buffer);
    return `/api/visual/actuals/${filename}`;
  }

  /**
   * Hybrid Governance: Promote an actual to baseline.
   */
  promoteToBaseline(unitId, actualPath) {
    const baselinePath = this.getBaselinePath(unitId);
    const sourcePath = path.join(process.cwd(), actualPath.replace('/api/visual', 'data/visual'));
    
    if (fs.existsSync(sourcePath)) {
      fs.copyFileSync(sourcePath, baselinePath);
      return true;
    }
    return false;
  }

  /**
   * Retrieves the drift status for a unit.
   */
  getVisualState(unitId) {
    return {
      hasBaseline: this.hasBaseline(unitId),
      baselineUrl: this.hasBaseline(unitId) ? `/api/visual/baselines/${unitId}.png` : null
    };
  }
}

export const visualService = new VisualService();
