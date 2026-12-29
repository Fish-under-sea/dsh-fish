import type { Context } from '@deepseek-ai/cordis';
import type { SettingsNamespace } from '@deepseek-ai/dsh-settings';
import z from '@deepseek-ai/schemastery';
import { type UsageServiceOptions } from './host/usage-service.ts';
import { type SpendDisplay } from './core/spend.ts';
declare module '@deepseek-ai/cordis' {
    interface Events {
        /**
         * Loader event shape declared locally so it merges without a package dependency.
         * @mode emit
         */
        'loader/volatile-update'(paths: readonly (readonly string[])[]): void;
    }
}
export declare const name = "dsh-usage";
export declare const inject: string[];
export declare const USAGE_SETTINGS_NAMESPACE: SettingsNamespace;
export declare const DSH_USAGE_SERVICE: "dshUsage";
export type { DshUsageServiceFace } from './core/spend-budget.ts';
interface ConfigRef<T> {
    get(): T | undefined;
}
type ConfigField<T> = ConfigRef<T> | T | undefined;
export interface UsageConfigFields {
    enabled?: ConfigField<boolean>;
    pollIntervalSec?: ConfigField<number>;
    retainDays?: ConfigField<number>;
    spendCurrency?: ConfigField<'CNY' | 'USD'>;
    cnyPerUsd?: ConfigField<number>;
}
export declare const Config: z<Schemastery.ObjectS<NoInfer<{
    enabled: z<boolean, boolean, "volatile-defined">;
    pollIntervalSec: z<number, number, "volatile-defined">;
    retainDays: z<number, number, "volatile-defined">;
    spendCurrency: z<"CNY" | "USD", "CNY" | "USD", "volatile-defined">;
    cnyPerUsd: z<number, number, "volatile-defined">;
}>>, Schemastery.ObjectT<NoInfer<{
    enabled: z<boolean, boolean, "volatile-defined">;
    pollIntervalSec: z<number, number, "volatile-defined">;
    retainDays: z<number, number, "volatile-defined">;
    spendCurrency: z<"CNY" | "USD", "CNY" | "USD", "volatile-defined">;
    cnyPerUsd: z<number, number, "volatile-defined">;
}>>, "plain">;
export interface ResolvedConfig extends UsageServiceOptions {
    enabled: boolean;
    display: SpendDisplay;
}
export declare function resolveConfig(config?: UsageConfigFields): ResolvedConfig;
export declare const apply: (ctx: Context, config?: UsageConfigFields) => void;
