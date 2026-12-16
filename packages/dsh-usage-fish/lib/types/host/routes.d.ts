import type { Context } from '@deepseek-ai/cordis';
import type { WebRoute } from '@deepseek-ai/dsh-host-webserver';
import type { HostConnectionReader } from './connection-trust.ts';
import type { UsageService } from './usage-service.ts';
export declare const USAGE_API_PREFIX = "/api/dsh-usage";
export declare function makeUsageOverviewRoute(ctx: Context, service: UsageService, connection?: HostConnectionReader): WebRoute;
export declare function makeUsageDayRoute(ctx: Context, service: UsageService, connection?: HostConnectionReader): WebRoute;
export declare function makeUsageRefreshRoute(ctx: Context, service: UsageService, connection?: HostConnectionReader): WebRoute;
