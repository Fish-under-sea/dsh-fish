import type { ReactNode } from 'react';
import type { UsageDayPoint } from '../core/types.ts';
import { type SpendDisplay } from '../core/spend.ts';
export declare function TrendChart(props: {
    daily: UsageDayPoint[];
    display?: SpendDisplay;
    onSelectDay: (date: string) => void;
}): ReactNode;
