import { type PlanWindowView, type UsageDayView, type UsageProviderSummary, type UsageTokenTotals } from './types.ts';
export declare const MAX_WINDOW_DAYS = 370;
export declare const USAGE_PERIOD_STORAGE_KEY = "dsh-usage.period";
export declare const USAGE_QUOTA_MODE_KEY = "dsh-usage.quota.mode";
export declare const USAGE_QUOTA_LAYOUT_KEY = "dsh-usage.quota.layout";
export declare const USAGE_BREAKDOWN_SORT_KEY = "dsh-usage.breakdown.sort";
export declare const USAGE_AUTO_REFRESH_KEY = "dsh-usage.overview.autoRefresh";
export type PeriodPreset = 'today' | '7d' | '30d' | 'all';
export type PeriodSelection = {
    kind: 'preset';
    preset: PeriodPreset;
} | {
    kind: 'range';
    from: string;
    to: string;
};
export type QuotaShareMode = 'used' | 'remaining';
export type QuotaLayoutMode = 'cards' | 'table';
export type BreakdownSort = 'tokens' | 'calls' | 'cost';
export declare function shiftDateKey(dateKey: string, deltaDays: number): string;
export declare function isValidWindowRange(from: string, to: string): boolean;
export declare function clampDateKeyRange(from: string, to: string, todayKey: string, maxDays?: number): {
    from: string;
    to: string;
};
export declare function calendarDateKeys(from: string, to: string, maxDays?: number): string[];
export declare function resolvePeriodRange(selection: PeriodSelection, todayKey: string, firstAvailableDay?: string): {
    from: string;
    to: string;
};
export declare function serializePeriodSelection(selection: PeriodSelection): string;
export declare function parseStoredPeriodSelection(raw: string | null): PeriodSelection;
export declare function parseQuotaShareMode(raw: string | null): QuotaShareMode;
export declare function parseQuotaLayoutMode(raw: string | null): QuotaLayoutMode;
export declare function parseBreakdownSort(raw: string | null): BreakdownSort;
export declare function parseAutoRefreshSec(raw: string | null): number;
export declare function cacheHitRate(totals: Pick<UsageTokenTotals, 'inputTokens' | 'cacheReadTokens' | 'cacheWriteTokens'>): number | undefined;
export declare function planWindowDurationMs(window: PlanWindowView): number | undefined;
export declare function planWindowElapsedPercent(window: PlanWindowView, nowMs: number): number | undefined;
export declare function planPace(window: PlanWindowView, nowMs: number): {
    deltaPoints: number;
    points: number;
    over: boolean;
    under: boolean;
} | undefined;
export declare function resetCountdown(window: PlanWindowView, nowMs: number): {
    unit: 'days' | 'hours' | 'minutes' | 'due';
    value: number;
} | undefined;
export declare function mergeDayViews(days: readonly UsageDayView[]): {
    totals: UsageTokenTotals;
    providers: UsageProviderSummary[];
};
export declare function sortProvidersForBreakdown(providers: readonly UsageProviderSummary[], sort: BreakdownSort): UsageProviderSummary[];
export declare function collectModelBreakdown(providers: readonly UsageProviderSummary[], sort: BreakdownSort): Array<{
    model: string;
    providerIds: string[];
    totals: UsageTokenTotals;
}>;
