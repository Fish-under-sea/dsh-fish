import type { IncomingMessage } from 'node:http';
import type { Context } from '@deepseek-ai/cordis';
import { type HostConnectionReader } from './connection-trust.ts';
export declare function isUsageAllowed(ctx: Context, request: IncomingMessage, connection?: HostConnectionReader): boolean;
