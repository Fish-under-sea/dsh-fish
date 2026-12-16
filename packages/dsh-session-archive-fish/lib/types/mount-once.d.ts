/**
 * Keeps one live mount per package while preserving a mount refused during an overlapping reload.
 * A refused live fiber waits for the holder and replays unless its own fiber disposes first.
 * MOUNTED is a cross-repository Set contract; WAITERS is additive and tolerates foreign MOUNTED values.
 * Global symbols let npm and linked copies share one verdict.
 */
/** Wraps apply so one package name is live at a time; refused mounts wait for release unless their fiber disposes first. */
export declare function mountOnce<T extends (...args: any[]) => unknown>(packageName: string, fn: T): T;
