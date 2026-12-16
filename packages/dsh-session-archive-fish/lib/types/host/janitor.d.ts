import type { Context } from '@deepseek-ai/cordis';
import { planDelete } from '../core/cascade.ts';
import { type ResolvedAutoConfig } from '../core/config.ts';
import type { ArchiveSessionRow, AutoPreviewView, AutoStateView, BatchResponse, InventoryView, RunStats, SessionPreviewView } from '../core/types.ts';
import { type LedgerDocument } from './ledger.ts';
export declare class PlanMismatchError extends Error {
    readonly plan: ReturnType<typeof planDelete>;
    constructor(plan: ReturnType<typeof planDelete>);
}
export declare class BusyError extends Error {
    constructor();
}
export interface ArchiveServiceOptions {
    dshHome?: string;
}
/**
 * Ids whose archive time is unknown to the ledger even though the session is
 * archived - sessions archived from the official sidebar, which never reaches
 * this plugin. Their rows carry no `archivedAt`, so the retention clock cannot
 * start for them (`autoDeleteSeedCandidates` skips them) until something
 * records one. The order follows the row order, so a backfill is deterministic.
 *
 * Rows flagged `unreadable` or `no-data` are deliberately excluded. Those flags
 * say the plugin could not read the session's data on this pass, which is
 * usually transient (an unmounted volume, a drive that is not ready, a failed
 * read on a busy host) - the session itself is still there. Recording an
 * archive time for such a row would start a clock that ends in an
 * unrecoverable physical delete, turning a temporary read failure into
 * permanent data loss. They keep "archive time unknown" and stay outside
 * auto-delete, exactly as before this switch existed; once the data reads
 * again the flag clears and the next pass can record the time.
 */
export declare function observedArchiveIds(rows: readonly ArchiveSessionRow[]): string[];
export declare function projectObservedArchives(rows: readonly ArchiveSessionRow[], backfilled: ReadonlySet<string>, now: number): ArchiveSessionRow[];
export declare class ArchiveService {
    private readonly ctx;
    private readonly dshHome;
    private readonly ledgerPath;
    private readonly statePath;
    private ledger;
    private autoState;
    private config;
    private readonly projcacheFiles;
    private readonly dirIndex;
    private readonly projcacheIndex;
    private loaded;
    private disposed;
    private lockHeld;
    private readonly busy;
    private cycleRunning;
    private schedulerTimer;
    constructor(ctx: Context, options?: ArchiveServiceOptions);
    start(): Promise<void>;
    stop(): void;
    applyConfig(raw: unknown): void;
    get autoConfig(): ResolvedAutoConfig;
    ledgerSnapshot(): LedgerDocument;
    private readFile;
    private flushLedger;
    private flushState;
    private recordObservedArchives;
    private sources;
    private serviceFace;
    private liveSessionIds;
    private hostProtectedReasons;
    private pinnedSessionIds;
    private automaticPinBlock;
    private protectedReason;
    private statsFrom;
    inventory(): Promise<InventoryView>;
    autoView(): AutoStateView;
    private withLock;
    archive(ids: readonly string[], source: 'manual' | 'auto', currentSessionId?: string): Promise<BatchResponse>;
    unarchive(ids: readonly string[]): Promise<BatchResponse>;
    deleteSessions(ids: readonly string[], options?: {
        currentSessionId?: string;
        expectedTotal?: number;
        source?: 'manual' | 'auto';
    }): Promise<BatchResponse>;
    /**
     * The deletion pipeline, in the crash-safe order: archive markers, then
     * workspace rows, then per-session storage (rdb rows and files), then the
     * projection cache, then the archive ledger. A crash between steps leaves
     * the session unlisted but present — a retry finishes the job; it never
     * leaves a half-deleted session behind.
     */
    private executeDelete;
    private scrubProjcache;
    private readSync;
    autoPreview(): Promise<AutoPreviewView>;
    runAutoCycle(kind: 'archive' | 'delete', currentSessionId?: string): Promise<RunStats>;
    private cycleObservedArchives;
    private archiveInternal;
    private armScheduler;
    private tick;
    preview(id: string): Promise<SessionPreviewView>;
}
export declare function extractMessages(events: readonly unknown[]): {
    total: number;
    excerpt: {
        role: string;
        text: string;
    }[];
};
