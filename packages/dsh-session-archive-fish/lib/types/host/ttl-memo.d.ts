export interface TtlMemoOptions<T> {
    ttlMs: number;
    load: () => T;
    now?: () => number;
}
export declare class TtlMemo<T> {
    private readonly ttlMs;
    private readonly load;
    private readonly now;
    private entry;
    private loadCount;
    constructor(options: TtlMemoOptions<T>);
    get(): T;
    invalidate(): void;
    get loads(): number;
}
