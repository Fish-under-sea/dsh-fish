import { type ReactNode } from 'react';
import { type UsageApplyJob, type UsagePrefetchState } from '../core/update.ts';
export declare const USAGE_UPDATE_PREFETCH_POLL_MS = 3000;
export declare const USAGE_UPDATE_APPLY_POLL_MS = 1000;
export declare const USAGE_UPDATE_RESTART_POLL_MS = 1500;
export declare const USAGE_UPDATE_APPLY_TIMEOUT_MS: number;
export declare const USAGE_UPDATE_RELOADED_JOB_KEY = "dsh-usage.update.reloadedJob";
export declare const USAGE_UPDATE_POLL_NOT_FOUND_LIMIT = 15;
export declare function markJobReloadedOnce(jobId: string): boolean;
export interface UsageUpdateDialogProps {
    current: string;
    latest: string;
    target: string | null;
    prefetch?: UsagePrefetchState;
    npmLatest?: string | null;
    requiresDsh?: string;
    hostVersion?: string;
    locale?: {
        subscribe(listener: () => void): () => void;
    };
    hostname?: string;
    onClose: () => void;
    onReload?: () => void;
    initialJob?: UsageApplyJob | null;
    onJobChange?: (job: UsageApplyJob | null) => void;
}
export declare function isBrowserLoopbackHost(hostname?: string): boolean;
export declare function UsageUpdateDialog(props: UsageUpdateDialogProps): ReactNode;
