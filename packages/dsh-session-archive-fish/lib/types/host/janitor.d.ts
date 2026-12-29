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
/**
 * Connected target families over the inventory's parent/child edges, in
 * `targets` order. Groups are disjoint so a session selected both directly and
 * through its parent is reserved at most once, and an unreserved member never
 * leaves its family half-deleted.
 */
export declare function groupDeleteFamilies(rows: readonly ArchiveSessionRow[], targets: readonly string[]): string[][];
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
     * workspace rows, then per-session storage (`reservation.delete()` when the
     * persistence seam supports deletion, else rdb rows and session dirs), then
     * the projection cache, then the archive ledger. Reservations are taken and
     * lock-checked before any of those steps; every held reservation is released
     * in `finally` (`release` is idempotent after `delete`).
     */
    private executeDelete;
    private deleteBatchResponse;
    private finishDeletedBookkeeping;
    private freedBytesOf;
    private prepareTargetStoragePlan;
    private executeReservedDelete;
    private executeLegacyDelete;
    private scrubProjcache;
    private readSync;
    autoPreview(): Promise<AutoPreviewView>;
    runAutoCycle(kind: 'archive' | 'delete', currentSessionId?: string): Promise<RunStats>;
    private cycleObservedArchives;
    private archiveInternal;
    private armScheduler;
    handleExternalSessionsDeleted(sessionIds: readonly string[]): Promise<number>;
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
