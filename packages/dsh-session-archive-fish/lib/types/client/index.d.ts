import type { Context as ClientContext } from '@deepseek-ai/cordis';
import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client';
import type { SessionArchiveConfig } from '../core/config.ts';
export declare const inject: string[];
export type { SessionArchiveFace } from './SessionArchiveCard.tsx';
export type { SessionArchiveConfig };
export interface SessionArchiveFormSpec<T> {
    namespace: string;
    decode?: (section: unknown) => T | undefined;
}
declare module '@deepseek-ai/cordis' {
    interface Context {
        webUiSettings?: {
            bind<S>(spec: SessionArchiveFormSpec<S>): ConfigForm<S>;
        };
    }
}
export declare function apply(ctx: ClientContext): void;
