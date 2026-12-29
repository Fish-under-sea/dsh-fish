import type { UsageOverviewView } from '../core/types.ts';
interface KimiCodeWindow {
    id: string;
    label: string;
    usedPercent: number;
    resetsAt: number | null;
}
export interface KimiCodeStatusResponse {
    ok: true;
    value: {
        hasCredentials: boolean;
        activeAccountId?: string;
        accounts?: Array<{
            id: string;
            authKind?: string;
        }>;
        quotaError?: string | null;
        quota: {
            planName: string | null;
            fetchedAt: number;
            windows: KimiCodeWindow[];
        } | null;
    };
}
export type KimiCodeStatusLoader = () => Promise<KimiCodeStatusResponse>;
export declare function mergeKimiCodeSubscription(snapshot: UsageOverviewView, load: KimiCodeStatusLoader): Promise<UsageOverviewView>;
export {};
