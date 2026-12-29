export interface UsagePartnerVisibility {
    show: boolean;
    remainingMs: number;
}
export declare function hiddenUsagePartner(): UsagePartnerVisibility;
export declare function resolveUsagePartnerVisibility(value: unknown, nowMs: number): UsagePartnerVisibility;
