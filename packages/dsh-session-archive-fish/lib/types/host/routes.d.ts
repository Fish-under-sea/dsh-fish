/**
 * HTTP routes for dsh-session-archive. Every route is loopback-fenced (the
 * plugin manages destructive local session data; tunnels and LAN clients get
 * 403), mutating routes additionally require POST, and the delete route
 * surfaces the host plan on confirmation mismatch.
 * @module @fish-under-sea/dsh-session-archive-fish/host/routes
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { WebRoute } from '@deepseek-ai/dsh-host-webserver';
import { type ArchiveService } from './janitor.ts';
import { type HostConnectionReader } from './connection-trust.ts';
export declare const ARCHIVE_API_PREFIX = "/api/dsh-session-archive";
type RouteFence = (req: IncomingMessage, res: ServerResponse) => boolean;
export declare function makeInventoryRoute(service: ArchiveService, fenced?: RouteFence): WebRoute;
export declare function makePreviewRoute(service: ArchiveService, fenced?: RouteFence): WebRoute;
export declare function makeArchiveRoute(service: ArchiveService, fenced?: RouteFence): WebRoute;
export declare function makeUnarchiveRoute(service: ArchiveService, fenced?: RouteFence): WebRoute;
export declare function makeDeleteRoute(service: ArchiveService, fenced?: RouteFence): WebRoute;
export declare function makeAutoPreviewRoute(service: ArchiveService, fenced?: RouteFence): WebRoute;
export declare function makeAutoRunRoute(service: ArchiveService, fenced?: RouteFence): WebRoute;
export declare function makeArchiveRoutes(service: ArchiveService, connection?: HostConnectionReader): WebRoute[];
export {};
