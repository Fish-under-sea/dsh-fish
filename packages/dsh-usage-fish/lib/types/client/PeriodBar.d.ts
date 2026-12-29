import { type ReactNode } from 'react';
import { type PeriodPreset, type PeriodSelection } from '../core/period.ts';
import { type SpendDisplay } from '../core/spend.ts';
export interface PeriodBarProps {
    from: string;
    to: string;
    todayKey: string;
    firstAvailableDay?: string;
    selection: PeriodSelection;
    costCny: number;
    display?: SpendDisplay;
    deepSeekVisible: boolean;
    nowMs: number;
    refreshing: boolean;
    autoRefreshSec: number;
    onPreset: (preset: PeriodPreset) => void;
    onRange: (range: {
        from: string;
        to: string;
    }) => void;
    onRefresh: () => void;
    onAutoRefresh: (sec: number) => void;
}
export declare function PeriodBar(props: PeriodBarProps): ReactNode;
