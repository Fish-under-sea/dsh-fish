import type { ReactNode, Ref } from 'react';
import { type UsageSettingsCardFace, type UsageSettingsCardState } from './usage-settings-card.ts';
export declare function UsagePage(props: {
    card: UsageSettingsCardState;
    face: UsageSettingsCardFace;
    enabled: boolean;
    children: ReactNode;
    rootRef?: Ref<HTMLUListElement>;
}): ReactNode;
