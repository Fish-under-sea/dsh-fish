import type { ReactNode } from 'react';
import type { UsageProviderSummary, UsageTokenTotals } from '../core/types.ts';
export declare function UsageKpis(props: {
    totals: UsageTokenTotals;
    providers: UsageProviderSummary[];
}): ReactNode;
