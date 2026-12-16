import type { Context as ClientContext } from '@deepseek-ai/cordis';
import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client';
import { type UsageSettings } from './UsageSectionCard.tsx';
export declare const inject: string[];
export type { UsageSectionProps, UsageSectionFace } from './UsageSectionCard.tsx';
export type { UsageUiState } from './usage-store.ts';
export type { UsageSettings };
export interface UsageSettingsBindSpec<T> {
    namespace: string;
    decode?: (section: unknown) => T | undefined;
}
declare module '@deepseek-ai/cordis' {
    interface Context {
        webUiSettings?: {
            bind<S>(spec: UsageSettingsBindSpec<S>): ConfigForm<S>;
        };
    }
}
export declare function apply(ctx: ClientContext): void;
