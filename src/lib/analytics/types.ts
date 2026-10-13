export type ReportRow = { dimensions: string[]; metrics: number[] };
export type AnalyticsReport = {
  mode: 'unconfigured' | 'live';
  updatedAt: string;
  range: number;
  realtime: ReportRow[];
  totals: number[];
  periods: { today: number; week: number; month: number; historical: number };
  countries: ReportRow[];
  cities: ReportRow[];
  daily: ReportRow[];
  monthly: ReportRow[];
  returning: ReportRow[];
  sources: ReportRow[];
  devices: ReportRow[];
  searches: ReportRow[];
  categories: ReportRow[];
};