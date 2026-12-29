export interface ActiveRouteSelection {
    readonly provider?: string;
    readonly model?: string;
    readonly displayName?: string;
}
export interface ActiveRouteSource {
    getSnapshot(): ActiveRouteSelection | undefined;
    subscribe(listener: () => void): () => void;
}
export interface ActiveRouteContext {
    get(name: string): unknown;
    inject?: (deps: string[], callback: (scope: ActiveRouteContext) => (() => void) | void) => {
        dispose?: () => unknown;
    } | unknown;
}
export declare function createActiveRouteSource(ctx: ActiveRouteContext): ActiveRouteSource & {
    dispose(): void;
};
