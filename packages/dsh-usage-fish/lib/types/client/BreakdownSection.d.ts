import { type ReactNode } from 'react';
import { type BreakdownSort } from '../core/period.ts';
import type { ProviderSnapshotView, UsageProviderSummary } from '../core/types.ts';
import { type SpendDisplay } from '../core/spend.ts';
export declare function BreakdownSortSelect(props: {
    sort: BreakdownSort;
    onChange: (sort: BreakdownSort) => void;
}): ReactNode;
export declare function ProvidersBreakdown(props: {
    providers: UsageProviderSummary[];
    allProviders: ProviderSnapshotView[];
    currentProvider?: string;
    grandTotal: number;
    hasUsage: boolean;
    sort: BreakdownSort;
    onSortChange: (sort: BreakdownSort) => void;
    display?: SpendDisplay;
}): ReactNode;
export declare function ModelsBreakdown(props: {
    providers: UsageProviderSummary[];
    allProviders: ProviderSnapshotView[];
    grandTotal: number;
    hasUsage: boolean;
    sort: BreakdownSort;
    onSortChange: (sort: BreakdownSort) => void;
    display?: SpendDisplay;
}): ReactNode;
