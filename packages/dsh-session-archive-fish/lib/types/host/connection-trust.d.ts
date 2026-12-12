/**
 * Optional bridge to the Host connection trust decision. Newer hosts expose
 * admit(request); the rc.3 SDK cohort exposes requestRejection(request). A
 * missing or throwing bridge is not an admission: callers must retain their
 * existing loopback or pairing fence.
 */
import type { IncomingMessage } from 'node:http';
import type { Context } from '@deepseek-ai/cordis';
/** Structural host connection face across supported SDK cohorts. */
export interface HostConnectionService {
    requestRejection?: (request: IncomingMessage) => unknown;
    admit?: (request: IncomingMessage) => {
        readonly peer?: unknown;
        readonly rejection?: unknown;
    };
}
/** Lazily read the service captured in the plugin's dependency scope. */
export type HostConnectionReader = () => HostConnectionService | undefined;
/** Whether the Host's own authenticated/trusted-host decision admits a request. */
export declare function connectionAdmits(connection: HostConnectionService | undefined, request: IncomingMessage): boolean;
/**
 * Capture connection in a scope that also injects connection.authentication:
 * admit(request) resolves that service through the calling fiber. The returned
 * reader falls back to a bare optional lookup on cohorts without that service.
 */
export declare function captureConnection(ctx: Context, effectName: string): HostConnectionReader;
