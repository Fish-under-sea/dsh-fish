/**
 * Shares one body observer across separately bundled family plugins.
 * The Symbol.for registry lets generated module copies reach the same hub.
 * Subscribers run at most once per frame; invalidation-only subscribers retain no records.
 * The last disposer releases the observer and pending records.
 * Without requestAnimationFrame the hub flushes synchronously.
 */
/** Subscribes without retaining records; older hubs ignore the marker until reload. */
export declare function subscribeBodyInvalidations(subscriber: () => void): () => void;
export declare function subscribeBodyMutations(subscriber: (records: MutationRecord[]) => void): () => void;
