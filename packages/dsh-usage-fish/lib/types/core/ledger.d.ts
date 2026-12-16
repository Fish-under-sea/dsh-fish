import { type UsageLedgerDocument, type UsageProviderSummary, type UsageTokenTotals } from './types.ts';
export declare function localDateKey(ms: number): string;
export declare function isLedgerDateKey(key: string): boolean;
export declare function createLedgerDocument(): UsageLedgerDocument;
export declare function foldUsage(doc: UsageLedgerDocument, atMs: number, provider: string, model: string, usage: Readonly<UsageTokenTotals>): void;
export declare function totalTokens(totals: Readonly<UsageTokenTotals>): number;
export declare const SUMMARY_MODEL_CAP = 12;
export declare function summarizeDays(days: ReadonlyArray<Record<string, Record<string, UsageTokenTotals>>>): {
    totals: UsageTokenTotals;
    providers: UsageProviderSummary[];
};
export declare function ledgerDayKeys(doc: Readonly<UsageLedgerDocument>): string[];
export declare function pruneLedger(doc: UsageLedgerDocument, todayKey: string, retainDays: number): number;
export declare function deserializeLedger(value: unknown): UsageLedgerDocument;
