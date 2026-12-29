import { type ReactNode } from 'react';
export type HelpHintSide = 'top' | 'bottom';
export interface HelpHintProps {
    content: ReactNode;
    label: string;
    side?: HelpHintSide;
    maxWidth?: number;
    className?: string;
}
/**
 * Quiet inline question-mark trigger whose explanation opens on hover/focus and pins on click.
 * The bubble portals to document.body so modal and disclosure overflow never clip it; keep it
 * outside <label> and <button> elements so activating it never triggers a neighbouring control.
 */
export declare function HelpHint(props: HelpHintProps): import("react").JSX.Element | null;
