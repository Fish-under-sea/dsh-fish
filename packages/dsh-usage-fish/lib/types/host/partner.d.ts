import { type UsagePartnerVisibility } from '../core/partner.ts';
export declare const USAGE_PARTNER_CONFIG_URL = "https://dsh-market.com/usage-partner.json";
export declare function fetchUsagePartnerVisibility(fetchImpl?: typeof fetch, now?: () => number): Promise<UsagePartnerVisibility>;
