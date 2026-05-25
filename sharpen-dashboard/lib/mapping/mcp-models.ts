/**
 * Unified Model Context Protocol (MCP) Models
 * 
 * Standardizes test case and step definitions across all disparate 
 * TCM providers (Zephyr, ADO, Jira).
 */

export interface TestCase {
  id: string;
  title: string;
  steps: TestCaseStep[];
  priority: 'high' | 'medium' | 'low' | 'critical';
  tags: string[];
  metadata?: Record<string, any>;
}

export interface TestCaseStep {
  index: number;
  text: string;
  expectedResult?: string;
}

export type TCMProvider = 'zephyr' | 'ado' | 'manual' | 'requirement';
