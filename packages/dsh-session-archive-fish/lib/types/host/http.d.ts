import type { IncomingMessage, OutgoingHttpHeaders, ServerResponse } from 'node:http';
/** Parses at most maxBytes as JSON; throws on overflow or invalid JSON. */
export declare function readBoundedJson(req: IncomingMessage, maxBytes: number): Promise<unknown>;
/**
 * Returns null for empty, invalid, oversized, or (with objectOnly) non-object bodies.
 * Overflow abandons the request without draining it; callers must not read it again.
 */
export declare function readJsonBody(req: IncomingMessage, opts?: {
    maxBytes?: number;
    objectOnly?: boolean;
}): Promise<unknown | null>;
export declare function asJsonObject(value: unknown): Record<string, unknown> | undefined;
/**
 * Forces identity encoding because the Host's undici wrapper drops content-encoding and automatic decompression.
 * Caller headers survive, but any accept-encoding value is unusable without a decoder.
 */
export declare function withIdentityEncoding(init?: RequestInit): RequestInit;
/** Writes JSON with the shared headers; caller headers may append or override them. */
export declare function writeJson(res: ServerResponse, status: number, body: unknown, headers?: OutgoingHttpHeaders): void;
