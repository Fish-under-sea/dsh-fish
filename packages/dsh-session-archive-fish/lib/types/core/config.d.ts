export interface SessionArchiveConfig {
    enabled?: boolean;
    autoArchiveEnabled?: boolean;
    autoArchiveDays?: number;
    autoDeleteEnabled?: boolean;
    autoDeleteDays?: number;
    /**
     * Default off. When enabled, a session found already archived with no ledger
     * entry (archived from the official sidebar, which never reaches this
     * plugin) gets one backfilled `observed` entry at the moment the plugin
     * observes it, so the retention clock starts for that session.
     */
    recordManualArchive?: boolean;
    checkIntervalMin?: number;
}
export interface ConfigFieldRef<T> {
    get(): T | undefined;
}
export type ConfigField<T> = T | ConfigFieldRef<T> | undefined;
export interface SessionArchiveConfigFields {
    enabled?: ConfigField<boolean>;
    autoArchiveEnabled?: ConfigField<boolean>;
    autoArchiveDays?: ConfigField<number>;
    autoDeleteEnabled?: ConfigField<boolean>;
    autoDeleteDays?: ConfigField<number>;
    recordManualArchive?: ConfigField<boolean>;
    checkIntervalMin?: ConfigField<number>;
}
export declare function readConfigField<T>(field: ConfigField<T>): T | undefined;
export declare function readArchiveConfig(config?: SessionArchiveConfigFields): SessionArchiveConfig;
export interface ResolvedAutoConfig {
    enabled: boolean;
    autoArchiveEnabled: boolean;
    autoArchiveDays: number;
    autoDeleteEnabled: boolean;
    autoDeleteDays: number;
    recordManualArchive: boolean;
    checkIntervalMin: number;
}
export declare const AUTO_ARCHIVE_DAYS_MIN = 1;
export declare const AUTO_ARCHIVE_DAYS_MAX = 3650;
export declare const AUTO_DELETE_DAYS_MIN = 1;
export declare const AUTO_DELETE_DAYS_MAX = 3650;
export declare const CHECK_INTERVAL_MIN_MIN = 15;
export declare const CHECK_INTERVAL_MIN_MAX = 1440;
export declare const DEFAULT_AUTO_CONFIG: ResolvedAutoConfig;
export declare function validateDays(value: unknown, min: number, max: number): number | undefined;
export declare function resolveAutoConfig(config?: SessionArchiveConfig): ResolvedAutoConfig;
