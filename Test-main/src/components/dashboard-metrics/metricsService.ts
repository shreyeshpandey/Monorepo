import axios, { type AxiosError } from 'axios';
import { AZURE_DEVOPS_CONFIG, API_ENDPOINTS } from '../feature-explorer/constants';
import { createApiHeaders } from '../feature-explorer/utils';
import type {
  AdoWorkItem,
  MetricsData,
  MetricsLeaderboardItem,
  MetricsTrendPoint,
  FetchOptions,
} from './types';
import { TESTLENS_AI_TAG } from './types';

type WindowWithEnv = Window & { env?: { ADO_PAT?: string } };
function getPat(): string {
  // Mirror source used in feature-explorer utils
  const w = window as WindowWithEnv;
  const pat = w.env?.ADO_PAT ?? localStorage.getItem('pat') ?? '';
  return pat ?? '';
}

function buildWiqlForTestCases(daysBack: number, withAiTag: boolean): string {
  const tagFilter = withAiTag ? `AND [System.Tags] CONTAINS '${TESTLENS_AI_TAG}'` : '';
  // Exclude removed (soft-deleted) test cases
  const excludeRemoved = `AND [System.State] <> 'Removed'`;
  // Exclude exactly the root iteration path 'Main' (not descendants)
  const excludeRootIteration = `AND [System.IterationPath] <> 'Main'`;
  return `
    SELECT [System.Id]
    FROM WorkItems
    WHERE [System.WorkItemType] = 'Test Case'
      AND [System.CreatedDate] >= @Today - ${daysBack}
      ${excludeRemoved}
      ${excludeRootIteration}
      ${tagFilter}
    ORDER BY [System.CreatedDate] DESC
  `;
}

async function runWiql(query: string): Promise<number[]> {
  const { organization, projectName } = AZURE_DEVOPS_CONFIG;
  const url = API_ENDPOINTS.WIQL_QUERY(organization, projectName);
  try {
    const resp = await axios.post(
      url,
      { query },
      { headers: createApiHeaders(true) }
    );
    const items = (resp.data?.workItems || []) as { id: number }[];
    return items.map((w) => w.id);
  } catch (err: unknown) {
    const axErr = err as AxiosError<unknown>;
    // eslint-disable-next-line no-console
    console.warn('[metrics] WIQL request failed', {
      url,
      query,
      status: axErr.response?.status,
      error: axErr.response?.data ?? axErr.message,
    });
    throw err;
  }
}

async function fetchWorkItems(ids: number[]): Promise<AdoWorkItem[]> {
  if (!ids.length) return [];
  const { organization, projectName } = AZURE_DEVOPS_CONFIG;
  const headers = createApiHeaders();
  const results: AdoWorkItem[] = [];
  const chunkSize = 180; // stay under 200 id limit per request
  for (let i = 0; i < ids.length; i += chunkSize) {
    const chunk = ids.slice(i, i + chunkSize);
    const url = API_ENDPOINTS.WORK_ITEMS(
      organization,
      projectName,
      chunk.join(',')
    );
    const resp = await axios.get(url, { headers });
    const vals = (resp.data?.value || []) as AdoWorkItem[];
    results.push(...vals);
  }
  return results;
}

function toWeekKey(dateStr: string): string {
  // Produce YYYY-Www (ISO-ish)
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return 'Unknown';
  // Adjust to Thursday to get ISO week number reliably
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  const year = date.getUTCFullYear();
  const week = String(weekNo).padStart(2, '0');
  return `${year}-W${week}`;
}

export async function fetchAdoptionMetrics(options: FetchOptions = {}): Promise<MetricsData> {
  const timeRangeDays = options.timeRangeDays ?? 90;

  // If PAT is missing, avoid hitting the API and return zeros gracefully
  const pat = getPat();
  if (!pat) {
    console.warn('[metrics] Skipping metrics fetch: missing Azure DevOps PAT.');
    return {
      totalCount: 0,
      aiCount: 0,
      adoptionRate: 0,
      activeQaCount: 0,
      totalQaCount: 0,
      leaderboard: [],
      trend: [],
      timeRangeDays,
    };
  }

  try {
    // Query IDs
    const [allIds, aiIds] = await Promise.all([
      runWiql(buildWiqlForTestCases(timeRangeDays, false)),
      runWiql(buildWiqlForTestCases(timeRangeDays, true)),
    ]);

    // Use fetched items to avoid counting deleted/missing work items
    // (WIQL may return IDs that 404 on details fetch if deleted)

    // Fetch details only for needed sets
    const [allItemsRaw, aiItemsRaw] = await Promise.all([
      fetchWorkItems(allIds),
      fetchWorkItems(aiIds),
    ]);

    // Filter out soft-deleted (Removed) items defensively
    const notRemoved = (wi: AdoWorkItem) => {
      const state = wi.fields?.['System.State'];
      return (state ?? '').toLowerCase() !== 'removed';
    };
    // Strictly exclude items pinned to the root iteration 'Main'
    const notRootMainIteration = (wi: AdoWorkItem) => (wi.fields?.['System.IterationPath'] ?? '') !== 'Main';

    const allItems = allItemsRaw.filter((wi) => notRemoved(wi) && notRootMainIteration(wi));
    const aiItems = aiItemsRaw.filter((wi) => notRemoved(wi) && notRootMainIteration(wi));

    // Final counts based on existing, not-Removed items
    const totalCount = allItems.length;
    const aiCount = aiItems.length;

    // Distinct QA counts (by CreatedBy uniqueName/displayName)
    const allCreators = new Set<string>();
    const aiCreators = new Set<string>();

    const getCreator = (wi: AdoWorkItem): string => {
      const cb = wi.fields?.['System.CreatedBy'];
      if (!cb) return 'Unknown';
      if (typeof cb === 'string') return cb;
      const maybe = cb as { displayName?: string; uniqueName?: string };
      return maybe.uniqueName || maybe.displayName || 'Unknown';
    };

    allItems.forEach((wi) => allCreators.add(getCreator(wi)));
    aiItems.forEach((wi) => aiCreators.add(getCreator(wi)));

    const totalQaCount = allCreators.size;
    const activeQaCount = aiCreators.size;

    // Leaderboard from AI items
    const counts = new Map<string, number>();
    aiItems.forEach((wi) => {
      const who = getCreator(wi);
      counts.set(who, (counts.get(who) ?? 0) + 1);
    });
    const leaderboard: MetricsLeaderboardItem[] = Array.from(counts.entries())
      .map(([user, count]) => ({ user, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Trend by week for AI and Manual
    const aiByWeek = new Map<string, number>();
    const allByWeek = new Map<string, number>();
    const pushWeek = (map: Map<string, number>, key: string) => map.set(key, (map.get(key) ?? 0) + 1);

    allItems.forEach((wi) => {
      const created = wi.fields?.['System.CreatedDate'];
      if (!created) return;
      const wk = toWeekKey(created);
      pushWeek(allByWeek, wk);
    });

    aiItems.forEach((wi) => {
      const created = wi.fields?.['System.CreatedDate'];
      if (!created) return;
      const wk = toWeekKey(created);
      pushWeek(aiByWeek, wk);
    });

    // Build a sorted list of weeks from both maps
    const weeks = Array.from(new Set<string>([...allByWeek.keys(), ...aiByWeek.keys()]))
      .sort();

    const trend: MetricsTrendPoint[] = weeks.map((wk) => {
      const total = allByWeek.get(wk) ?? 0;
      const ai = aiByWeek.get(wk) ?? 0;
      const manual = Math.max(0, total - ai);
      return { period: wk, ai, manual, total };
    });

    const adoptionRate = totalCount === 0 ? 0 : Math.round((aiCount / totalCount) * 1000) / 10; // 1 decimal

    return {
      totalCount,
      aiCount,
      adoptionRate,
      activeQaCount,
      totalQaCount,
      leaderboard,
      trend,
      timeRangeDays,
    };
  } catch (e) {
    // In case of error, return zeros rather than throw (UI will show empty state)
    return {
      totalCount: 0,
      aiCount: 0,
      adoptionRate: 0,
      activeQaCount: 0,
      totalQaCount: 0,
      leaderboard: [],
      trend: [],
      timeRangeDays,
    };
  }
}
