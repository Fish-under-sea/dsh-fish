export interface FoldableRoute {
    id: string;
    live: boolean;
}
export declare function foldAliasRoutes<T extends FoldableRoute>(routes: readonly T[]): T[];
