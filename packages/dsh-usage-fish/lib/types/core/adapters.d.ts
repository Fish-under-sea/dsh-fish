import type { PlanWindowView } from './types.ts';
export interface ProbeSpec {
    url: string;
    headers: Record<string, string>;
}
export interface AdapterProbeContext {
    apiKey: string;
    accountId?: string;
    baseURL?: string;
}
export interface BalanceParse {
    currency: string;
    totalBalance: string;
}
export interface PlanParse {
    planName?: string;
    windows: PlanWindowView[];
}
export interface ProviderAdapter {
    ids: readonly string[];
    familyOnlyIds?: readonly string[];
    displayName: string;
    balance?: {
        origin?: string;
        build(context: AdapterProbeContext): ProbeSpec;
        parse(status: number, body: unknown): BalanceParse | undefined;
    };
    plan?: {
        build(context: AdapterProbeContext): ProbeSpec;
        parse(status: number, body: unknown): PlanParse | undefined;
    };
}
export declare function quotaUsedPercent(used: unknown, remaining: unknown, limit: unknown): number | undefined;
export declare const DEEPSEEK_API_ORIGIN = "https://api.deepseek.com";
export declare const PROVIDER_ADAPTERS: readonly ProviderAdapter[];
export declare function adapterFor(provider: string): ProviderAdapter | undefined;
export declare function resolveRouteAdapter(provider: string, baseURL: string | undefined): ProviderAdapter | undefined;
export declare function originOf(baseURL: string | undefined): string | undefined;
export declare function balanceAppliesToRoute(adapter: ProviderAdapter, baseURL: string | undefined): boolean;
export declare function isDeepSeekProviderRoute(provider: string): boolean;
export declare function providerErrorMessage(status: number, body: unknown): string;
