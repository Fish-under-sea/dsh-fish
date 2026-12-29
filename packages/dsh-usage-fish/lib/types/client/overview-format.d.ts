import { type PlanWindowView, type UsageOverviewView, type UsageWindowView } from '../core/types.ts';
export declare function safeStorageGet(key: string): string | null;
export declare function safeStorageSet(key: string, value: string): void;
export declare function clampPct(value: number): number;
export declare function pctNumber(value: number): string;
export declare function formatPct(value: number): string;
export declare function formatTokensCompact(value: number): string;
export declare function formatCount(value: number): string;
export declare function formatBalanceAmount(currency: string, amount: string): string;
export declare function planWindowLabel(window: PlanWindowView): string;
export declare function paceDeltaText(points: number): string;
export declare function paceTitle(window: PlanWindowView, nowMs: number, over: boolean, under: boolean): string;
export declare function resetCountdownText(window: PlanWindowView, nowMs: number): string | undefined;
export declare function resetExactTitle(window: PlanWindowView): string | undefined;
export declare function quickRange(kind: 'yesterday' | 'month' | 'lastMonth', todayKey: string): {
    from: string;
    to: string;
};
export declare function shiftMonthKey(monthKey: string, delta: number): string;
export declare function monthCalendarCells(monthKey: string): {
    leading: number;
    days: string[];
};
export declare function weekdayNarrowLabels(): string[];
export declare function fallbackWindowForRange(snapshot: UsageOverviewView, from: string, to: string): UsageWindowView;
