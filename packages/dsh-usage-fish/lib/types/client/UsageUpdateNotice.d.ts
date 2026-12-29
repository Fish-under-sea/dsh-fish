import { type ReactNode } from 'react';
export declare const USAGE_UPDATE_POLL_MS: number;
export declare const USAGE_UPDATE_RETRY_POLL_MS: number;
export declare const USAGE_UPDATE_RECHECK_STALE_MS: number;
export declare const USAGE_UPDATE_ACTIVE_POLL_MS = 2000;
export interface UsageUpdateNoticeProps {
    locale?: {
        subscribe(listener: () => void): () => void;
    };
    onReload?: () => void;
}
export declare function UsageUpdateNotice(props?: UsageUpdateNoticeProps): ReactNode;
