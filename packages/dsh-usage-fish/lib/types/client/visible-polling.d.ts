import { type RefCallback } from 'react';
export declare function singleFlight<T>(load: () => Promise<T>): () => Promise<T>;
export declare function useVisiblePolling<T extends Element>(enabled: boolean, intervalMs: number, poll: () => void): RefCallback<T>;
