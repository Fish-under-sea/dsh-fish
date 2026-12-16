import { type UsageFootCardProps } from './UsageFootCard.tsx';
export declare const FOOT_CARD_SELECTOR = "[data-dsh-usage-foot-card]";
export interface SettingsShellStore {
    create(): {
        actions: {
            openSection(id: string): void;
        };
    };
}
export interface SlotSeatReader {
    entries(key: string): readonly {
        store?: unknown;
    }[];
}
export interface UsageSettingsTarget {
    id: string;
    label: () => string;
    store?: SettingsShellStore | undefined;
}
export declare function settingsShellStore(slots: SlotSeatReader | undefined): SettingsShellStore | undefined;
export declare function openUsageSettings(target: UsageSettingsTarget): void;
export declare function mountUsageFootCard(props: UsageFootCardProps): () => void;
