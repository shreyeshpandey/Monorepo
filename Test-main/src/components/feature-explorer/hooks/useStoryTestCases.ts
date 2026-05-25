import { useEffect, useState } from 'react';
import axios from 'axios';
import { AZURE_DEVOPS_CONFIG } from '../constants';
import { createApiHeaders } from '../utils';

export interface TestCase {
  id: string;
  title: string;
  state: string;
  steps?: string;
  expectedResults?: string;
  tags?: string[];
}

export function useStoryTestCases(storyId: string) {
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!storyId) return;
    setLoading(true);
    setError(null);
    async function fetchTestCases() {
      try {
        // Fetch story with relations using config
        const { organization, projectName } = AZURE_DEVOPS_CONFIG;
        const url = `https://dev.azure.com/${organization}/${projectName}/_apis/wit/workitems/${storyId}?$expand=relations&api-version=7.1`;
        const response = await axios.get(url, {
          headers: createApiHeaders(),
        });
        const relations = response.data.relations || [];
        const testCaseIds = relations
          .filter((rel: any) => rel.rel === 'Microsoft.VSTS.Common.TestedBy-Forward')
          .map((rel: any) => {
            const match = rel.url.match(/(\d+)$/);
            return match ? match[1] : null;
          })
          .filter(Boolean);
        if (testCaseIds.length === 0) {
          setTestCases([]);
          setLoading(false);
          return;
        }
        // Fetch test case details using config
        const detailsUrl = `https://dev.azure.com/${organization}/${projectName}/_apis/wit/workitems?ids=${testCaseIds.join(',')}&$expand=fields&api-version=7.1`;
        const detailsResp = await axios.get(detailsUrl, {
          headers: createApiHeaders(),
        });
        const cases = (detailsResp.data.value || []).map((item: any) => ({
          id: item.id,
          title: item.fields['System.Title'] || 'Untitled Test Case',
          state: item.fields['System.State'] || 'Unknown',
          steps: item.fields['Microsoft.VSTS.TCM.Steps'] || '',
          expectedResults: item.fields['Microsoft.VSTS.TCM.ExpectedResult'] || '',
          tags: (item.fields['System.Tags'] ? item.fields['System.Tags'].split(';').map((t: string) => t.trim()) : []),
        }));
        setTestCases(cases);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch test cases');
      } finally {
        setLoading(false);
      }
    }
    fetchTestCases();
  }, [storyId]);

  return { testCases, loading, error };
}
