export declare const OFFICIAL_SQLITE_SEGMENTS_DIR = ".segments";
export declare const OFFICIAL_SQLITE_APPLICATION_ID = 1146310723;
export declare const OFFICIAL_SQLITE_USER_VERSION = 3;
/**
 * All supported official `@deepseek-ai/dsh-session-persistence-sqlite` schema
 * versions: v1 (frame layout, `traces.trace_uuid`), v2 (event-row layout,
 * `sessions.session_id`), and v3 (event-row + cold archives, `sessions.session_id`).
 */
export declare const OFFICIAL_SQLITE_USER_VERSIONS: ReadonlySet<number>;
/**
 * Canonical session id for one segment dir name. DSH persistence keys the
 * segment off the session id: a `session-<uuid>` id lands as segment
 * `<uuid>` (and some layouts keep the prefix). One dir maps to exactly one
 * canonical id — the `session-`-prefixed form used everywhere else — so the
 * inventory never produces phantom duplicate rows.
 */
export declare function canonicalSessionId(segment: string): string;
export interface SessionDirIndex {
    byId: Map<string, string>;
    sizes: Map<string, number>;
    unreadable: string[];
}
export declare function isInside(root: string, child: string): boolean;
export declare function indexSessionDirs(sessionsRoot: string): SessionDirIndex;
export declare function findSessionDir(index: SessionDirIndex, id: string): string | undefined;
export declare function rdbDbPaths(dshHome: string): string[];
export declare function officialSqliteDbPath(dshHome: string): string;
export declare function isOfficialSessionSqlite(dbPath: string): boolean;
export declare function readOfficialSqliteSessionIds(dbPath: string): Set<string>;
export declare function hasOfficialSqliteMarker(dshHome: string, id: string, nativeId?: string): boolean;
export declare function isSessionRdb(dbPath: string): boolean;
export declare function hasRdbSession(dbPath: string, id: string): boolean;
export declare function deleteRdbSession(dbPath: string, id: string): boolean;
/**
 * Physically remove one session directory. The dir must already be resolved
 * from the index (which never follows escaping symlinks); this re-validates
 * the realpath against the sessions root before the recursive removal, so no
 * caller-supplied path can delete anything outside session storage.
 */
export declare function assertSessionDirInsideRoot(dirPath: string, sessionsRoot: string): string;
export declare function removeSessionDir(dirPath: string, sessionsRoot: string): void;
