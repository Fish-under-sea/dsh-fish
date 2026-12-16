/** Hands the page to webUiExtensions while that parent is live, otherwise registers the legacy first-level settings section. */
export interface WebExtensionPageService {
    readonly sectionId: string;
    registerPage(page: WebExtensionPageSeat): () => void;
}
export interface WebExtensionPageSeat {
    key: string;
    order: number;
    locale: string;
    label(): string;
    inject(): object;
    component: unknown;
    children?: Record<string, {
        kind: 'keyed' | 'list';
        scope: 'root';
    }>;
}
export interface WebExtensionPageSlots {
    register(options: never, component: never): unknown;
    spec?(key: string): unknown;
    entries?(key: string): readonly {
        component?: unknown;
        options: Record<string, unknown>;
    }[];
}
export interface WebExtensionPageContext {
    slots: WebExtensionPageSlots;
    get?(name: string): unknown;
    on?(event: never, listener: never): unknown;
}
/**
 * Keeps one reachable contribution while the parent loads or unloads.
 * Synchronous slot disposal requires a latch so a move cannot recursively register a duplicate.
 */
export declare function installWebExtensionPage(ctx: WebExtensionPageContext, page: WebExtensionPageSeat): () => void;
