/** Admits loopback or requests verified by the official Host connection service; everything else is refused. */
import type { IncomingMessage } from 'node:http';
/** Structural context keeps shared sources independent of @deepseek-ai; production Context supplies get. */
interface LookupCtx {
    get?(name: string, strict?: boolean): unknown;
    connection?: unknown;
}
export declare function isConnectionOrLoopbackAllowed(ctx: LookupCtx, request: IncomingMessage): boolean;
export {};
