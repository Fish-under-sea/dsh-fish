import { type ReactNode } from 'react';
import type { UsageStoreInstance } from './usage-store.ts';
import type { UsageSettingsCardFace } from './usage-settings-card.ts';
import type { UsageDayView, UsageWindowView } from '../core/types.ts';
export type { UsageSettings } from './usage-settings-card.ts';
export interface UsageSectionFace {
    store: UsageStoreInstance;
    poll: () => void;
    refresh: () => void;
    loadDay: (date: string) => Promise<UsageDayView>;
    settingsCard: UsageSettingsCardFace;
    loadWindow?: (range: {
        from: string;
        to: string;
    }, signal?: AbortSignal) => Promise<UsageWindowView>;
    refreshAsync?: () => Promise<void>;
}
export interface UsageSectionProps extends UsageSectionFace {
    close: () => void;
}
export declare const SECTION_POLL_MS = 60000;
export declare function formatTokens(value: number): string;
export declare function UsageSectionCard(props: UsageSectionProps): ReactNode;
