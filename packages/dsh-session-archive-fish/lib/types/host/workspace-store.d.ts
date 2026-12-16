import type { Context } from '@deepseek-ai/cordis';
export interface WorkspaceRecordLike {
    path: string;
    title: string;
    sessionIds: string[];
    createdAt: string;
    updatedAt: string;
}
export declare function unarchiveSeamAvailable(registry: unknown): boolean;
export declare function unarchiveSessions(registry: unknown, ids: readonly string[]): Promise<void>;
export declare function archiveSession(ctx: Context, id: string): Promise<void>;
export declare function removeFromWorkspaceRows(registry: unknown, ids: readonly string[]): Promise<string[]>;
