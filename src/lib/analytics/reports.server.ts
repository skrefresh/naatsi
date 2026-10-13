import { z } from 'zod';
import type { AnalyticsReport, ReportRow } from './types';

const accountSchema = z.object({ client_email: z.string().email(), private_key: z.string().min(1), token_uri: z.literal('https://oauth2.googleapis.com/token').optional() });
const b64 = (value: Uint8Array) => btoa(Array.from(value, c => String.fromCharCode(c)).join('')).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
const encoded = (value: unknown) => b64(new TextEncoder().encode(JSON.stringify(value)));

async function accessToken(raw: string) {
  const account = accountSchema.parse(JSON.parse(raw));
  const pem = account.private_key.replace(/-----[^-]+-----/g, '').replace(/\s/g, '');
  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), c => c.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${encoded({ alg: 'RS256', typ: 'JWT' })}.${encoded({ iss: account.client_email, scope: 'https://www.googleapis.com/auth/analytics.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned));
  const response = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${b64(new Uint8Array(signature))}` }) });
  if (!response.ok) throw new Error(`Google authorization failed (${response.status}). Check the service account configuration.`);
  const body = await response.json() as { access_token?: string };
  if (!body.access_token) throw new Error('Google did not authorize the analytics request.');
  return body.access_token;
}

export async function readReports(days: number): Promise<AnalyticsReport> {
  const property = process.env['GA4_PROPERTY_ID'];
  const credential = process.env['GA4_SERVICE_ACCOUNT_JSON'];
  const empty: AnalyticsReport = { mode: 'unconfigured', updatedAt: new Date().toISOString(), range: days, realtime: [], totals: [], periods: { today: 0, week: 0, month: 0, historical: 0 }, countries: [], cities: [], daily: [], monthly: [], returning: [], sources: [], devices: [], searches: [], categories: [] };
  if (!property || !credential) return empty;
  if (!/^\d+$/.test(property)) throw new Error('The Google Analytics property ID must be numeric.');
  const token = await accessToken(credential);
  async function report(dimensions: string[], metrics: string[], start = `${days - 1}daysAgo`, realtime = false, searchOnly = false): Promise<ReportRow[]> {
    const body = { dimensions: dimensions.map(name => ({ name })), metrics: metrics.map(name => ({ name })), ...(realtime ? {} : { dateRanges: [{ startDate: start, endDate: 'today' }] }), ...(searchOnly ? { dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: { matchType: 'EXACT', value: 'naat_search' } } } } : {}), limit: 10000 };
    const response = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${property}:${realtime ? 'runRealtimeReport' : 'runReport'}`, { method: 'POST', signal: AbortSignal.timeout(20000), headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!response.ok) {
      const error = await response.json().catch(() => null) as { error?: { message?: string } } | null;
      throw new Error(`Google Analytics (${response.status}): ${error?.error?.message ?? 'Report unavailable'}`);
    }
    const data = await response.json() as { rows?: Array<{ dimensionValues?: Array<{ value?: string }>; metricValues?: Array<{ value?: string }> }> };
    return (data.rows ?? []).map(row => ({ dimensions: (row.dimensionValues ?? []).map(v => v.value ?? ''), metrics: (row.metricValues ?? []).map(v => Number(v.value ?? 0)) }));
  }
  const [realtime, totals, today, week, month, historical, countries, cities, daily, monthly, returning, sources, devices, searches, categories] = await Promise.all([
    report(['country'], ['activeUsers'], '', true), report([], ['totalUsers', 'screenPageViews', 'eventCount']),
    report([], ['totalUsers'], 'today'), report([], ['totalUsers'], '6daysAgo'), report([], ['totalUsers'], '29daysAgo'), report([], ['totalUsers'], '2015-08-14'),
    report(['country'], ['totalUsers']), report(['country', 'city'], ['totalUsers']), report(['date'], ['totalUsers', 'screenPageViews']), report(['yearMonth'], ['totalUsers'], '365daysAgo'),
    report(['newVsReturning'], ['totalUsers']), report(['sessionDefaultChannelGroup'], ['sessions']), report(['deviceCategory'], ['totalUsers']),
    report(['country'], ['eventCount'], `${days - 1}daysAgo`, false, true),
    // Requires the custom event-scoped dimension to be registered in GA4. Omit rather than substitute fabricated categories.
    report(['customEvent:question_category'], ['eventCount'], `${days - 1}daysAgo`, false, true).catch(() => []),
  ]);
  return { ...empty, mode: 'live', realtime, totals: totals[0]?.metrics ?? [0, 0, 0], periods: { today: today[0]?.metrics[0] ?? 0, week: week[0]?.metrics[0] ?? 0, month: month[0]?.metrics[0] ?? 0, historical: historical[0]?.metrics[0] ?? 0 }, countries, cities, daily, monthly, returning, sources, devices, searches, categories };
}