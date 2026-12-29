import { type UsageUpdateView } from '../core/update.ts';
export declare const USAGE_UPDATE_REGISTRY_URL = "https://registry.npmjs.org/@fish-under-sea%2Fdsh-fish/latest";
export declare const USAGE_UPDATE_CACHE_MS: number;
interface CheckerOptions {
    current?: string;
    fetchImpl?: typeof fetch;
    now?: () => number;
    cacheMs?: number;
}
export declare function readPackageVersionNear(fromFile: string, packageName: string): string;
export declare function installedFamilyVersion(): string;
export declare function readHostDshVersion(): string | undefined;
export declare function registryLatestUrl(packageName: string): string;
export interface RegistryLatestInfo {
    version: string;
    requiresDsh?: string;
}
export declare function fetchRegistryLatest(packageName: string, fetchImpl?: typeof fetch): Promise<RegistryLatestInfo | undefined>;
export declare function createUsageUpdateChecker(options?: CheckerOptions): () => Promise<UsageUpdateView>;
export declare const checkUsageUpdate: () => Promise<UsageUpdateView>;
export {};
