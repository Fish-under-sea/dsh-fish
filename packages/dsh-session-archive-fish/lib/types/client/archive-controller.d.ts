import type { ArchiveSessionRow, DeletePlanView, OpResult } from '../core/types.ts';
import { type ArchiveApi } from './api.ts';
import { type ArchiveStoreInstance, type BatchKind } from './archive-store.ts';
export interface ArchiveControllerDeps {
    api?: ArchiveApi;
    store?: ArchiveStoreInstance;
    sessions?: {
        current?: () => string | undefined;
        refresh?: () => Promise<void>;
    };
}
export declare function chunkDeleteTargets(rows: readonly ArchiveSessionRow[], targets: readonly string[]): string[][];
export declare function chunkPlain(ids: readonly string[], size?: number): string[][];
export declare class ArchiveController {
    readonly store: ArchiveStoreInstance;
    private readonly api;
    private readonly sessions?;
    constructor(deps?: ArchiveControllerDeps);
    getCurrentSessionId(): string | undefined;
    private currentSessionId;
    load(): Promise<void>;
    /**
     * Protection map over the current inventory snapshot: the same input the
     * confirm-dialog plan is computed from, and what the list reads to disable the
     * affordances the host would refuse. Rows carrying no host fact degrade to
     * what the browser half observes itself.
     */
    protectedReason(): Map<string, string>;
    planDeleteFor(directIds: readonly string[]): {
        plan: DeletePlanView;
        totalBytes: number;
    };
    confirmDelete(directIds: readonly string[]): Promise<void>;
    runBatch(kind: BatchKind, directIds: readonly string[]): Promise<void>;
    retryFailed(): Promise<void>;
    openPreview(id: string): Promise<void>;
    refreshAutoPreview(): Promise<void>;
    runAuto(kind: 'archive' | 'delete'): Promise<void>;
}
export type { OpResult };
