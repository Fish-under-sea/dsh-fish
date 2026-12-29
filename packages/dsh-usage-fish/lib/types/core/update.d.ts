export interface UsageUpdateView {
    current: string;
    latest: string | null;
    targetVersion?: string | null;
    target?: string | null;
    npmLatest?: string | null;
    requiresDsh?: string;
    hostVersion?: string;
    prefetch?: UsagePrefetchState;
    prefetchError?: string;
    job?: UsageApplyJob | null;
}
export type UsagePrefetchState = 'idle' | 'downloading' | 'ready' | 'failed';
export type UsageApplyPhase = 'running' | 'done' | 'error';
export interface UsageApplyJob {
    id: string;
    phase: UsageApplyPhase;
    target: string;
    targetVersion: string;
    landed?: string;
    restartRequired?: boolean;
    error?: string;
    warning?: string;
}
export declare function isReleaseVersion(value: string): boolean;
export declare function isNewerRelease(current: string, candidate: string): boolean;
export declare function compareReleaseVersions(left: string, right: string): number | undefined;
export declare function isDshRangeSatisfied(version: string, range: string): boolean;
