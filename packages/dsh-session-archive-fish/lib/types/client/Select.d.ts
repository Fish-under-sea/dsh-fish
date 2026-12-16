import { type ReactNode } from 'react';
export interface SelectOption {
    value: string;
    label: string;
    group?: string;
}
interface SelectProps {
    value: string;
    options: SelectOption[];
    ariaLabel: string;
    onChange: (value: string) => void;
}
export declare function Select(props: SelectProps): ReactNode;
export {};
