import type { ReactNode } from 'react';
export interface PeakBadgeProps {
    peak: boolean;
    boundaryMs: number;
    variant: 'compact' | 'full';
}
export declare function formatClock(ms: number): string;
export declare function PeakBadge(props: PeakBadgeProps): ReactNode;
