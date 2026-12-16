import type { SessionDirIndex } from './session-files.ts';
export interface DirIndexCacheOptions {
    ttlMs: number;
    scan: () => SessionDirIndex;
    now?: () => number;
}
export declare class DirIndexCache {
    private readonly memo;
    constructor(options: DirIndexCacheOptions);
    get(): SessionDirIndex;
    invalidate(): void;
    get scans(): number;
}
