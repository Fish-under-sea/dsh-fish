/**
 * Adds coarse range adjustment while the anchor remains the precise input.
 * The bubble stays inside the anchor subtree, survives an active drag, and positions within the nearest vertical scroller.
 * onInput reports live values; onCommit reports only release or a key press.
 */
import { type ReactNode } from 'react';
export interface RangeBubbleProps {
    min: number;
    max: number;
    step: number;
    /** Values outside the range park the thumb at the nearer end. */
    value: number;
    label: string;
    disabled?: boolean;
    onInput: (value: number) => void;
    onCommit: (value: number) => void;
    children: ReactNode;
}
export declare function RangeBubble(props: RangeBubbleProps): ReactNode;
