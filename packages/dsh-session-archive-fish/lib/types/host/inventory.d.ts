import type { ArchiveSessionRow, WorkspaceView } from '../core/types.ts';
import type { LedgerDocument, LedgerSource } from './ledger.ts';
import { type SessionDirIndex } from './session-files.ts';
export interface SessionFeedFace {
    list(request: unknown, signal: AbortSignal): Promise<{
        items?: readonly {
            sessionId?: string;
            updatedAt?: number;
            running?: boolean;
            blank?: boolean;
            parentSessionId?: string;
            origin?: string;
            cwd?: string;
        }[];
    }>;
}
export interface WorkspaceRegistryFace {
    list(): readonly {
        id: string;
        path: string;
        title: string;
        sessionIds: readonly string[];
    }[];
    archivedSessionIds: readonly string[];
}
export interface InventorySources {
    feed: SessionFeedFace | undefined;
    registry: WorkspaceRegistryFace | undefined;
    dshHome: string;
    ledger: LedgerDocument;
    projcacheFiles?: Map<string, ProjcacheFileEntry | null>;
    dirIndex?: SessionDirIndex;
    projcacheIndex?: ProjcacheIndex;
    hostProtectedReason?: ReadonlyMap<string, 'attached' | 'in-flight'>;
}
export interface ProjcacheFileEntry {
    title?: string;
    createdAt?: number;
    cwd?: string;
}
export interface ProjcacheIndex {
    sessions: Record<string, {
        identity?: {
            createdAt?: number;
            cwd?: string;
        };
        rows?: {
            title?: {
                val?: unknown;
            };
            goal?: {
                val?: unknown;
            };
        };
    }>;
}
export declare function readProjcacheIndex(dshHome: string): ProjcacheIndex;
export declare function readProjcacheFile(dshHome: string, id: string, cache?: InventorySources['projcacheFiles']): Promise<ProjcacheFileEntry | undefined>;
export interface BuiltInventory {
    rows: ArchiveSessionRow[];
    workspaces: WorkspaceView[];
    archivedSessionIds: string[];
    dirIndex: SessionDirIndex;
    nativeIds: Record<string, string>;
}
export declare function ledgerEntryFor(ledger: LedgerDocument, canonicalId: string, nativeId?: string): {
    archivedAt: number;
    source: LedgerSource;
} | undefined;
export declare function buildInventory(sources: InventorySources, signal: AbortSignal): Promise<BuiltInventory>;
export declare function emptyLedger(): LedgerDocument;
