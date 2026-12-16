/**
 * Bridges to the Host admission decision; a missing or throwing bridge fails closed so callers retain their own fence.
 */
import type { IncomingMessage } from 'node:http';
import type { Context } from '@deepseek-ai/cordis';
export interface HostConnectionService {
    admit?: (request: IncomingMessage) => {
        readonly peer?: unknown;
        readonly rejection?: unknown;
    };
}
export type HostConnectionReader = () => HostConnectionService | undefined;
export declare function connectionAdmits(connection: HostConnectionService | undefined, request: IncomingMessage): boolean;
/**
 * Captures connection in a scope that injects connection.authentication, because admit(request) resolves it through the calling fiber.
 * Falls back to an optional bare lookup when that service is absent.
 */
export declare function captureConnection(ctx: Context, effectName: string): HostConnectionReader;
