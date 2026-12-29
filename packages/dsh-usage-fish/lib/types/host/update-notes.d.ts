import { type UsageUpdateNotesResult } from '../core/update-notes.ts';
export declare const GITHUB_RELEASES_NOTES_URL = "https://api.github.com/repos/Fish-under-sea/dsh-fish/releases?per_page=50";
export declare const NPM_PACKUMENT_URL = "https://registry.npmjs.org/@fish-under-sea%2Fdsh-fish";
export declare const JSDELIVR_RELEASE_NOTE_BASE = "https://cdn.jsdelivr.net/gh/Fish-under-sea/dsh-fish@main/docs/release-notes/";
export declare const RAW_RELEASE_NOTE_BASE = "https://raw.githubusercontent.com/Fish-under-sea/dsh-fish/main/docs/release-notes/";
export declare const NOTES_CACHE_MS: number;
export declare function readBoundedText(response: Response, maxBytes: number): Promise<string | undefined>;
export interface UsageReleaseNotesLoaderOptions {
    fetchImpl?: typeof fetch;
    now?: () => number;
    cacheMs?: number;
}
export declare function createUsageReleaseNotesLoader(options?: UsageReleaseNotesLoaderOptions): (current: string, latest: string | null) => Promise<UsageUpdateNotesResult>;
