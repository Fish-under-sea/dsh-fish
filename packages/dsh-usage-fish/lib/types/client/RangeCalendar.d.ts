import { type ReactNode, type RefObject } from 'react';
export interface RangeCalendarProps {
    todayKey: string;
    range: {
        from: string;
        to: string;
    };
    triggerRef: RefObject<HTMLButtonElement | null>;
    onSelectRange: (range: {
        from: string;
        to: string;
    }) => void;
    onClose: () => void;
}
export declare function RangeCalendar(props: RangeCalendarProps): ReactNode;
