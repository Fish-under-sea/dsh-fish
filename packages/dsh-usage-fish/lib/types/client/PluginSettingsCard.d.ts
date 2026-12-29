/**
 * Shared settings-card chrome that writes picks immediately and typed values after a pause.
 * It renders nothing while the namespace is unavailable so an uncomposed plugin leaves no UI.
 */
import { type ReactNode } from 'react';
import type { CardShell } from './settings-form.ts';
export { HelpHint } from './HelpHint.tsx';
export declare const CARD_COPY_KEYS: readonly ["settings.collapse", "settings.expand", "settings.notExposed", "settings.readOnly", "settings.saveFailed"];
export type CardCopyKey = (typeof CARD_COPY_KEYS)[number];
export type SettingsCardKey<TKey extends string = string> = TKey | CardCopyKey;
export interface PluginSettingsCardProps<TKey extends string = string> {
    t: (key: SettingsCardKey<TKey>, params?: Record<string, string | number>) => string;
    titleKey: TKey;
    descriptionKey: TKey;
    descriptionNode?: ReactNode;
    /** Locale key for the full sentence behind a shortened visible description; defaults to descriptionKey. */
    descriptionTitleKey?: TKey;
    icon?: ReactNode;
    state: CardShell;
    onSave: () => void;
    onDiscard: () => void;
    /** Title element id used by headerAction for aria-labelledby. */
    titleId?: string;
    /** Omits the body region so a header-only card draws no empty divider. */
    headerOnly?: boolean;
    /** Defaults to true so promoted sections open on arrival. */
    defaultOpen?: boolean;
    alwaysOpen?: boolean;
    hideFooter?: boolean;
    /** Trailing header control for a setting applied outside the card form. */
    headerAction?: ReactNode;
    /** Keeps rows visible when the namespace is unserved; the notice remains unless hidden. */
    renderChildrenWhenNotExposed?: boolean;
    hideNotExposedNotice?: boolean;
    density?: 'nested';
    children: ReactNode;
}
export declare function PluginSettingsCard<TKey extends string = string>(props: PluginSettingsCardProps<TKey>): import("react").JSX.Element | null;
export interface FieldProps {
    id: string;
    label: string;
    hint: string;
    /** Full hint text shown inside the help bubble when a shorter label is desired. */
    hintTitle?: string;
    /** Accessible name for the help trigger; defaults to label. */
    helpLabel?: string;
    text: string;
    /** True when the effective value comes from the user layer. */
    overridden: boolean;
    invalid: boolean;
    overriddenLabel: string;
    resetLabel: string;
    invalidLabel: string;
    disabled: boolean;
    onEdit: (text: string) => void;
    /** Clears the field so it re-inherits the composition layer. */
    onReset: () => void;
}
/**
 * Writes typed text after a pause, on Enter, or on blur; Escape restores the stored value.
 * `numeric` changes only the keypad; the field spec still validates every draft.
 */
export declare function ValueField(props: FieldProps & {
    numeric?: boolean;
    placeholder?: string;
    /** Slider bounds for coarse adjustment; the field spec still validates drafts. */
    range?: {
        min: number;
        max: number;
        step: number;
    };
}): import("react").JSX.Element;
interface SelectOption {
    value: string;
    label: string;
}
/**
 * Uses the native select under appearance skins so element-level selectors keep working.
 * The default appearance renders an animated role="listbox" popup.
 */
export declare function SelectField(props: {
    id: string;
    options: ReadonlyArray<SelectOption>;
    value: string;
    disabled: boolean;
    invalid: boolean;
    onEdit: (text: string) => void;
}): import("react").JSX.Element;
export declare function SegmentField(props: {
    id: string;
    label: string;
    options: ReadonlyArray<SelectOption>;
    value: string;
    disabled: boolean;
    invalid: boolean;
    onEdit: (text: string) => void;
    groupClassName?: string;
}): import("react").JSX.Element;
export type FieldPresentation = 'select' | 'segment';
/** Four options or wide labels take a full row under the label rather than wrapping inside one pill track. */
export declare function shouldStackSegmentOptions(options: ReadonlyArray<{
    label: string;
}>): boolean;
export declare function BooleanField(props: FieldProps & {
    inheritLabel: string;
    onLabel: string;
    offLabel: string;
    /** Defaults to segments because all three labels fit on one row. */
    presentation?: FieldPresentation;
}): import("react").JSX.Element;
export declare function ChoiceField(props: FieldProps & {
    inheritLabel: string;
    choices: ReadonlyArray<{
        value: string;
        label: string;
    }>;
    /** Defaults to select because deployment-defined choice lists may outgrow a segment row. */
    presentation?: FieldPresentation;
    groupClassName?: string;
}): import("react").JSX.Element;
/**
 * Uses a real button with role="switch" so keyboard and assistive activation announce state.
 * The thumb animates only after a local press, not when external values or tab restoration redraw it.
 */
export declare function ToggleSwitch(props: {
    labelledBy?: string;
    ariaLabel?: string;
    checked: boolean;
    disabled?: boolean;
    onChange: (next: boolean) => void;
}): import("react").JSX.Element;
