import type { ReactNode } from 'react';
import { type UsageSettingsCardFace, type UsageSettingsCardState } from './usage-settings-card.ts';
export declare function UsagePage(props: {
    card: UsageSettingsCardState;
    face: UsageSettingsCardFace;
    enabled: boolean;
    children: ReactNode;
}): ReactNode;
