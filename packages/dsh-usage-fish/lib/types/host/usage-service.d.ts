import type { Context } from '@deepseek-ai/cordis';
import type { UsageDayView, UsageOverviewView } from '../core/types.ts';
import { type SpendDisplay } from '../core/spend.ts';
import { type DshUsageServiceFace, type SpendSample, type SpendTotals } from '../core/spend-budget.ts';
export type { DshUsageServiceFace } from '../core/spend-budget.ts';
export interface SpendWatch {
    accruedCny: number;
    since: number;
    lastBalanceCny?: number;
}
export interface UsageServiceOptions {
    pollIntervalSec: number;
    retainDays: number;
    display?: SpendDisplay;
}
export declare class UsageService {
    private readonly ctx;
    private options;
    private readonly persistDir;
    private readonly ledgerPath;
    private readonly snapshotsPath;
    private readonly spendEventsPath;
    private ledger;
    private readonly snapshots;
    private spendWatch;
    private spendSamples;
    private readonly spendListeners;
    private readonly sessionRoutes;
    private current;
    private sessionListenerDisposer;
    private pollTimer;
    private flushTimer;
    private pollInFlight;
    private pollPromise;
    private flushChain;
    private loaded;
    private disposed;
    isDisposed(): boolean;
    private lastPrune;
    private descriptorSnapshot;
    private settingsDisposer;
    constructor(ctx: Context, options: UsageServiceOptions);
    start(): void;
    stop(): Promise<void>;
    applyOptions(options: UsageServiceOptions): void;
    refresh(): Promise<void>;
    overview(range?: {
        from: string;
        to: string;
    }): UsageOverviewView;
    private currentView;
    day(dateKey: string): UsageDayView;
    spendSince(sinceMs: number): SpendTotals;
    onSpend(listener: (sample: SpendSample) => void): () => void;
    private daySummary;
    private familyUsageToday;
    private accrueDeepSeekSpend;
    private routeDisplayName;
    private onSessionEvent;
    private totalsFrom;
    private loadPersisted;
    private scheduleFlush;
    private flushLedger;
    private writeLedgerOnce;
    private pruneIfNeeded;
    private persistSnapshots;
    private rearmPoll;
    pollNow(): Promise<void>;
    private listProviderRoutes;
    private probeRoute;
    private resolveCredential;
    private readNamespace;
    private settingsDescriptors;
    private piAiProfile;
    private deepseekApiKeyEnv;
    private deepseekBaseUrl;
    private routeBaseUrl;
    private deepseekAuthService;
    private resolveDeepSeekAuthBalanceSpec;
    private deepseekAccountService;
    private probeDeepSeekAccount;
}
export declare class UsageSpendBridge implements DshUsageServiceFace {
    private current;
    private detachCurrent;
    private readonly listeners;
    attach(service: UsageService | undefined): void;
    spendSince(sinceMs: number): SpendTotals | undefined;
    onSpend(listener: (sample: SpendSample) => void): () => void;
    dispose(): void;
}
