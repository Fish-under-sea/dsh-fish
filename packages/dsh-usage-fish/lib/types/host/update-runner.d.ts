import type { IncomingMessage } from 'node:http';
import { type UsageApplyJob } from '../core/update.ts';
export type { UsageApplyJob, UsageApplyPhase } from '../core/update.ts';
import { type NativePluginManagerLike, type ServiceContextLike } from './update-service.ts';
export interface UpdateRunnerStartParams {
    target: string;
    targetVersion: string;
    registry?: string | null;
}
export interface UsageUpdateRunnerOptions {
    ctx?: ServiceContextLike;
    getManager?: () => NativePluginManagerLike | undefined;
    profileDir?: string | (() => string | undefined);
    readInstalledVersion?: (target: string, profileDir?: string) => string | undefined;
    readFamilyVersion?: () => string;
    stateFile?: string;
    fetchImpl?: typeof fetch;
    fetchLatestVersion?: (target: string) => Promise<string | undefined>;
    now?: () => number;
    sleep?: (ms: number) => Promise<void>;
    pollIntervalMs?: number;
    timeoutMs?: number;
    idFactory?: () => string;
}
export declare const UPDATE_JOB_TIMEOUT_MS: number;
export declare function portFromHostHeader(host: unknown): number | undefined;
export declare function gatewayRequestHeaders(req: IncomingMessage, port: number): Record<string, string>;
export declare class UsageUpdateRunner {
    private readonly options;
    private readonly stateFile;
    private readonly now;
    private readonly sleep;
    private readonly pollIntervalMs;
    private readonly timeoutMs;
    private readonly fetchImpl;
    constructor(options?: UsageUpdateRunnerOptions);
    private shared;
    private getManager;
    private profileDir;
    private installedVersion;
    private familyVersion;
    private isLanded;
    private loopKeyOf;
    private diskLandedWithDependency;
    private resolveRestartRequired;
    private isActiveRecord;
    private isRecordRunning;
    private recoveryCommand;
    private withStartLock;
    private readPersistedFromDisk;
    private findRecord;
    private persist;
    private updateProfileBundleIndex;
    private restoreBundleSelection;
    private combineWarnings;
    private reconcile;
    private queryGatewayJob;
    start(params: UpdateRunnerStartParams, req?: IncomingMessage): Promise<{
        status: number;
        job?: UsageApplyJob;
        error?: string;
    }>;
    get(id: string | undefined, req?: IncomingMessage): Promise<{
        status: number;
        job?: UsageApplyJob | null;
    }>;
    getActiveSummary(): Promise<UsageApplyJob | null>;
    private ensureBackground;
    private executeNative;
    private fetchNpmLatestVersion;
    private executeGatewayFallback;
}
