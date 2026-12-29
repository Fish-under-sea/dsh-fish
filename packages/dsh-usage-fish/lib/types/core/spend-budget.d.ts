export interface SpendSample {
    readonly at: number;
    readonly costCny: number;
    readonly tokens: number;
    readonly calls: number;
}
export interface SpendTotals {
    readonly costCny: number;
    readonly tokens: number;
    readonly calls: number;
}
export interface DshUsageServiceFace {
    spendSince(sinceMs: number): SpendTotals | undefined;
    onSpend(listener: (sample: SpendSample) => void): () => void;
}
export declare const SPEND_SAMPLE_MAX = 8192;
export declare const SPEND_SAMPLE_RETENTION_MS: number;
export declare const SPEND_SAMPLES_SCHEMA_VERSION: 1;
export declare function normalizeSpendSample(value: unknown): SpendSample | undefined;
export declare function pruneSpendSamples(samples: readonly SpendSample[], now: number): SpendSample[];
export declare function appendSpendSample(samples: readonly SpendSample[], sample: SpendSample, now: number): SpendSample[];
export declare function sumSpendSince(samples: readonly SpendSample[], sinceMs: number): SpendTotals;
export declare function deserializeSpendSamples(value: unknown): SpendSample[];
