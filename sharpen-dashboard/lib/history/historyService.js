import fs from 'fs';
import path from 'path';

const DATA_PATH = path.join(process.cwd(), 'data', 'executions.json');

/**
 * Ensures the data directory exists
 */
function ensureDirectory() {
  const dir = path.dirname(DATA_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Saves a test execution to the persistent history store
 * @param {Object} execution - The execution data to store
 */
function saveExecution(execution) {
  console.log("Saving execution...");
  
  try {
    ensureDirectory();
    
    // Enrich with metadata
    const enrichedExecution = {
      id: execution.id || `run_${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...execution
    };

    let executions = [];
    if (fs.existsSync(DATA_PATH)) {
      const fileContent = fs.readFileSync(DATA_PATH, 'utf8');
      executions = JSON.parse(fileContent || '[]');
    }

    executions.push(enrichedExecution);
    fs.writeFileSync(DATA_PATH, JSON.stringify(executions, null, 2), 'utf8');
    
    console.log("Execution saved successfully");
    return enrichedExecution;
  } catch (error) {
    console.error("Failed to save execution:", error);
    throw error;
  }
}

/**
 * Retrieves all executions from the history store, sorted by latest first
 * @returns {Array} List of executions
 */
function getAllExecutions() {
  try {
    if (!fs.existsSync(DATA_PATH)) {
      return [];
    }

    const fileContent = fs.readFileSync(DATA_PATH, 'utf8');
    const executions = JSON.parse(fileContent || '[]');
    
    // Sort by timestamp descending (latest first)
    return executions.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  } catch (error) {
    console.error("Failed to retrieve executions:", error);
    return [];
  }
}

/**
 * Retrieves a single execution by ID
 * @param {string} id - The execution ID
 * @returns {Object|null} The execution data or null if not found
 */
function getExecutionById(id) {
  try {
    const executions = getAllExecutions();
    return executions.find(e => e.id === id) || null;
  } catch (error) {
    console.error("Failed to retrieve execution by ID:", error);
    return null;
  }
}

/**
 * Aggregates all test results across executions, grouped by test name
 * @returns {Object} Grouped statuses { "Test Name": ["passed", "failed", ...] }
 */
function getTestHistory() {
  console.log("Aggregating test history...");
  try {
    const executions = getAllExecutions();
    const testHistory = {};

    executions.forEach(run => {
      if (!run.results) return;
      run.results.forEach(result => {
        if (!testHistory[result.name]) {
          testHistory[result.name] = [];
        }
        testHistory[result.name].push(result.status);
      });
    });

    return testHistory;
  } catch (error) {
    console.error("Failed to aggregate test history:", error);
    return {};
  }
}

/**
 * Identifies flaky tests by checking for inconsistent (passed AND failed) status history
 * @returns {Array} List of analysis objects { testName, statusHistory, flaky, failureRate }
 */
function getFlakyTests() {
  console.log("Detecting flaky tests...");
  try {
    const executions = getAllExecutions();
    const history = {};
    const lastRunIds = {};

    executions.forEach(run => {
      if (!run.results) return;
      run.results.forEach(result => {
        if (!history[result.name]) {
          history[result.name] = [];
        }
        history[result.name].push(result.status);
        
        // Track the most recent run ID for this test
        // If it failed, we definitely want that ID for analysis
        if (!lastRunIds[result.name] || result.status === 'failed') {
          lastRunIds[result.name] = run.id;
        }
      });
    });

    const flakyTests = [];
    Object.entries(history).forEach(([testName, statuses]) => {
      const hasPassed = statuses.includes('passed');
      const hasFailed = statuses.includes('failed');
      const hasHealed = statuses.includes('recovered'); 
      
      const total = statuses.length;
      const failedCount = statuses.filter(s => s === 'failed').length;
      const healedCount = statuses.filter(s => s === 'recovered').length;
      
      const failureRate = total > 0 ? (failedCount / total).toFixed(2) : 0;
      const healingEfficacy = total > 0 ? (healedCount / total).toFixed(2) : 0;

      flakyTests.push({
        testName,
        statusHistory: statuses,
        flaky: (hasPassed || hasHealed) && hasFailed,
        failureRate: parseFloat(failureRate),
        healingEfficacy: parseFloat(healingEfficacy),
        totalRuns: total,
        lastRunId: lastRunIds[testName]
      });
    });

    return flakyTests;
  } catch (error) {
    console.error("Failed to detect flaky tests:", error);
    return [];
  }
}

/**
 * Calculates execution trends grouped by date
 * @returns {Array} List of trend objects per date
 */
function getExecutionTrends() {
  console.log("Calculating execution trends...");
  try {
    const executions = getAllExecutions();
    const grouped = {};

    executions.forEach(exec => {
      const date = exec.timestamp.split('T')[0]; // Format: YYYY-MM-DD
      if (!grouped[date]) {
        grouped[date] = { totalTests: 0, totalPassed: 0, totalFailed: 0, totalRecovered: 0 };
      }
      
      const summary = exec.summary || {};
      grouped[date].totalTests += summary.total || 0;
      grouped[date].totalPassed += summary.passed || 0;
      grouped[date].totalFailed += summary.failed || 0;
      grouped[date].totalRecovered += summary.recovered || 0;
    });

    const trends = Object.entries(grouped).map(([date, data]) => {
      return {
        date,
        totalTests: data.totalTests,
        passRate: data.totalTests > 0 ? Number((data.totalPassed / data.totalTests).toFixed(2)) : 0,
        failureRate: data.totalTests > 0 ? Number((data.totalFailed / data.totalTests).toFixed(2)) : 0,
        recoveryRate: data.totalTests > 0 ? Number((data.totalRecovered / data.totalTests).toFixed(2)) : 0
      };
    });

    // Sort by date ascending
    return trends.sort((a, b) => new Date(a.date) - new Date(b.date));
  } catch (error) {
    console.error("Failed to calculate execution trends:", error);
    return [];
  }
}

export {
  saveExecution,
  getAllExecutions,
  getExecutionById,
  getTestHistory,
  getFlakyTests,
  getExecutionTrends
};
