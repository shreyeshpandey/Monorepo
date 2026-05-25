import { useEffect, useMemo, useState } from 'react';
import { Box, Card, CardContent, Grid, Typography, Button, Stack, MenuItem, TextField, Divider, List, ListItem, ListItemText } from '@mui/material';
import { PieChart } from '@mui/x-charts/PieChart';
import { LineChart } from '@mui/x-charts/LineChart';
import { fetchAdoptionMetrics } from './metricsService';
import type { MetricsData } from './types';

const TIME_RANGE_OPTIONS = [30, 90, 180] as const;

type TimeRange = typeof TIME_RANGE_OPTIONS[number];

const cardSx = { height: '100%' } as const;

export default function DashboardMetrics() {
  const [timeRange, setTimeRange] = useState<TimeRange>(90);
  const [loading, setLoading] = useState<boolean>(false);
  const [metrics, setMetrics] = useState<MetricsData | null>(null);

  const load = async (range: TimeRange) => {
    setLoading(true);
    const data = await fetchAdoptionMetrics({ timeRangeDays: range });
    setMetrics(data);
    setLoading(false);
  };

  useEffect(() => {
    void load(timeRange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pieData = useMemo(() => {
    const total = metrics?.totalCount ?? 0;
    const ai = metrics?.aiCount ?? 0;
    const manual = Math.max(0, total - ai);
    return [
      { id: 0, value: ai, label: 'AI' },
      { id: 1, value: manual, label: 'Manual' },
    ];
  }, [metrics]);

  const lineData = useMemo(() => {
    const categories = metrics?.trend.map((t) => t.period) ?? [];
    const ai = metrics?.trend.map((t) => t.ai) ?? [];
    const manual = metrics?.trend.map((t) => t.manual) ?? [];
    return { categories, ai, manual };
  }, [metrics]);

  const hasPieData = useMemo(() => {
    return pieData.reduce((sum, d) => sum + (Number.isFinite(d.value) ? d.value : 0), 0) > 0;
  }, [pieData]);

  const hasLineData = useMemo(() => {
    return (lineData.categories.length > 0) && (lineData.ai.length > 0 || lineData.manual.length > 0);
  }, [lineData]);

  return (
    <Box sx={{ mt: 2 }}>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h6">AI Adoption Metrics</Typography>
        <TextField
          select
          size="small"
          label="Time Range"
          value={timeRange}
          onChange={(e) => setTimeRange(Number(e.target.value) as TimeRange)}
        >
          {TIME_RANGE_OPTIONS.map((opt) => (
            <MenuItem key={opt} value={opt}>{opt} days</MenuItem>
          ))}
        </TextField>
        <Button variant="contained" onClick={() => void load(timeRange)} disabled={loading}>
          {loading ? 'Loading…' : 'Refresh'}
        </Button>
      </Stack>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 3 }}>
          <Card sx={cardSx}>
            <CardContent>
              <Typography variant="caption" color="text.secondary">Adoption Rate</Typography>
              <Typography variant="h4" sx={{ mt: 1 }}>{metrics ? `${Number.isFinite(metrics.adoptionRate) ? metrics.adoptionRate : 0}%` : '—'}</Typography>
              <Typography variant="body2" color="text.secondary">Percent of Test Cases created with TestLensAI</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Card sx={cardSx}>
            <CardContent>
              <Typography variant="caption" color="text.secondary">AI Test Cases</Typography>
              <Typography variant="h4" sx={{ mt: 1 }}>{metrics?.aiCount ?? '—'}</Typography>
              <Typography variant="body2" color="text.secondary">Last {metrics?.timeRangeDays ?? timeRange} days</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Card sx={cardSx}>
            <CardContent>
              <Typography variant="caption" color="text.secondary">Total Test Cases</Typography>
              <Typography variant="h4" sx={{ mt: 1 }}>{metrics?.totalCount ?? '—'}</Typography>
              <Typography variant="body2" color="text.secondary">AI + Manual</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Card sx={cardSx}>
            <CardContent>
              <Typography variant="caption" color="text.secondary">Active QA Users</Typography>
              <Typography variant="h4" sx={{ mt: 1 }}>{metrics?.activeQaCount ?? '—'}</Typography>
              <Typography variant="body2" color="text.secondary">of {metrics?.totalQaCount ?? '—'} total</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={cardSx}>
            <CardContent>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>AI vs Manual Ratio</Typography>
              {hasPieData ? (
                <PieChart
                  series={[{ data: pieData, innerRadius: 50, paddingAngle: 3 }]}
                  height={260}
                />
              ) : (
                <Box sx={{ height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant="body2" color="text.secondary">No data available for the selected period.</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Card sx={cardSx}>
            <CardContent>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>Creation Trend (weekly)</Typography>
              {hasLineData ? (
                <LineChart
                  height={260}
                  series={[
                    { data: lineData.ai, label: 'AI', color: '#1976d2' },
                    { data: lineData.manual, label: 'Manual', color: '#9c27b0' },
                  ]}
                  xAxis={[{ scaleType: 'point', data: lineData.categories }]}
                />
              ) : (
                <Box sx={{ height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant="body2" color="text.secondary">No trend data for the selected period.</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Card sx={cardSx}>
            <CardContent>
              <Typography variant="subtitle1">QA Leaderboard (AI test cases)</Typography>
              <Divider sx={{ my: 1 }} />
              {metrics && metrics.leaderboard.length > 0 ? (
                <List dense>
                  {metrics.leaderboard.map((item) => (
                    <ListItem key={item.user} disableGutters>
                      <ListItemText
                        primary={item.user}
                        secondary={undefined}
                      />
                      <Typography variant="body2" color="text.secondary">{item.count}</Typography>
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" color="text.secondary">No AI activity found in the selected period.</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
