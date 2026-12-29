import { type ReactNode } from 'react';
import type { ProviderSnapshotView } from '../core/types.ts';
export declare function QuotaSection(props: {
    providers: ProviderSnapshotView[];
    currentProvider?: string;
    nowMs: number;
}): ReactNode;
