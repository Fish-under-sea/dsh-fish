import type { RunStats } from '../core/types.ts';
export type LedgerSource = 'manual' | 'auto' | 'observed';
export interface LedgerEntry {
    archivedAt: number;
    source: LedgerSource;
}
export interface LedgerDocument {
    version: 1;
    entries: Record<string, LedgerEntry>;
}
export interface AutoStateDocument {
    version: 1;
    lastArchiveRun?: RunStats;
    lastDeleteRun?: RunStats;
    nextCheckAt?: number;
}
export declare function createLedgerDocument(): LedgerDocument;
export declare function deserializeLedger(raw: string): LedgerDocument;
export declare function deserializeAutoState(raw: string): AutoStateDocument;
/** Atomic JSON write: unique temp file, fsync, rename. */
export declare function writeJsonAtomic(path: string, value: unknown): Promise<void>;
export declare function capEntries(entries: RunStats['entries'], cap?: number): RunStats['entries'];
