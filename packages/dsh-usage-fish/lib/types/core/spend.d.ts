export type SpendCurrency = 'CNY' | 'USD';
export interface SpendDisplay {
    currency: SpendCurrency;
    cnyPerUsd: number;
}
export declare const DEFAULT_CNY_PER_USD = 7.2;
export declare const DEFAULT_SPEND_DISPLAY: SpendDisplay;
export declare function resolveSpendDisplay(input?: {
    currency?: unknown;
    cnyPerUsd?: unknown;
}): SpendDisplay;
export declare function formatSpend(costCny: number, display?: SpendDisplay): string;
