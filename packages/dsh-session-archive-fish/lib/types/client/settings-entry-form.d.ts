/**
 * Fallback settings form for pages without the webUiSettings binder.
 * It binds by profile entry id, starts with the first candidate, and rebinds when the describe mirror names one of this package's rows.
 * An unanswered or refused mirror is not absence; an answered mirror with no candidate falls back to the namespace.
 */
import type { ConfigForm, ConfigForms } from '@deepseek-ai/dsh-client-ui-settings/client';
export interface ServedEntryFormOptions<_T> {
    forms: ConfigForms;
    /** Candidate profile rows, most likely first; the last is the namespace fallback. */
    entryIds: readonly string[];
}
export declare function createServedEntryForm<T>(options: ServedEntryFormOptions<T>): ConfigForm<T>;
