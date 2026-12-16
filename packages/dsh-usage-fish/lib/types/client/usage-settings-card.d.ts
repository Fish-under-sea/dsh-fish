import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client';
import type { SnapshotStore } from '@deepseek-ai/dsh-client-store';
import { type CardActions, type CardShell, type FieldState } from './settings-form.ts';
export interface UsageSettings {
    enabled?: boolean;
    pollIntervalSec?: number;
    spendCurrency?: 'CNY' | 'USD';
    cnyPerUsd?: number;
}
export declare const SPEND_CURRENCIES: readonly ["CNY", "USD"];
export declare const POLL_INTERVAL_RANGE: {
    min: number;
    max: number;
    step: number;
};
export interface UsageSettingsCardState extends CardShell {
    enabled: FieldState;
    pollIntervalSec: FieldState;
    spendCurrency: FieldState;
    cnyPerUsd: FieldState;
}
export interface UsageSettingsCardFace extends CardActions {
    store: SnapshotStore<UsageSettingsCardState>;
}
export declare class UsageSettingsCardController {
    private readonly form;
    private readonly store;
    constructor(scope: ConfigForm<UsageSettings>);
    inject(): UsageSettingsCardFace;
    dispose(): void;
}
