/**
 * Stages edits until they can be written: picks immediately, typed text after a pause.
 * Host read-back decides success; failed picks revert while typed drafts remain editable.
 */
import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client';
import type { SnapshotStore } from '@deepseek-ai/dsh-client-store';
export type FieldWrite = {
    kind: 'set';
    value: unknown;
} | {
    kind: 'clear';
};
export interface FieldSpec {
    field: string;
    /** `pick` writes immediately; `type` writes after typing pauses or the field blurs. */
    entry: 'pick' | 'type';
    /**
     * Host-redacted fields cannot be read back, so a staged secret is judged by mutation settlement.
     * Other writes in the same atomic batch are still judged by read-back.
     */
    secret?: boolean;
    format: (value: unknown) => string;
    /** Returns undefined for an unacceptable draft, which stays visible and unwritten. */
    parse: (text: string) => FieldWrite | undefined;
}
export interface FieldState {
    text: string;
    /** True when the effective value comes from the user layer. */
    overridden: boolean;
    invalid: boolean;
}
export interface CardShell {
    available: boolean;
    /** False when the Host does not serve this namespace; the card explains the gap instead of rendering its form. */
    exposed: boolean;
    writable: boolean;
    dirty: boolean;
    invalid: boolean;
    saving: boolean;
    failed: boolean;
    /** Host rejection reason for the last failed save, when one was provided. */
    failedReason?: string;
}
export interface CardActions {
    edit: (field: string, text: string) => void;
    /** Clears one field so it re-inherits the composition layer. */
    resetField: (field: string) => void;
    save: () => void;
    discard: () => void;
}
export declare const TYPE_PAUSE_MS = 600;
export interface BatchedWrite {
    field: string;
    op: 'set' | 'unset';
    value?: unknown;
}
/** Mirrors the Host schema constraints for numeric drafts. */
export interface NumberConstraints {
    integer?: boolean;
    min?: number;
    max?: number;
}
/** Empty text clears the field; other text must be a finite number within the constraints. */
export declare function numberField(field: string, constraints?: NumberConstraints): FieldSpec;
/** Empty text clears the field; `entry` is `pick` for values arriving whole from a picker. */
export declare function textField(field: string, entry?: FieldSpec['entry']): FieldSpec;
export declare function secretField(field: string): FieldSpec;
export declare function booleanField(field: string): FieldSpec;
/** Accepts only listed choices; empty text clears the field. */
export declare function choiceField(field: string, choices: readonly string[]): FieldSpec;
/**
 * Applies staged edits and treats the Host as the authority on acceptance.
 * A failed write restores picks and clears to stored values while keeping typed drafts editable.
 */
export declare class CardForm<T> {
    private readonly scope;
    private readonly specs;
    private readonly staged;
    private readonly listeners;
    private readonly disposeForm;
    private disposed;
    private typePause;
    private saving;
    private saveQueued;
    private failed;
    private failedReason;
    constructor(scope: ConfigForm<T>, specs: FieldSpec[]);
    /** Releases the form subscription and store listeners; later calls are no-ops. */
    dispose(): void;
    bind<S>(project: () => S): SnapshotStore<S>;
    shell(): CardShell;
    field(field: string): FieldState;
    actions(): CardActions;
    /** Serializes Host transactions; an edit requested mid-flight runs once against the settled state. */
    requestSave(): Promise<void>;
    /**
     * Applies valid drafts in one atomic mutation, then judges both the contract answer and settled read-back.
     * Invalid drafts stay visible without blocking valid writes.
     * A false answer may mean refusal or skip; a rejecting transport carries its message.
     * One missed write fails the batch, restores picks and clears, and keeps typed drafts.
     */
    save(): Promise<void>;
    /**
     * Invalid drafts stay visible without a write; edits matching the effective section produce no write.
     */
    private plan;
    private landedSet;
    private landedUnset;
    private stage;
    private applyNow;
    private specOf;
    private snapshotOf;
    private sectionValue;
    private baseValue;
    private userLayer;
    private stored;
    private publish;
}
