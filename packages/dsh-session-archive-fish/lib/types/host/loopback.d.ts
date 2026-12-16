/**
 * Requires a loopback socket and Host plus browser same-origin markers.
 * A reverse proxy makes both appear loopback, so forwarding headers force refusal.
 * isForwardedLoopbackRequest only describes the route; callers must gate it behind an explicit default-off switch and browser markers.
 */
import type { IncomingMessage } from 'node:http';
export declare function isIPv4Loopback(v4: string): boolean;
export declare function isLoopbackAddress(address: string | undefined): boolean;
export declare function isLoopbackHostname(hostname: string): boolean;
export declare function isProxiedRequest(request: IncomingMessage): boolean;
/**
 * Refuses forwarded requests because a proxy makes the socket and Host describe the proxy, not the client.
 */
export declare function isLoopbackRequest(request: IncomingMessage): boolean;
/**
 * Reports a forwarded request whose proxy connected to this machine's loopback upstream.
 * This is route geometry, not trust; only the operator of that proxy may opt into it.
 */
export declare function isForwardedLoopbackRequest(request: IncomingMessage): boolean;
