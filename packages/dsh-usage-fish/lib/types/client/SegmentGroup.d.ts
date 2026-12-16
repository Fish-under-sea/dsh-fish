/**
 * Shares one measured highlight across the option buttons.
 * Placement and data-pill land in the same task so the initial highlight does not slide.
 * ResizeObserver keeps it aligned across locale, font, and layout changes.
 */
import { type HTMLAttributes, type ReactNode } from 'react';
export interface SegmentGroupProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
}
export declare function SegmentGroup(props: SegmentGroupProps): ReactNode;
