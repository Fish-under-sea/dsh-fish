export interface FiberLike {
    readonly signal?: AbortSignal;
    task?<T>(callback: () => Promise<T> | T): Promise<T>;
}
export declare function readFiberSignal(ctx: unknown): AbortSignal | undefined;
export declare function bindFiberAbort(ctx: unknown, controller: AbortController): () => void;
export declare function combineAbortSignals(...signals: ReadonlyArray<AbortSignal | undefined>): AbortSignal | undefined;
export declare function runAsFiberTask<T>(ctx: unknown, callback: () => Promise<T>): Promise<T>;
export declare function tryRunAsFiberTask<T>(ctx: unknown, callback: () => Promise<T>): Promise<T | undefined>;
