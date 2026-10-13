import { lazy, Suspense, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ClientOnly, Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Activity, ArrowUpRight, Globe2, RefreshCw, ShieldCheck } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Button } from '@/components/ui/button';
import { getAnalytics } from '@/lib/analytics/reports.functions';
import type { ReportRow } from '@/lib/analytics/types';
const VisitorGlobe = lazy(() => import('./visitor-globe'));
const number = (value: number | undefined, live: boolean) => live ? (value ?? 0).toLocaleString() : '—';
function Ranking({ title, rows, live, limit = 10 }: { title: string; rows: ReportRow[]; live: boolean; limit?: number }) {
  const sorted = [...rows].sort((a, b) => (b.metrics[0] ?? 0) - (a.metrics[0] ?? 0)).slice(0, limit);
  const max = Math.max(1, ...sorted.map(r => r.metrics[0] ?? 0));
  return <section className="min-w-0 border-t border-border py-6"><h2 className="text-base font-semibold">{title}</h2>{sorted.length ? <table className="mt-5 w-full text-sm"><tbody>{sorted.map((row, i) => <tr key={`${row.dimensions.join('-')}-${i}`} className="border-b border-border"><td className="py-3 pr-4"><span className="block break-words">{row.dimensions.join(' · ') || 'Unknown'}</span><span className="mt-2 block h-1 w-full bg-muted"><span className="block h-1 bg-verified" style={{ width: `${(row.metrics[0] ?? 0) / max * 100}%` }} /></span></td><td className="w-16 text-right tabular-nums">{number(row.metrics[0], live)}</td></tr>)}</tbody></table> : <p className="py-10 text-sm text-muted-foreground">{live ? 'No data reported for this period.' : 'Awaiting analytics connection.'}</p>}</section>;
}
export function AnalyticsDashboard() {
  const [days, setDays] = useState<7 | 30 | 90>(30); const [selected, setSelected] = useState(''); const [monthly, setMonthly] = useState(false);
  const read = useServerFn(getAnalytics);
  const query = useQuery({ queryKey: ['admin-analytics', days], queryFn: () => read({ data: { days } }), refetchInterval: 60000, refetchIntervalInBackground: false, staleTime: 55000, retry: false });
  const data = query.data; const live = data?.mode === 'live';
  const locations = useMemo(() => (data?.countries ?? []).map(row => ({ country: row.dimensions[0] ?? '', visitors: row.metrics[0] ?? 0 })), [data]);
  const searches = data?.searches.reduce((total, r) => total + (r.metrics[0] ?? 0), 0) ?? 0;
  const visitors = data?.totals[0] ?? 0;
  const returning = data?.returning.find(r => r.dimensions[0] === 'returning')?.metrics[0] ?? 0;
  const cohortTotal = data?.returning.reduce((n, r) => n + (r.metrics[0] ?? 0), 0) ?? 0;
  const metrics: Array<[string, string, string]> = [
    ['Active users', number(data?.realtime.reduce((n, r) => n + (r.metrics[0] ?? 0), 0), live), 'Last 30 minutes'],
    ['Visitors today', number(data?.periods.today, live), 'Unique users · property timezone'],
    ['Visitors · 7 days', number(data?.periods.week, live), 'Unique users'],
    ['Visitors · 30 days', number(data?.periods.month, live), 'Unique users'],
    ['Historical visitors', number(data?.periods.historical, live), 'Available GA4 history'],
    ['Countries reached', number(data?.countries.filter(r => r.dimensions[0] !== '(not set)').length, live), `Selected ${days} days`],
    ['Pageviews', number(data?.totals[1], live), `Selected ${days} days`],
    ['NAAT searches', number(searches, live), 'naat_search events'],
    ['Searches / visitor', live ? (visitors ? searches / visitors : 0).toFixed(2) : '—', 'Selected period'],
    ['Returning visitor rate', live ? (cohortTotal ? returning / cohortTotal * 100 : 0).toFixed(1) + '%' : '—', 'GA4 new / returning cohorts'],
    ['Connected sessions', '—', 'Presence tracking not enabled'],
  ];
  const rows = monthly ? data?.monthly : data?.daily;
  const traffic = [...(rows ?? [])].sort((a, b) => (a.dimensions[0] ?? '').localeCompare(b.dimensions[0] ?? '')).map(row => ({ date: row.dimensions[0], visitors: row.metrics[0] }));
  return <div className="analytics-theme dark min-h-screen bg-background text-foreground">
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
      <div className="flex flex-wrap items-start justify-between gap-6"><div><p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground"><ShieldCheck className="h-4 w-4 text-verified" /> NAAT.SI / PRIVATE ANALYTICS</p><h1 className="mt-3 text-3xl font-semibold sm:text-4xl">Global Visitor Intelligence</h1><p className="mt-3 text-sm text-muted-foreground">{live ? 'Aggregated Google Analytics reports' : 'Preview mode · no visitor measurements or simulated locations'}</p></div><Button asChild variant="outline"><Link to="/account">My account <ArrowUpRight /></Link></Button></div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4"><div className="flex flex-wrap gap-2" role="group" aria-label="Analytics date range">{([7, 30, 90] as const).map(value => <Button key={value} variant={days === value ? 'default' : 'ghost'} aria-pressed={days === value} onClick={() => { setDays(value); setSelected(''); }}>Last {value} days</Button>)}</div><div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="flex items-center gap-2"><Activity className="h-4 w-4 text-verified" /> {query.isFetching ? 'Updating…' : live ? '60-second refresh' : 'Not connected'}</span><Button variant="outline" size="icon" aria-label="Refresh analytics" title="Refresh analytics" disabled={query.isFetching} onClick={() => query.refetch()}><RefreshCw className={query.isFetching ? 'animate-spin' : ''} /></Button></div></div>
      {query.isError && <div role="alert" className="mt-6 border-l-2 border-destructive px-4 py-3 text-sm"><strong>Analytics unavailable.</strong><p className="mt-2">{query.error instanceof Error ? query.error.message : 'Unable to load the reports.'}</p></div>}
      {!live && !query.isError && <p role="status" className="mt-6 border-l-2 border-verified bg-verified-soft px-4 py-3 text-sm">{query.isPending ? 'Checking authorized analytics access…' : 'Google Analytics is not connected. All counts are unavailable; the globe shows Earth only.'}</p>}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">{metrics.map(([label, value, note]) => <article key={label} className="min-w-0 rounded-md border border-border bg-card p-4 sm:p-5"><h2 className="text-xs text-muted-foreground">{label}</h2><p className="mt-3 text-3xl font-semibold tabular-nums">{query.isPending ? '…' : value}</p><p className="mt-3 text-xs text-muted-foreground">{note}</p></article>)}</div>
      <section className="mt-10 border-y border-border py-6"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="flex items-center gap-2 text-lg font-semibold"><Globe2 className="h-5 w-5 text-verified" /> Global reach</h2><p className="mt-2 text-xs text-muted-foreground">Country-level approximate locations · selected period · no precise visitor positions</p></div><label className="flex items-center gap-3 text-xs text-muted-foreground">Country<select aria-label="Select country" value={selected} onChange={e => setSelected(e.target.value)} className="h-10 max-w-48 rounded-md border border-border bg-card px-3 text-foreground"><option value="">All countries</option>{locations.map(p => <option key={p.country} value={p.country}>{p.country}</option>)}</select></label></div><ClientOnly fallback={<div className="flex h-[360px] items-center justify-center text-muted-foreground">Loading Earth…</div>}><Suspense fallback={<div className="h-[360px]" />}><VisitorGlobe locations={locations} selected={selected} onSelect={setSelected} /></Suspense></ClientOnly>{selected && <p className="text-center text-sm text-verified">{selected} · {number(locations.find(p => p.country === selected)?.visitors, live)} visitors</p>}</section>
      <section className="py-8"><div className="flex flex-wrap justify-between gap-4"><h2 className="text-lg font-semibold">Visitor activity</h2><div className="flex gap-2"><Button variant={!monthly ? 'default' : 'ghost'} aria-pressed={!monthly} onClick={() => setMonthly(false)}>Daily</Button><Button variant={monthly ? 'default' : 'ghost'} aria-pressed={monthly} onClick={() => setMonthly(true)}>Monthly · 12 months</Button></div></div><div className="mt-6 h-64 w-full">{traffic.length ? <ResponsiveContainer><AreaChart data={traffic}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={11} /><YAxis stroke="var(--muted-foreground)" fontSize={11} /><Tooltip contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', color: 'var(--foreground)' }} /><Area type="monotone" dataKey="visitors" stroke="var(--verified)" fill="var(--verified-soft)" /></AreaChart></ResponsiveContainer> : <div className="flex h-full items-center justify-center border-b border-border text-sm text-muted-foreground">{live ? 'No traffic reported.' : 'Traffic history appears after analytics is connected.'}</div>}</div></section>
      <div className="grid gap-x-10 md:grid-cols-2 lg:grid-cols-3"><Ranking title="Top 10 countries" rows={data?.countries ?? []} live={live} /><Ranking title="Top cities" rows={data?.cities ?? []} live={live} /><Ranking title="New vs returning" rows={data?.returning ?? []} live={live} /><Ranking title="Traffic sources" rows={data?.sources ?? []} live={live} /><Ranking title="Devices · mobile / desktop / tablet" rows={data?.devices ?? []} live={live} /><Ranking title="NAAT searches by country" rows={data?.searches ?? []} live={live} /><Ranking title="Popular question categories" rows={data?.categories ?? []} live={live} /></div>
      <p className="mt-6 border-t border-border pt-6 text-xs leading-relaxed text-muted-foreground">Only aggregate analytics are displayed. Question text, emails and precise coordinates are never included. GA4 realtime covers the previous 30 minutes, not currently open tabs. {data && live ? `Updated ${new Date(data.updatedAt).toLocaleTimeString()}.` : 'No visitor data has been loaded.'}</p>
    </div>
  </div>;
}