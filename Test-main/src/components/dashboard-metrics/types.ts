// Generic identity reference returned by Azure DevOps fields like System.CreatedBy
export interface AdoIdentityRef {
  displayName?: string;
  uniqueName?: string; // usually email
}

// Minimal set of fields we need from ADO Work Items for metrics
export interface AdoWorkItemFields {
  'System.Title'?: string;
  'System.State'?: string;
  'System.CreatedDate'?: string; // ISO string
  'System.CreatedBy'?: AdoIdentityRef | string;
  'System.Tags'?: string; // semicolon-delimited
  'System.WorkItemType'?: string;
  'System.IterationPath'?: string;
  'System.AreaPath'?: string;
}

export interface AdoWorkItem {
  id: number;
  fields: AdoWorkItemFields;
}

export interface WiqlWorkItemsResponse {
  workItems?: { id: number; url?: string }[];
}

export interface MetricsLeaderboardItem {
  user: string; // display name or email
  count: number;
}

export interface MetricsTrendPoint {
  period: string; // e.g., 2025-08-18 (start of ISO week)
  ai: number;
  manual: number;
  total: number;
}

export interface MetricsData {
  totalCount: number;
  aiCount: number;
  adoptionRate: number; // 0-100
  activeQaCount: number;
  totalQaCount: number;
  leaderboard: MetricsLeaderboardItem[];
  trend: MetricsTrendPoint[];
  timeRangeDays: number;
}

export interface FetchOptions {
  timeRangeDays?: number; // default 90
}

// export interface CoverageImpact {
//   // Placeholder for future coverage metrics. Keeping types ready for extension.
//   // For example: storiesTouched: number; storiesWithAITests: number; percentStoriesCovered: number;
// }

export const TESTLENS_AI_TAG = 'TestLensAIGenerated';
