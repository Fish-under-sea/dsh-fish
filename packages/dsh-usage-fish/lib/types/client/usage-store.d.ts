import type { EngineStoreHandle, EngineStoreInstance } from '@deepseek-ai/dsh-client-store';
import type { UsageOverviewView } from '../core/types.ts';
export interface UsageUiState {
    snapshot: UsageOverviewView | null;
    status: 'loading' | 'ready' | 'error';
    error: string | null;
}
export type UsageUiActions = {
    setSnapshot: (draft: UsageUiState, snapshot: UsageOverviewView) => void;
    setState: (draft: UsageUiState, status: UsageUiState['status'], error: string | null) => void;
};
export declare function createUsageStore(): EngineStoreHandle<UsageUiState, UsageUiActions>;
export type UsageStoreInstance = EngineStoreInstance<UsageUiState, UsageUiActions>;
