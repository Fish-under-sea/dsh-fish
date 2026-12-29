import { type ReactNode } from 'react';
import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client';
import { type UsageSettings } from './UsageSectionCard.tsx';
import type { ActiveRouteSource } from './active-route.ts';
import type { UsageStoreInstance } from './usage-store.ts';
export interface UsageFootCardProps {
    store: UsageStoreInstance;
    poll: () => void;
    onOpen: () => void;
    settings: ConfigForm<UsageSettings>;
    locale?: {
        subscribe(listener: () => void): () => void;
    };
    activeRoute?: ActiveRouteSource;
}
export declare const FOOT_CARD_POLL_MS = 300000;
export declare const FOOT_CARD_COLLAPSED_KEY = "dsh-usage.foot-card.collapsed";
export declare function readFootCardCollapsed(): boolean;
export declare function UsageFootCard(props: UsageFootCardProps): ReactNode;
