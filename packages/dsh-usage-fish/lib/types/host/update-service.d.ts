import { type UsagePrefetchState, type UsageUpdateView } from '../core/update.ts';
import { type RegistryLatestInfo } from './update.ts';
export declare const FAMILY_UPDATE_PACKAGES: readonly ["@fish-under-sea/dsh-fish", "@fish-under-sea/dsh-usage-fish"];
export type FamilyUpdatePackage = (typeof FAMILY_UPDATE_PACKAGES)[number];
export declare const USAGE_UPDATE_NEGATIVE_CACHE_MS: number;
export interface ServiceContextLike {
    get(name: string): unknown;
}
export interface PluginVersionIncompatibleLike {
    runtimeVersion?: unknown;
    requirements?: Record<string, unknown>;
}
export interface PluginVersionEntryLike {
    version?: unknown;
    tags?: unknown;
    prerelease?: unknown;
    bundle?: unknown;
    incompatible?: PluginVersionIncompatibleLike | null;
}
export interface PluginVersionListLike {
    status?: unknown;
    problem?: unknown;
    reason?: unknown;
    registry?: unknown;
    versions?: unknown;
    omitted?: unknown;
    installed?: unknown;
}
export interface NativePluginManagerLike {
    listBundles?: (options: {
        names: string[];
    }) => unknown;
    listVersions?: (name: string, options?: {
        registry?: string | null;
    }) => unknown;
    updateBundle?: (name: string, version: string, options?: {
        registry?: string | null;
        requestId?: string;
    }) => unknown;
    setBundleEnabled?: (name: string, enabled: boolean) => unknown;
    pnpmCommand?: unknown;
    profile?: {
        packageManager?: {
            command?: unknown;
            args?: unknown;
            env?: unknown;
        };
    };
}
export declare function getService<T>(ctx: ServiceContextLike | undefined, name: string): T | undefined;
export declare function getNativePluginManager(ctx: ServiceContextLike | undefined): NativePluginManagerLike | undefined;
export declare function isFamilyUpdatePackage(value: unknown): value is FamilyUpdatePackage;
export declare function isDirectRegistrySpec(spec: string): boolean;
export declare function isSafeProfileName(name: unknown): name is string;
export declare function isSafeProfileDir(dir: unknown): dir is string;
export declare function resolveProfileLocation(ctx: ServiceContextLike | undefined, options?: {
    argv?: readonly string[];
    env?: NodeJS.ProcessEnv;
}): {
    dir: string;
    name: string;
} | undefined;
export interface ProfileManifestView {
    dependencies: Record<string, string>;
    bundles: string[];
}
export declare function readProfileManifestSafe(profileDir: string | undefined): ProfileManifestView;
export declare function carrierFromBundles(bundles: unknown): string | null | undefined;
export declare function carrierFromProfileDependencies(profileDir: string | undefined): string | null;
export declare function resolveCarrierPackage(manager: NativePluginManagerLike | undefined, profileDir: string | undefined): Promise<string | null>;
export declare function installedVersionOnDisk(profileDir: string | undefined, packageName: string): string | undefined;
export interface CommandRunResult {
    code: number | null;
    stdout: string;
    stderr: string;
    timedOut?: boolean;
    aborted?: boolean;
}
export type CommandRunner = (command: string, args: readonly string[], options: {
    cwd: string;
    timeoutMs: number;
    maxOutputBytes: number;
    env?: NodeJS.ProcessEnv;
    signal?: AbortSignal;
}) => Promise<CommandRunResult>;
export interface PnpmInvocation {
    command: string;
    argsPrefix: string[];
    env: NodeJS.ProcessEnv;
}
export declare const runCommandProcess: CommandRunner;
export declare function resolvePnpmInvocation(hintCommand?: unknown, env?: NodeJS.ProcessEnv): PnpmInvocation;
export interface PrefetchStatus {
    prefetch: UsagePrefetchState;
    prefetchError?: string;
}
export interface UsagePrefetcherOptions {
    runCommand?: CommandRunner;
    resolveInvocation?: () => PnpmInvocation;
    now?: () => number;
    timeoutMs?: number;
    cooldownMs?: number;
    maxOutputBytes?: number;
    getPnpmHint?: () => unknown;
}
export declare class UsagePrefetcher {
    private readonly runCommand;
    private readonly now;
    private readonly timeoutMs;
    private readonly cooldownMs;
    private readonly maxOutputBytes;
    private readonly options;
    private readonly records;
    private readonly controllers;
    private disposed;
    constructor(options?: UsagePrefetcherOptions);
    ensure(target: string | null, targetVersion: string | null, profileDir: string | undefined): PrefetchStatus;
    dispose(): void;
    private runPrefetch;
}
export interface CompatiblePlan {
    target: string | null;
    latest: string | null;
    npmLatest: string | null;
    requiresDsh?: string;
    registry?: string | null;
    hostVersionHint?: string;
}
export interface UsageUpdateCoordinatorOptions {
    ctx?: ServiceContextLike;
    getManager?: () => NativePluginManagerLike | undefined;
    prefetcher?: UsagePrefetcher;
    fetchImpl?: typeof fetch;
    now?: () => number;
    cacheMs?: number;
    negativeCacheMs?: number;
    current?: string | (() => string);
    hostVersion?: string | (() => string | undefined);
    profileDir?: string;
    resolveProfileDir?: () => string | undefined;
    fetchLatest?: (packageName: string) => Promise<RegistryLatestInfo | undefined>;
}
export declare class UsageUpdateCoordinator {
    private readonly ctx;
    private readonly getManager;
    private readonly prefetcher;
    private readonly ownsPrefetcher;
    private readonly fetchImpl;
    private readonly now;
    private readonly cacheMs;
    private readonly negativeCacheMs;
    private readonly options;
    private cached;
    private pending;
    constructor(options?: UsageUpdateCoordinatorOptions);
    private pnpmHint;
    private currentVersion;
    private hostVersion;
    private profileDir;
    dispose(): void;
    private loadPlan;
    private fetchLatest;
    private internalPlan;
    getView(): Promise<UsageUpdateView>;
    resolveApplyTarget(): Promise<{
        target: string | null;
        targetVersion: string | null;
        registry?: string | null;
    }>;
}
