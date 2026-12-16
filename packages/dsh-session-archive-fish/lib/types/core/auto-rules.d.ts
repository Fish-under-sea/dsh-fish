/**
 * Automatic policy candidate rules. The time basis is fixed here in one
 * place: auto-archive reads the authoritative last-activity time (never the
 * creation time, never a file timestamp); auto-delete reads the recorded
 * archive time (never the file mtime, never the scan time) and requires that
 * time to be known — sessions archived before this plugin existed (unknown
 * archive time) are never auto-deleted.
 * @module @fish-under-sea/dsh-session-archive-fish/core/auto-rules
 */
import type { ArchiveSessionRow } from './types.ts';
export declare const DAY_MS = 86400000;
export declare function autoArchiveCandidates(rows: readonly ArchiveSessionRow[], options: {
    days: number;
    now: number;
    protectedIds: ReadonlySet<string>;
}): {
    id: string;
    lastActivityAt: number;
}[];
export declare function autoDeleteSeedCandidates(rows: readonly ArchiveSessionRow[], options: {
    retainDays: number;
    now: number;
    runStartedAt: number;
    protectedIds: ReadonlySet<string>;
}): {
    id: string;
    archivedAt: number;
    sizeBytes?: number;
}[];
