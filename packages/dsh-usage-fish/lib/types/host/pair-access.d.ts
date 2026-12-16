/** Admits loopback, Host-admitted connections, and the legacy paired-device cookie service; without either service the fence stays loopback-only. */
import type { IncomingMessage } from 'node:http';
interface PairingAccess {
    isPairedDevice(request: IncomingMessage): boolean;
}
interface ConnectionAdmitAccess {
    admit(request: IncomingMessage): {
        readonly peer?: unknown;
        readonly rejection?: unknown;
    };
}
/** Structural context keeps shared sources independent of @deepseek-ai; production Context supplies get. */
interface LookupCtx {
    get?(name: string, strict?: boolean): unknown;
    connection?: ConnectionAdmitAccess;
    remoteWebUiPairing?: PairingAccess;
}
export declare function isPairedOrLoopbackAllowed(ctx: LookupCtx, request: IncomingMessage): boolean;
export {};
