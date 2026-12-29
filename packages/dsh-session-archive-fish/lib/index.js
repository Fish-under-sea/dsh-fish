import z from "@deepseek-ai/schemastery";
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, unlinkSync } from "node:fs";
import { dirname, isAbsolute, join, resolve, sep } from "node:path";
import { mkdir, open, readFile, rename, unlink } from "node:fs/promises";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { homedir } from "node:os";
import { isAbsolute as isAbsolute$1, join as join$1 } from "node:path/posix";
//#region src/mount-once.ts
/**
* Keeps one live mount per package while preserving a mount refused during an overlapping reload.
* A refused live fiber waits for the holder and replays unless its own fiber disposes first.
* MOUNTED is a cross-repository Set contract; WAITERS is additive and tolerates foreign MOUNTED values.
* Global symbols let npm and linked copies share one verdict.
*/
/** Cross-repository contract: package names currently mounted; the value must remain a Set. */
const MOUNTED = Symbol.for("dsh-web.mounted-plugins");
/** Additive key for mounts waiting on a live holder. */
const WAITERS = Symbol.for("dsh-web.mounted-plugins.waiters");
/**
* Repairs a foreign MOUNTED value to a Set so an incompatible build cannot break every family mount.
*/
function mountedSet() {
	const registry = globalThis;
	const existing = registry[MOUNTED];
	if (existing instanceof Set) return existing;
	const created = /* @__PURE__ */ new Set();
	registry[MOUNTED] = created;
	return created;
}
function mountWaiters() {
	const registry = globalThis;
	return registry[WAITERS] ??= /* @__PURE__ */ new Map();
}
/** Wraps apply so one package name is live at a time; refused mounts wait for release unless their fiber disposes first. */
function mountOnce(packageName, fn) {
	const mount = (...args) => {
		const mounted = mountedSet();
		const ctx = args[0];
		if (mounted.has(packageName)) {
			const waiters = mountWaiters();
			const queue = waiters.get(packageName) ?? [];
			let alive = true;
			const pending = { run: () => {
				if (alive) mount(...args);
			} };
			queue.push(pending);
			waiters.set(packageName, queue);
			ctx?.effect?.(() => () => {
				alive = false;
				const index = queue.indexOf(pending);
				if (index >= 0) queue.splice(index, 1);
			});
			if (!alive) {
				const index = queue.indexOf(pending);
				if (index >= 0) queue.splice(index, 1);
			}
			return;
		}
		mounted.add(packageName);
		let released = false;
		const release = () => {
			if (released) return;
			released = true;
			mounted.delete(packageName);
			const waiters = mountWaiters();
			const queue = waiters.get(packageName);
			if (queue === void 0) return;
			waiters.delete(packageName);
			for (const waiter of queue.splice(0)) queueMicrotask(() => {
				try {
					waiter.run();
				} catch {}
			});
		};
		try {
			ctx?.effect?.(() => release);
			return fn(...args);
		} catch (error) {
			release();
			throw error;
		}
	};
	return mount;
}
//#endregion
//#region src/host/fiber-lifecycle.ts
function fiberOf(ctx) {
	if (ctx === null || typeof ctx !== "object") return void 0;
	const fiber = ctx.fiber;
	if (fiber === null || typeof fiber !== "object") return void 0;
	return fiber;
}
function readFiberSignal(ctx) {
	const signal = fiberOf(ctx)?.signal;
	if (signal === null || typeof signal !== "object") return void 0;
	if (typeof signal.aborted !== "boolean") return void 0;
	return signal;
}
function combineAbortSignals(...signals) {
	const active = signals.filter((signal) => signal !== void 0);
	if (active.length === 0) return void 0;
	if (active.length === 1) return active[0];
	return AbortSignal.any(active);
}
function isInactiveEffectError(error) {
	if (error === null || typeof error !== "object") return false;
	return error.code === "INACTIVE_EFFECT";
}
function runAsFiberTask(ctx, callback) {
	const fiber = fiberOf(ctx);
	if (typeof fiber?.task !== "function") return callback();
	return fiber.task(callback);
}
async function tryRunAsFiberTask(ctx, callback) {
	if (readFiberSignal(ctx)?.aborted === true) return void 0;
	const fiber = fiberOf(ctx);
	if (typeof fiber?.task !== "function") return await callback();
	try {
		return await fiber.task(callback);
	} catch (error) {
		if (isInactiveEffectError(error)) return void 0;
		throw error;
	}
}
//#endregion
//#region src/core/auto-rules.ts
const DAY_MS = 864e5;
function autoArchiveCandidates(rows, options) {
	const threshold = options.days * DAY_MS;
	const candidates = [];
	for (const row of rows) {
		if (row.archived) continue;
		if (!row.lastActivityReliable || row.lastActivityAt === void 0) continue;
		if (options.protectedIds.has(row.id)) continue;
		if (options.now - row.lastActivityAt <= threshold) continue;
		candidates.push({
			id: row.id,
			lastActivityAt: row.lastActivityAt
		});
	}
	candidates.sort((a, b) => a.lastActivityAt - b.lastActivityAt);
	return candidates;
}
function autoDeleteSeedCandidates(rows, options) {
	const threshold = options.retainDays * DAY_MS;
	const candidates = [];
	for (const row of rows) {
		if (!row.archived || row.archivedAt === void 0) continue;
		if (options.protectedIds.has(row.id)) continue;
		if (row.archivedAt >= options.runStartedAt) continue;
		if (options.now - row.archivedAt <= threshold) continue;
		candidates.push({
			id: row.id,
			archivedAt: row.archivedAt,
			...row.sizeBytes !== void 0 ? { sizeBytes: row.sizeBytes } : {}
		});
	}
	candidates.sort((a, b) => a.archivedAt - b.archivedAt);
	return candidates;
}
//#endregion
//#region src/core/cascade.ts
function descendantsOf(rows, id) {
	const childIds = /* @__PURE__ */ new Map();
	for (const row of rows) childIds.set(row.id, row.childIds);
	const seen = /* @__PURE__ */ new Set();
	const queue = [...childIds.get(id) ?? []];
	while (queue.length > 0) {
		const current = queue.pop();
		if (seen.has(current)) continue;
		seen.add(current);
		for (const child of childIds.get(current) ?? []) if (!seen.has(child)) queue.push(child);
	}
	return [...seen];
}
/**
* Authoritative delete plan. Rules:
* - A direct id missing from the inventory is skipped as `not-found`.
* - A direct id that is itself protected is skipped with its own reason; its
*   family is left untouched.
* - A family (direct id plus all descendants) containing ANY protected member
*   is skipped whole with `family-protected` — never a half-deleted family.
* - Every id appears at most once in `skipped`; a directly selected protected
*   id keeps its own reason even when a relative's family also covers it.
* - Everything else in the union of safe families is deleted.
*/
function planDelete(rows, directIds, protectedReason) {
	const byId = new Map(rows.map((row) => [row.id, row]));
	const targets = /* @__PURE__ */ new Set();
	const skipped = [];
	const skippedIds = /* @__PURE__ */ new Set();
	const directSet = new Set(directIds);
	const seenDirect = /* @__PURE__ */ new Set();
	const pushSkipped = (entry) => {
		if (skippedIds.has(entry.id)) return;
		skippedIds.add(entry.id);
		skipped.push(entry);
	};
	for (const id of directIds) {
		if (seenDirect.has(id)) continue;
		seenDirect.add(id);
		if (byId.get(id) === void 0) {
			pushSkipped({
				id,
				status: "skipped",
				reason: "not-found"
			});
			continue;
		}
		const ownReason = protectedReason.get(id);
		if (ownReason !== void 0) {
			pushSkipped({
				id,
				status: "skipped",
				reason: ownReason
			});
			continue;
		}
		const family = [id, ...descendantsOf(rows, id)];
		const blocker = family.find((member) => protectedReason.has(member));
		if (blocker !== void 0) {
			for (const member of family) {
				if (targets.has(member) || skippedIds.has(member)) continue;
				if (directSet.has(member) && protectedReason.has(member)) continue;
				pushSkipped({
					id: member,
					status: "skipped",
					reason: "family-protected",
					detail: `${blocker}:${protectedReason.get(blocker)}`
				});
			}
			continue;
		}
		for (const member of family) targets.add(member);
	}
	let totalBytes = 0;
	for (const id of targets) {
		const size = byId.get(id)?.sizeBytes;
		if (typeof size === "number") totalBytes += size;
	}
	return {
		direct: [...seenDirect],
		descendants: [...targets].filter((id) => !seenDirect.has(id)),
		skipped,
		targets: [...targets],
		totalBytes
	};
}
//#endregion
//#region src/core/config.ts
function readConfigField(field) {
	if (field === void 0) return void 0;
	const ref = field;
	return typeof ref.get === "function" ? ref.get() : field;
}
function readArchiveConfig(config) {
	return {
		enabled: readConfigField(config?.enabled),
		autoArchiveEnabled: readConfigField(config?.autoArchiveEnabled),
		autoArchiveDays: readConfigField(config?.autoArchiveDays),
		autoDeleteEnabled: readConfigField(config?.autoDeleteEnabled),
		autoDeleteDays: readConfigField(config?.autoDeleteDays),
		recordManualArchive: readConfigField(config?.recordManualArchive),
		checkIntervalMin: readConfigField(config?.checkIntervalMin)
	};
}
const AUTO_ARCHIVE_DAYS_MAX = 3650;
const AUTO_DELETE_DAYS_MAX = 3650;
const CHECK_INTERVAL_MIN_MAX = 1440;
const DEFAULT_AUTO_CONFIG = {
	enabled: true,
	autoArchiveEnabled: false,
	autoArchiveDays: 7,
	autoDeleteEnabled: false,
	autoDeleteDays: 7,
	recordManualArchive: false,
	checkIntervalMin: 60
};
function validateDays(value, min, max) {
	if (typeof value !== "number" || !Number.isFinite(value)) return void 0;
	const rounded = Math.round(value);
	if (rounded < min || rounded > max) return void 0;
	return rounded;
}
function resolveAutoConfig(config) {
	const days = validateDays(config?.autoArchiveDays, 1, AUTO_ARCHIVE_DAYS_MAX);
	const retain = validateDays(config?.autoDeleteDays, 1, AUTO_DELETE_DAYS_MAX);
	const interval = validateDays(config?.checkIntervalMin, 15, CHECK_INTERVAL_MIN_MAX);
	return {
		enabled: config?.enabled ?? DEFAULT_AUTO_CONFIG.enabled,
		autoArchiveEnabled: config?.autoArchiveEnabled ?? DEFAULT_AUTO_CONFIG.autoArchiveEnabled,
		autoArchiveDays: days ?? DEFAULT_AUTO_CONFIG.autoArchiveDays,
		autoDeleteEnabled: config?.autoDeleteEnabled ?? DEFAULT_AUTO_CONFIG.autoDeleteEnabled,
		autoDeleteDays: retain ?? DEFAULT_AUTO_CONFIG.autoDeleteDays,
		recordManualArchive: config?.recordManualArchive ?? DEFAULT_AUTO_CONFIG.recordManualArchive,
		checkIntervalMin: interval ?? DEFAULT_AUTO_CONFIG.checkIntervalMin
	};
}
//#endregion
//#region src/host/session-files.ts
const OFFICIAL_SQLITE_SEGMENTS_DIR = ".segments";
/**
* All supported official `@deepseek-ai/dsh-session-persistence-sqlite` schema
* versions: v1 (frame layout, `traces.trace_uuid`), v2 (event-row layout,
* `sessions.session_id`), and v3 (event-row + cold archives, `sessions.session_id`).
*/
const OFFICIAL_SQLITE_USER_VERSIONS = /* @__PURE__ */ new Set([
	1,
	2,
	3
]);
/**
* Canonical session id for one segment dir name. DSH persistence keys the
* segment off the session id: a `session-<uuid>` id lands as segment
* `<uuid>` (and some layouts keep the prefix). One dir maps to exactly one
* canonical id — the `session-`-prefixed form used everywhere else — so the
* inventory never produces phantom duplicate rows.
*/
function canonicalSessionId(segment) {
	return segment.startsWith("session-") ? segment : `session-${segment}`;
}
function dirSize(path) {
	let total = 0;
	let entries;
	try {
		entries = readdirSync(path);
	} catch {
		return 0;
	}
	for (const entry of entries) try {
		const entryPath = join(path, entry);
		const stat = lstatSync(entryPath);
		if (stat.isSymbolicLink()) continue;
		if (stat.isDirectory()) total += dirSize(entryPath);
		else total += stat.size;
	} catch {}
	return total;
}
function isInside(root, child) {
	return relativeWithin(root, child) !== void 0;
}
function relativeWithin(root, child) {
	const rootAbs = resolve(root);
	const childAbs = resolve(child);
	if (childAbs === rootAbs) return "";
	if (!childAbs.startsWith(rootAbs + sep)) return void 0;
	return childAbs.slice(rootAbs.length + 1);
}
function indexSessionDirs(sessionsRoot) {
	const index = {
		byId: /* @__PURE__ */ new Map(),
		sizes: /* @__PURE__ */ new Map(),
		unreadable: []
	};
	if (!existsSync(sessionsRoot)) return index;
	let rootReal;
	try {
		rootReal = realpathSync(sessionsRoot);
	} catch {
		return index;
	}
	let projectDirs;
	try {
		projectDirs = readdirSync(sessionsRoot);
	} catch {
		return index;
	}
	for (const project of projectDirs) {
		if (project === ".segments") continue;
		const projectPath = join(sessionsRoot, project);
		let entries;
		try {
			entries = readdirSync(projectPath);
		} catch {
			continue;
		}
		for (const segment of entries) {
			const dirPath = join(projectPath, segment);
			let stat;
			try {
				stat = statSync(dirPath);
			} catch {
				continue;
			}
			if (!stat.isDirectory()) continue;
			let real;
			try {
				real = realpathSync(dirPath);
			} catch {
				index.unreadable.push(dirPath);
				continue;
			}
			if (!isInside(rootReal, real)) {
				index.unreadable.push(dirPath);
				continue;
			}
			for (const candidate of [canonicalSessionId(segment)]) if (!index.byId.has(candidate)) {
				index.byId.set(candidate, dirPath);
				index.sizes.set(candidate, dirSize(dirPath));
			}
		}
	}
	return index;
}
function rdbDbPaths(dshHome) {
	return [join(dshHome, "sessions", "sessions.sqlite"), join(dshHome, "sessions.sqlite")];
}
function officialSqliteDbPath(dshHome) {
	return join(dshHome, "sessions", OFFICIAL_SQLITE_SEGMENTS_DIR, "sessions.sqlite");
}
function officialSqliteSchemaVersion(db) {
	const appId = db.prepare("pragma application_id").get();
	const userVersion = db.prepare("pragma user_version").get();
	if (appId?.application_id !== 1146310723) return void 0;
	if (typeof userVersion?.user_version !== "number") return void 0;
	return OFFICIAL_SQLITE_USER_VERSIONS.has(userVersion.user_version) ? userVersion.user_version : void 0;
}
function readOfficialSqliteSessionIds(dbPath) {
	const ids = /* @__PURE__ */ new Set();
	if (!existsSync(dbPath)) return ids;
	try {
		const db = new DatabaseSync(dbPath, { readOnly: true });
		try {
			const schemaVersion = officialSqliteSchemaVersion(db);
			if (schemaVersion === void 0) return ids;
			if (schemaVersion >= 2) {
				const rows = db.prepare("select session_id from sessions").all();
				for (const row of rows) if (typeof row.session_id === "string" && row.session_id.length > 0) ids.add(canonicalSessionId(row.session_id));
			} else {
				const rows = db.prepare("select trace_uuid from traces").all();
				for (const row of rows) if (typeof row.trace_uuid === "string" && row.trace_uuid.length > 0) ids.add(canonicalSessionId(row.trace_uuid));
			}
		} finally {
			db.close();
		}
	} catch {}
	return ids;
}
function hasOfficialSqliteMarker(dshHome, id, nativeId) {
	const dir = join(dshHome, "sessions", OFFICIAL_SQLITE_SEGMENTS_DIR);
	if (!existsSync(dir)) return false;
	const canonical = canonicalSessionId(id);
	const bare = canonical.startsWith("session-") ? canonical.slice(8) : canonical;
	const spellings = /* @__PURE__ */ new Set([canonical, bare]);
	if (nativeId !== void 0 && nativeId.length > 0) spellings.add(nativeId);
	for (const spelling of spellings) if (existsSync(join(dir, `${createHash("sha256").update(spelling).digest("hex")}.json`))) return true;
	return false;
}
function isSessionRdb(dbPath) {
	if (!existsSync(dbPath)) return false;
	try {
		const db = new DatabaseSync(dbPath, { readOnly: true });
		try {
			const appId = db.prepare("pragma application_id").get();
			const userVersion = db.prepare("pragma user_version").get();
			return appId?.application_id === 1146308688 && userVersion?.user_version === 1;
		} finally {
			db.close();
		}
	} catch {
		return false;
	}
}
function hasRdbSession(dbPath, id) {
	const db = new DatabaseSync(dbPath, { readOnly: true });
	try {
		return db.prepare("select f_session_id from t_sessions where f_session_id = ? limit 1").get(id) !== void 0;
	} finally {
		db.close();
	}
}
function deleteRdbSession(dbPath, id) {
	const db = new DatabaseSync(dbPath);
	try {
		db.exec("begin");
		try {
			const result = db.prepare("delete from t_sessions where f_session_id = ?").run(id);
			const removed = Number(result.changes) > 0;
			db.exec("commit");
			return removed;
		} catch (error) {
			try {
				db.exec("rollback");
			} catch {}
			throw error;
		}
	} finally {
		db.close();
	}
}
/**
* Physically remove one session directory. The dir must already be resolved
* from the index (which never follows escaping symlinks); this re-validates
* the realpath against the sessions root before the recursive removal, so no
* caller-supplied path can delete anything outside session storage.
*/
function assertSessionDirInsideRoot(dirPath, sessionsRoot) {
	const rootReal = realpathSync(sessionsRoot);
	const real = realpathSync(dirPath);
	if (real === rootReal || !isInside(rootReal, real)) throw new Error(`refusing to remove '${dirPath}': outside the sessions root`);
	return real;
}
function removeSessionDir(dirPath, sessionsRoot) {
	rmSync(assertSessionDirInsideRoot(dirPath, sessionsRoot), {
		recursive: true,
		force: false
	});
}
//#endregion
//#region src/host/inventory.ts
function readProjcacheIndex(dshHome) {
	const path = join(dshHome, "storages", "session_projcache.json");
	if (!existsSync(path)) return { sessions: {} };
	try {
		return { sessions: JSON.parse(readFileSync(path, "utf8")).tables?.sessions ?? {} };
	} catch {
		return { sessions: {} };
	}
}
function titleFromProjcache(entry) {
	const val = entry.rows?.title?.val;
	return typeof val === "string" && val !== "" ? val : void 0;
}
/**
* The file names one session's per-session projection cache may carry. The
* harness names the file from the id form it is holding, so a session's cache
* lives under the canonical `session-<id>` spelling or the bare one. The
* canonical spelling is tried first: it is what every archive id already is,
* so a cache written under it costs exactly one read. `scrubProjcache` deletes
* under both spellings for the same reason.
*/
function projcacheSpellings(id) {
	const canonical = canonicalSessionId(id);
	const bare = canonical.startsWith("session-") ? canonical.slice(8) : canonical;
	return bare === canonical ? [canonical] : [canonical, bare];
}
async function readProjcacheEntry(path) {
	try {
		const parsed = JSON.parse(await readFile(path, "utf8"));
		const record = parsed.record ?? parsed;
		const title = typeof record.rows?.title?.val === "string" && record.rows.title.val !== "" ? record.rows.title.val : void 0;
		const createdAt = typeof record.identity?.createdAt === "number" ? record.identity.createdAt : void 0;
		const cwd = typeof record.identity?.cwd === "string" && record.identity.cwd !== "" ? record.identity.cwd : void 0;
		if (title === void 0 && createdAt === void 0 && cwd === void 0) return void 0;
		return {
			...title !== void 0 ? { title } : {},
			...createdAt !== void 0 ? { createdAt } : {},
			...cwd !== void 0 ? { cwd } : {}
		};
	} catch {
		return;
	}
}
async function readProjcacheFile(dshHome, id, cache) {
	if (cache !== void 0 && cache.has(id)) return cache.get(id) ?? void 0;
	const dir = join(dshHome, "storages", "session_projcache", "sessions");
	let entry;
	for (const spelling of projcacheSpellings(id)) {
		entry = await readProjcacheEntry(join(dir, `${spelling}.json`));
		if (entry !== void 0) break;
	}
	if (cache !== void 0) cache.set(id, entry ?? null);
	return entry;
}
function ledgerEntryFor(ledger, canonicalId, nativeId) {
	return ledger.entries[canonicalId] ?? (nativeId !== void 0 && nativeId !== canonicalId ? ledger.entries[nativeId] : void 0);
}
async function buildInventory(sources, signal) {
	const drafts = /* @__PURE__ */ new Map();
	const nativeIds = {};
	const add = (id) => {
		let draft = drafts.get(id);
		if (draft === void 0) {
			draft = {
				id,
				lastActivityReliable: false,
				running: false,
				blank: false,
				fromFeed: false,
				hasDir: false
			};
			drafts.set(id, draft);
		}
		return draft;
	};
	if (sources.feed !== void 0) try {
		const response = await sources.feed.list({}, signal);
		for (const item of response.items ?? []) {
			if (typeof item.sessionId !== "string" || item.sessionId === "") continue;
			const id = canonicalSessionId(item.sessionId);
			if (id !== item.sessionId && nativeIds[id] === void 0) nativeIds[id] = item.sessionId;
			const draft = add(id);
			draft.fromFeed = true;
			draft.running = item.running === true;
			draft.blank = item.blank === true;
			if (typeof item.updatedAt === "number") {
				draft.lastActivityAt = item.updatedAt;
				draft.lastActivityReliable = true;
			}
			if (typeof item.cwd === "string" && item.cwd !== "") draft.cwd = item.cwd;
			if (typeof item.parentSessionId === "string" && item.parentSessionId !== "") draft.parentId = canonicalSessionId(item.parentSessionId);
			if (item.origin === "subagent") draft.origin = "subagent";
		}
	} catch (error) {
		if (signal.aborted) throw error;
	}
	const dirIndex = sources.dirIndex ?? indexSessionDirs(join(sources.dshHome, "sessions"));
	for (const id of dirIndex.byId.keys()) add(id).hasDir = true;
	const projcache = sources.projcacheIndex ?? readProjcacheIndex(sources.dshHome);
	for (const [id, entry] of Object.entries(projcache.sessions)) {
		const draft = drafts.get(id);
		if (draft === void 0) continue;
		if (draft.title === void 0) draft.title = titleFromProjcache(entry);
		if (draft.createdAt === void 0 && typeof entry.identity?.createdAt === "number") draft.createdAt = entry.identity.createdAt;
		if (draft.cwd === void 0 && typeof entry.identity?.cwd === "string" && entry.identity.cwd !== "") draft.cwd = entry.identity.cwd;
	}
	const workspaces = [];
	const workspaceOf = /* @__PURE__ */ new Map();
	if (sources.registry !== void 0) try {
		for (const entity of sources.registry.list()) {
			workspaces.push({
				id: entity.id,
				title: entity.title,
				path: entity.path,
				sessionIds: [...entity.sessionIds].map(canonicalSessionId)
			});
			for (const sessionId of entity.sessionIds) {
				const list = workspaceOf.get(canonicalSessionId(sessionId));
				if (list === void 0) workspaceOf.set(canonicalSessionId(sessionId), [entity.id]);
				else if (!list.includes(entity.id)) list.push(entity.id);
			}
		}
	} catch {}
	let archivedSessionIds = [];
	if (sources.registry !== void 0) try {
		archivedSessionIds = [...sources.registry.archivedSessionIds];
	} catch {
		archivedSessionIds = [];
	}
	const archivedSet = new Set(archivedSessionIds.map((id) => {
		const canonical = canonicalSessionId(id);
		if (canonical !== id && nativeIds[canonical] === void 0) nativeIds[canonical] = id;
		return canonical;
	}));
	for (const id of archivedSet) if (!drafts.has(id)) add(id);
	for (const draft of drafts.values()) {
		if (draft.title !== void 0 && draft.createdAt !== void 0 && draft.cwd !== void 0) continue;
		if (signal.aborted) throw new Error("inventory aborted");
		const entry = await readProjcacheFile(sources.dshHome, draft.id, sources.projcacheFiles);
		if (entry === void 0) continue;
		if (draft.title === void 0 && entry.title !== void 0) draft.title = entry.title;
		if (draft.createdAt === void 0 && entry.createdAt !== void 0) draft.createdAt = entry.createdAt;
		if (draft.cwd === void 0 && entry.cwd !== void 0) draft.cwd = entry.cwd;
	}
	const childIds = /* @__PURE__ */ new Map();
	for (const draft of drafts.values()) {
		if (draft.parentId === void 0) continue;
		const list = childIds.get(draft.parentId);
		if (list === void 0) childIds.set(draft.parentId, [draft.id]);
		else list.push(draft.id);
	}
	const rows = [];
	for (const draft of drafts.values()) {
		const issues = [];
		if (draft.title === void 0) issues.push("no-title");
		const archived = archivedSet.has(draft.id);
		const ledgerEntry = archived ? ledgerEntryFor(sources.ledger, draft.id, nativeIds[draft.id]) : void 0;
		const archivedAt = ledgerEntry?.archivedAt;
		const archivedAtSource = ledgerEntry?.source;
		if (archived && archivedAt === void 0) issues.push("no-archive-time");
		if (draft.fromFeed === false) issues.push("unreadable");
		if (draft.fromFeed === false && draft.hasDir === false) issues.push("no-data");
		const childList = childIds.get(draft.id) ?? [];
		const sizeBytes = dirIndex.sizes.get(draft.id);
		const hostProtectedReason = sources.hostProtectedReason?.get(draft.id);
		rows.push({
			id: draft.id,
			...draft.title !== void 0 ? { title: draft.title } : {},
			...draft.createdAt !== void 0 ? { createdAt: draft.createdAt } : {},
			...draft.cwd !== void 0 ? { cwd: draft.cwd } : {},
			workspaceIds: workspaceOf.get(draft.id) ?? [],
			archived,
			...archivedAt !== void 0 ? { archivedAt } : {},
			...archivedAt !== void 0 && archivedAtSource !== void 0 ? { archivedAtSource } : {},
			...draft.lastActivityAt !== void 0 ? { lastActivityAt: draft.lastActivityAt } : {},
			lastActivityReliable: draft.lastActivityReliable,
			...sizeBytes !== void 0 ? { sizeBytes } : {},
			running: draft.running,
			...hostProtectedReason !== void 0 ? { hostProtectedReason } : {},
			blank: draft.blank,
			...draft.origin !== void 0 ? { origin: draft.origin } : {},
			...draft.parentId !== void 0 ? { parentId: draft.parentId } : {},
			childIds: childList,
			childCount: childList.length,
			issues
		});
	}
	rows.sort((a, b) => (b.lastActivityAt ?? 0) - (a.lastActivityAt ?? 0) || a.id.localeCompare(b.id));
	return {
		rows,
		workspaces,
		archivedSessionIds,
		dirIndex,
		nativeIds
	};
}
//#endregion
//#region src/host/ledger.ts
function createLedgerDocument() {
	return {
		version: 1,
		entries: {}
	};
}
function deserializeLedger(raw) {
	let parsed;
	try {
		parsed = JSON.parse(raw);
	} catch {
		return createLedgerDocument();
	}
	if (typeof parsed !== "object" || parsed === null) return createLedgerDocument();
	const doc = parsed;
	if (doc.version !== 1 || typeof doc.entries !== "object" || doc.entries === null) return createLedgerDocument();
	const entries = {};
	for (const [id, value] of Object.entries(doc.entries)) {
		if (typeof value !== "object" || value === null) continue;
		const entry = value;
		if (typeof entry.archivedAt !== "number" || !Number.isFinite(entry.archivedAt)) continue;
		if (entry.source !== "manual" && entry.source !== "auto" && entry.source !== "observed") continue;
		entries[id] = {
			archivedAt: entry.archivedAt,
			source: entry.source
		};
	}
	return {
		version: 1,
		entries
	};
}
function deserializeAutoState(raw) {
	let parsed;
	try {
		parsed = JSON.parse(raw);
	} catch {
		return { version: 1 };
	}
	if (typeof parsed !== "object" || parsed === null) return { version: 1 };
	const doc = parsed;
	if (doc.version !== 1) return { version: 1 };
	const state = { version: 1 };
	if (isRunStats(doc.lastArchiveRun)) state.lastArchiveRun = doc.lastArchiveRun;
	if (isRunStats(doc.lastDeleteRun)) state.lastDeleteRun = doc.lastDeleteRun;
	if (typeof doc.nextCheckAt === "number" && Number.isFinite(doc.nextCheckAt)) state.nextCheckAt = doc.nextCheckAt;
	return state;
}
function isRunStats(value) {
	if (typeof value !== "object" || value === null) return false;
	const stats = value;
	return typeof stats.at === "number" && typeof stats.total === "number" && typeof stats.ok === "number" && typeof stats.skipped === "number" && typeof stats.failed === "number" && Array.isArray(stats.entries);
}
/** Atomic JSON write: unique temp file, fsync, rename. */
async function writeJsonAtomic(path, value) {
	await mkdir(dirname(path), { recursive: true });
	const temp = `${path}.${process.pid}.${Date.now()}.tmp`;
	try {
		const handle = await open(temp, "w");
		try {
			await handle.writeFile(JSON.stringify(value, null, 1), "utf8");
			await handle.sync();
		} finally {
			await handle.close();
		}
		await rename(temp, path);
	} catch (error) {
		await unlink(temp).catch(() => {});
		throw error;
	}
}
function capEntries(entries, cap = 50) {
	return entries.slice(0, cap);
}
//#endregion
//#region src/host/ttl-memo.ts
var TtlMemo = class {
	ttlMs;
	load;
	now;
	entry;
	loadCount = 0;
	constructor(options) {
		this.ttlMs = options.ttlMs;
		this.load = options.load;
		this.now = options.now ?? (() => Date.now());
	}
	get() {
		const at = this.now();
		const entry = this.entry;
		if (entry !== void 0 && at - entry.at < this.ttlMs && at >= entry.at) return entry.value;
		const value = this.load();
		this.loadCount += 1;
		this.entry = {
			at,
			value
		};
		return value;
	}
	invalidate() {
		this.entry = void 0;
	}
	get loads() {
		return this.loadCount;
	}
};
//#endregion
//#region src/host/dir-index-cache.ts
var DirIndexCache = class {
	memo;
	constructor(options) {
		this.memo = new TtlMemo({
			ttlMs: options.ttlMs,
			load: options.scan,
			now: options.now
		});
	}
	get() {
		return this.memo.get();
	}
	invalidate() {
		this.memo.invalidate();
	}
	get scans() {
		return this.memo.loads;
	}
};
//#endregion
//#region src/dsh-home.ts
/** Resolves DSH_HOME and DSH_AGENTS_HOME from non-blank environment overrides, then platform home fallbacks matching @deepseek-ai/dsh-home-paths. */
function expandHome(path, home = homedir()) {
	const j = home.startsWith("/") ? join$1 : join;
	if (path === "~") return home;
	if (path.startsWith("~/") || path.startsWith("~\\")) return j(home, path.slice(2));
	return path;
}
function resolveUserRoot(envValue, defaultDirName, home) {
	const isPosix = home.startsWith("/");
	const j = isPosix ? join$1 : join;
	const isAbs = isPosix ? isAbsolute$1 : isAbsolute;
	if (envValue !== void 0 && envValue.trim() !== "") {
		const expanded = expandHome(envValue.trim(), home);
		return isAbs(expanded) ? expanded : j(process.cwd(), expanded);
	}
	return j(home, defaultDirName);
}
function resolveDshHome(env = process.env, home = homedir()) {
	return resolveUserRoot(env.DSH_HOME, ".dsh", home);
}
function dshHome() {
	return resolveDshHome();
}
//#endregion
//#region src/host/workspace-store.ts
function unarchiveSeamAvailable(registry) {
	return typeof registry?.unarchiveSession === "function";
}
async function unarchiveSessions(registry, ids) {
	if (ids.length === 0) return;
	const seam = registry;
	if (!unarchiveSeamAvailable(seam)) throw new Error("workspace registry does not expose unarchiveSession");
	for (const id of ids) await seam.unarchiveSession?.(id);
}
async function archiveSession(ctx, id) {
	const registry = ctx.workspaceRegistry;
	if (typeof registry?.archiveSession !== "function") throw new Error("workspace registry does not expose archiveSession");
	await registry.archiveSession(id);
}
async function removeFromWorkspaceRows(registry, ids) {
	if (ids.length === 0) return [];
	const seam = registry;
	const drop = new Set(ids.map(canonicalSessionId));
	const matches = (id) => drop.has(canonicalSessionId(id));
	const touched = [];
	let entities;
	try {
		entities = seam.list();
	} catch {
		return [];
	}
	for (const entity of entities) {
		if (typeof entity.mutate !== "function") continue;
		let changed = false;
		await entity.mutate((record) => {
			const sessionIds = record.sessionIds.filter((id) => !matches(id));
			if (sessionIds.length === record.sessionIds.length) return record;
			changed = true;
			return {
				...record,
				sessionIds
			};
		});
		if (changed) touched.push(entity.id);
	}
	return touched;
}
//#endregion
//#region src/host/janitor.ts
var PlanMismatchError = class extends Error {
	plan;
	constructor(plan) {
		super("delete plan mismatch");
		this.plan = plan;
	}
};
var BusyError = class extends Error {
	constructor() {
		super("another archive operation is running");
	}
};
function sessionPersistenceDeleteSeam(value) {
	if (value === null || typeof value !== "object") return void 0;
	const face = value;
	if (typeof face.capabilities !== "function" || typeof face.reserveDeletion !== "function") return void 0;
	return face;
}
/**
* Connected target families over the inventory's parent/child edges, in
* `targets` order. Groups are disjoint so a session selected both directly and
* through its parent is reserved at most once, and an unreserved member never
* leaves its family half-deleted.
*/
function groupDeleteFamilies(rows, targets) {
	const targetSet = new Set(targets);
	const orderById = new Map(targets.map((id, index) => [id, index]));
	const links = /* @__PURE__ */ new Map();
	for (const row of rows) {
		if (!targetSet.has(row.id)) continue;
		const neighbors = /* @__PURE__ */ new Set();
		if (row.parentId !== void 0 && targetSet.has(row.parentId)) neighbors.add(row.parentId);
		for (const child of row.childIds) if (targetSet.has(child)) neighbors.add(child);
		links.set(row.id, [...neighbors]);
	}
	const seen = /* @__PURE__ */ new Set();
	const families = [];
	for (const id of targets) {
		if (seen.has(id)) continue;
		const group = [];
		const queue = [id];
		seen.add(id);
		while (queue.length > 0) {
			const current = queue.shift();
			group.push(current);
			for (const next of links.get(current) ?? []) {
				if (seen.has(next)) continue;
				seen.add(next);
				queue.push(next);
			}
		}
		group.sort((a, b) => (orderById.get(a) ?? 0) - (orderById.get(b) ?? 0));
		families.push(group);
	}
	return families;
}
function persistenceErrorCode(error) {
	if (error === null || typeof error !== "object") return void 0;
	const code = error.code;
	return typeof code === "string" ? code : void 0;
}
function isDeleteUnsupported(error) {
	return persistenceErrorCode(error) === "SESSION_DELETE_UNSUPPORTED";
}
function isLockConflict(error) {
	const code = persistenceErrorCode(error);
	if (code !== void 0 && [
		"SESSION_ALREADY_OWNED",
		"EBUSY",
		"EAGAIN"
	].includes(code)) return true;
	if (error !== null && typeof error === "object" && error.name === "SessionAlreadyOwnedError") return true;
	const message = error instanceof Error ? error.message : String(error);
	return /already owned|write lock|already locked/i.test(message);
}
function detailOf(error) {
	return error instanceof Error ? error.message.slice(0, 200) : String(error).slice(0, 200);
}
const PREVIEW_MESSAGE_CAP = 6;
const PREVIEW_TEXT_CAP = 400;
/**
* Ids whose archive time is unknown to the ledger even though the session is
* archived - sessions archived from the official sidebar, which never reaches
* this plugin. Their rows carry no `archivedAt`, so the retention clock cannot
* start for them (`autoDeleteSeedCandidates` skips them) until something
* records one. The order follows the row order, so a backfill is deterministic.
*
* Rows flagged `unreadable` or `no-data` are deliberately excluded. Those flags
* say the plugin could not read the session's data on this pass, which is
* usually transient (an unmounted volume, a drive that is not ready, a failed
* read on a busy host) - the session itself is still there. Recording an
* archive time for such a row would start a clock that ends in an
* unrecoverable physical delete, turning a temporary read failure into
* permanent data loss. They keep "archive time unknown" and stay outside
* auto-delete, exactly as before this switch existed; once the data reads
* again the flag clears and the next pass can record the time.
*/
function observedArchiveIds(rows) {
	const ids = [];
	for (const row of rows) {
		if (row.archived !== true) continue;
		if (row.archivedAt !== void 0) continue;
		if (row.issues.includes("unreadable") || row.issues.includes("no-data")) continue;
		ids.push(row.id);
	}
	return ids;
}
function projectObservedArchives(rows, backfilled, now) {
	return rows.map((row) => backfilled.has(row.id) ? {
		...row,
		archivedAt: now,
		archivedAtSource: "observed"
	} : row);
}
const DIR_INDEX_TTL_MS = 2e3;
const PROJCACHE_INDEX_TTL_MS = 2e3;
var ArchiveService = class {
	ctx;
	dshHome;
	ledgerPath;
	statePath;
	ledger = {
		version: 1,
		entries: {}
	};
	autoState = { version: 1 };
	config = resolveAutoConfig(void 0);
	projcacheFiles = /* @__PURE__ */ new Map();
	dirIndex = new DirIndexCache({
		ttlMs: DIR_INDEX_TTL_MS,
		scan: () => indexSessionDirs(join(this.dshHome, "sessions"))
	});
	projcacheIndex = new TtlMemo({
		ttlMs: PROJCACHE_INDEX_TTL_MS,
		load: () => readProjcacheIndex(this.dshHome)
	});
	loaded = false;
	disposed = false;
	lockHeld = false;
	busy = /* @__PURE__ */ new Set();
	cycleRunning = false;
	schedulerTimer;
	constructor(ctx, options = {}) {
		this.ctx = ctx;
		this.dshHome = options.dshHome ?? dshHome();
		this.ledgerPath = join(this.dshHome, "dsh-session-archive", "archive-ledger.json");
		this.statePath = join(this.dshHome, "dsh-session-archive", "state.json");
	}
	async start() {
		const [rawLedger, rawState] = await Promise.all([this.readFile(this.ledgerPath), this.readFile(this.statePath)]);
		if (rawLedger !== void 0) try {
			this.ledger = deserializeLedger(rawLedger);
		} catch {
			this.ledger = {
				version: 1,
				entries: {}
			};
		}
		if (rawState !== void 0) try {
			this.autoState = deserializeAutoState(rawState);
		} catch {
			this.autoState = { version: 1 };
		}
		this.loaded = true;
		this.armScheduler(true);
	}
	stop() {
		this.disposed = true;
		if (this.schedulerTimer !== void 0) clearTimeout(this.schedulerTimer);
		this.schedulerTimer = void 0;
	}
	applyConfig(raw) {
		this.config = resolveAutoConfig(raw);
		if (this.loaded) this.armScheduler(false);
	}
	get autoConfig() {
		return this.config;
	}
	ledgerSnapshot() {
		return this.ledger;
	}
	readFile(path) {
		return import("node:fs/promises").then((fs) => fs.readFile(path, "utf8")).catch(() => void 0);
	}
	async flushLedger() {
		if (!this.loaded) return;
		await writeJsonAtomic(this.ledgerPath, this.ledger).catch(() => {});
	}
	async flushState() {
		if (!this.loaded) return;
		await writeJsonAtomic(this.statePath, this.autoState).catch(() => {});
	}
	async recordObservedArchives(built, now) {
		if (!this.config.recordManualArchive) return [];
		const ids = observedArchiveIds(built.rows);
		for (const id of ids) this.ledger.entries[id] = {
			archivedAt: now,
			source: "observed"
		};
		if (ids.length > 0) await this.flushLedger();
		return ids;
	}
	sources() {
		return {
			feed: this.serviceFace("sessionController"),
			registry: this.serviceFace("workspaceRegistry"),
			dshHome: this.dshHome,
			ledger: this.ledger,
			projcacheFiles: this.projcacheFiles,
			dirIndex: this.dirIndex.get(),
			projcacheIndex: this.projcacheIndex.get(),
			hostProtectedReason: this.hostProtectedReasons()
		};
	}
	serviceFace(name) {
		try {
			return this.ctx.get(name);
		} catch {
			return;
		}
	}
	liveSessionIds() {
		const store = this.serviceFace("sessions");
		const ids = /* @__PURE__ */ new Set();
		if (store === void 0 || typeof store.list !== "function") return ids;
		try {
			for (const session of store.list() ?? []) {
				const id = session?.id;
				if (typeof id === "string") ids.add(canonicalSessionId(id));
			}
		} catch {}
		return ids;
	}
	hostProtectedReasons() {
		const map = /* @__PURE__ */ new Map();
		for (const id of this.liveSessionIds()) map.set(id, "attached");
		for (const id of this.busy) map.set(canonicalSessionId(id), "in-flight");
		return map;
	}
	pinnedSessionIds() {
		try {
			const registry = this.ctx.workspaceRegistry;
			if (registry === void 0 || !("pinnedSessionIds" in registry)) return void 0;
			const pinned = registry.pinnedSessionIds;
			if (!Array.isArray(pinned)) return void 0;
			return new Set(pinned.map((id) => canonicalSessionId(id)));
		} catch {
			return;
		}
	}
	automaticPinBlock(id) {
		const pinned = this.pinnedSessionIds();
		if (pinned === void 0) return {
			id,
			status: "failed",
			reason: "error",
			detail: "workspace pin state unavailable"
		};
		return pinned.has(id) ? {
			id,
			status: "skipped",
			reason: "pinned"
		} : void 0;
	}
	protectedReason(currentSessionId, rows) {
		const map = /* @__PURE__ */ new Map();
		for (const id of this.liveSessionIds()) map.set(id, "attached");
		if (rows !== void 0) {
			for (const row of rows) if (row.running && !map.has(row.id)) map.set(row.id, "running");
		}
		if (currentSessionId !== void 0 && currentSessionId !== "") map.set(canonicalSessionId(currentSessionId), "current");
		for (const id of this.busy) map.set(id, "in-flight");
		return map;
	}
	statsFrom(results, at) {
		let ok = 0;
		let skipped = 0;
		let failed = 0;
		const entries = [];
		for (const result of results) if (result.status === "ok") ok += 1;
		else if (result.status === "skipped") {
			skipped += 1;
			entries.push(result);
		} else {
			failed += 1;
			entries.push(result);
		}
		return {
			at,
			total: results.length,
			ok,
			skipped,
			failed,
			entries: capEntries(entries)
		};
	}
	async inventory() {
		const signal = combineAbortSignals(AbortSignal.timeout(3e4), readFiberSignal(this.ctx)) ?? AbortSignal.timeout(3e4);
		const built = await buildInventory(this.sources(), signal);
		const workspaces = built.workspaces;
		return {
			generatedAt: Date.now(),
			rows: built.rows,
			workspaces,
			archivedSessionIds: built.archivedSessionIds,
			auto: this.autoView()
		};
	}
	autoView() {
		return {
			...this.autoState.lastArchiveRun !== void 0 ? { lastArchiveRun: this.autoState.lastArchiveRun } : {},
			...this.autoState.lastDeleteRun !== void 0 ? { lastDeleteRun: this.autoState.lastDeleteRun } : {},
			...this.autoState.nextCheckAt !== void 0 ? { nextCheckAt: this.autoState.nextCheckAt } : {},
			cycleRunning: this.cycleRunning
		};
	}
	withLock(fn) {
		if (this.lockHeld) return Promise.reject(new BusyError());
		this.lockHeld = true;
		const run = (async () => fn())();
		const release = () => {
			this.lockHeld = false;
		};
		run.then(release, release);
		return run;
	}
	async archive(ids, source, currentSessionId) {
		return this.withLock(async () => {
			const results = [];
			const now = Date.now();
			const built = await buildInventory(this.sources(), AbortSignal.timeout(3e4));
			const byId = new Map(built.rows.map((row) => [row.id, row]));
			for (const id of ids) {
				const row = byId.get(id);
				if (row === void 0) {
					results.push({
						id,
						status: "skipped",
						reason: "not-found"
					});
					continue;
				}
				if (row.archived) {
					results.push({
						id,
						status: "skipped",
						reason: "already-archived"
					});
					continue;
				}
				if (source === "auto") {
					const pinBlock = this.automaticPinBlock(id);
					if (pinBlock !== void 0) {
						results.push(pinBlock);
						continue;
					}
					const reason = this.protectedReason(currentSessionId, built.rows).get(id);
					if (reason !== void 0) {
						results.push({
							id,
							status: "skipped",
							reason
						});
						continue;
					}
				}
				this.busy.add(id);
				try {
					await archiveSession(this.ctx, built.nativeIds[id] ?? id);
					this.ledger.entries[id] = {
						archivedAt: now,
						source
					};
					results.push({
						id,
						status: "ok"
					});
				} catch (error) {
					results.push({
						id,
						status: "failed",
						reason: "error",
						detail: error instanceof Error ? error.message.slice(0, 200) : String(error)
					});
				} finally {
					this.busy.delete(id);
				}
			}
			await this.flushLedger();
			return {
				results,
				freedBytes: 0
			};
		});
	}
	async unarchive(ids) {
		return this.withLock(async () => {
			const results = [];
			const built = await buildInventory(this.sources(), AbortSignal.timeout(3e4));
			const byId = new Map(built.rows.map((row) => [row.id, row]));
			const toUnarchive = [];
			for (const id of ids) {
				const row = byId.get(id);
				if (row === void 0) {
					results.push({
						id,
						status: "skipped",
						reason: "not-found"
					});
					continue;
				}
				if (!row.archived) {
					results.push({
						id,
						status: "skipped",
						reason: "not-archived"
					});
					continue;
				}
				toUnarchive.push(id);
			}
			try {
				await unarchiveSessions(this.ctx.workspaceRegistry, toUnarchive.map((id) => built.nativeIds[id] ?? id));
				for (const id of toUnarchive) {
					delete this.ledger.entries[id];
					const native = built.nativeIds[id];
					if (native !== void 0 && native !== id) delete this.ledger.entries[native];
					results.push({
						id,
						status: "ok"
					});
				}
			} catch (error) {
				for (const id of toUnarchive) results.push({
					id,
					status: "failed",
					reason: "missing-seam",
					detail: error instanceof Error ? error.message.slice(0, 200) : String(error)
				});
			}
			await this.flushLedger();
			return {
				results,
				freedBytes: 0
			};
		});
	}
	async deleteSessions(ids, options = {}) {
		return runAsFiberTask(this.ctx, () => this.withLock(async () => {
			const built = await buildInventory(this.sources(), AbortSignal.timeout(3e4));
			const protectedMap = this.protectedReason(options.currentSessionId, built.rows);
			const plan = planDelete(built.rows, ids, protectedMap);
			if (typeof options.expectedTotal === "number" && plan.targets.length > options.expectedTotal) throw new PlanMismatchError(plan);
			if (!unarchiveSeamAvailable(this.ctx.workspaceRegistry)) return {
				results: plan.targets.map((id) => ({
					id,
					status: "failed",
					reason: "missing-seam",
					detail: "workspace registry seam unavailable"
				})),
				freedBytes: 0
			};
			for (const id of plan.targets) this.busy.add(id);
			try {
				return await this.executeDelete(plan, built);
			} finally {
				for (const id of plan.targets) this.busy.delete(id);
			}
		}));
	}
	/**
	* The deletion pipeline, in the crash-safe order: archive markers, then
	* workspace rows, then per-session storage (`reservation.delete()` when the
	* persistence seam supports deletion, else rdb rows and session dirs), then
	* the projection cache, then the archive ledger. Reservations are taken and
	* lock-checked before any of those steps; every held reservation is released
	* in `finally` (`release` is idempotent after `delete`).
	*/
	async executeDelete(plan, built) {
		const sizeById = new Map(built.rows.map((row) => [row.id, row.sizeBytes]));
		const officialSqliteIds = readOfficialSqliteSessionIds(officialSqliteDbPath(this.dshHome));
		const seam = sessionPersistenceDeleteSeam(this.serviceFace("sessionPersistence"));
		if (seam !== void 0) return await this.executeReservedDelete(plan, /* @__PURE__ */ new Map(), built, sizeById, seam, officialSqliteIds);
		const results = /* @__PURE__ */ new Map();
		const legacyTargets = [];
		for (const id of plan.targets) if (officialSqliteIds.has(id) || hasOfficialSqliteMarker(this.dshHome, id, built.nativeIds[id])) results.set(id, {
			id,
			status: "failed",
			reason: "missing-seam",
			detail: "session is stored in official SQLite persistence (.segments/sessions.sqlite), which does not expose a delete seam"
		});
		else legacyTargets.push(id);
		if (legacyTargets.length === 0) return this.deleteBatchResponse(plan, results, 0);
		return await this.executeLegacyDelete(plan, legacyTargets, results, built, sizeById);
	}
	deleteBatchResponse(plan, results, freedBytes) {
		return {
			results: [...plan.skipped, ...plan.targets.map((id) => results.get(id) ?? {
				id,
				status: "failed",
				reason: "error"
			})],
			freedBytes
		};
	}
	async finishDeletedBookkeeping(deleted, built) {
		if (deleted.size > 0) this.dirIndex.invalidate();
		await this.scrubProjcache(deleted, built.nativeIds);
		for (const id of deleted) {
			delete this.ledger.entries[id];
			const native = built.nativeIds[id];
			if (native !== void 0 && native !== id) delete this.ledger.entries[native];
		}
		await this.flushLedger();
	}
	freedBytesOf(deleted, sizeById) {
		let freedBytes = 0;
		for (const id of deleted) {
			const size = sizeById.get(id);
			if (typeof size === "number") freedBytes += size;
		}
		return freedBytes;
	}
	prepareTargetStoragePlan(id, built, rowById, rdbPaths) {
		const dir = built.dirIndex.byId.get(id);
		if (dir !== void 0) try {
			assertSessionDirInsideRoot(dir, join(this.dshHome, "sessions"));
		} catch (error) {
			return {
				ok: false,
				reason: "error",
				detail: detailOf(error)
			};
		}
		const native = built.nativeIds[id];
		const spellings = native !== void 0 && native !== id ? [id, native] : [id];
		const rdbDbs = [];
		try {
			for (const dbPath of rdbPaths) if (spellings.some((spelling) => hasRdbSession(dbPath, spelling))) rdbDbs.push(dbPath);
		} catch (error) {
			return {
				ok: false,
				reason: "error",
				detail: `session rdb check failed: ${detailOf(error)}`
			};
		}
		if (dir === void 0 && rdbDbs.length === 0 && rowById.get(id)?.issues.includes("no-data") !== true) return {
			ok: false,
			reason: "unreadable",
			detail: "no session storage found"
		};
		return {
			ok: true,
			storage: {
				dir,
				rdbDbs
			}
		};
	}
	async executeReservedDelete(plan, results, built, sizeById, seam, officialSqliteIds) {
		let deleteCapable = false;
		let capabilityError;
		try {
			deleteCapable = seam.capabilities()?.delete === true;
		} catch (error) {
			capabilityError = error;
			deleteCapable = false;
		}
		if (!deleteCapable) {
			const detail = capabilityError === void 0 ? "session persistence backend does not support session deletion (capabilities().delete is false)" : `session persistence capabilities() failed: ${detailOf(capabilityError)}`;
			for (const id of plan.targets) results.set(id, {
				id,
				status: "failed",
				reason: "missing-seam",
				detail
			});
			return this.deleteBatchResponse(plan, results, 0);
		}
		const rdbPaths = rdbDbPaths(this.dshHome).filter((path) => isSessionRdb(path));
		const rowById = new Map(built.rows.map((row) => [row.id, row]));
		const storageById = /* @__PURE__ */ new Map();
		const reservations = /* @__PURE__ */ new Map();
		const releaseHeld = async (held) => {
			for (const reservation of [...held].reverse()) try {
				await reservation.release();
			} catch {}
		};
		try {
			const refused = /* @__PURE__ */ new Set();
			for (const family of groupDeleteFamilies(built.rows, plan.targets)) {
				const refuseFamily = (reason, detail) => {
					for (const id of family) {
						refused.add(id);
						results.set(id, {
							id,
							status: "failed",
							reason,
							detail
						});
					}
				};
				if (family.some((id) => officialSqliteIds.has(id) || hasOfficialSqliteMarker(this.dshHome, id, built.nativeIds[id]))) {
					refuseFamily("missing-seam", "session is stored in official SQLite persistence (.segments/sessions.sqlite), which does not expose a delete seam");
					continue;
				}
				let storageFailure;
				for (const id of family) {
					if (storageFailure !== void 0) break;
					const prepared = this.prepareTargetStoragePlan(id, built, rowById, rdbPaths);
					if (prepared.ok) storageById.set(id, prepared.storage);
					else storageFailure = {
						reason: prepared.reason,
						detail: prepared.detail
					};
				}
				if (storageFailure !== void 0) {
					refuseFamily(storageFailure.reason, storageFailure.detail);
					continue;
				}
				const familyHeld = [];
				let failure;
				let failed = false;
				for (const id of family) {
					if (storageById.get(id)?.dir === void 0) continue;
					try {
						const reservation = await seam.reserveDeletion(built.nativeIds[id] ?? id);
						familyHeld.push(reservation);
						reservations.set(id, reservation);
					} catch (error) {
						failed = true;
						failure = error;
						break;
					}
				}
				if (failed) {
					await releaseHeld(familyHeld);
					for (const id of family) reservations.delete(id);
					const reason = isDeleteUnsupported(failure) ? "missing-seam" : isLockConflict(failure) ? "busy" : "error";
					refuseFamily(reason, `${isDeleteUnsupported(failure) ? "SESSION_DELETE_UNSUPPORTED" : reason === "busy" ? "session write lock conflict" : "session deletion reservation failed"}: ${detailOf(failure)}`);
				}
			}
			const readyTargets = plan.targets.filter((id) => !refused.has(id));
			if (readyTargets.length === 0) return this.deleteBatchResponse(plan, results, 0);
			try {
				await unarchiveSessions(this.ctx.workspaceRegistry, readyTargets.map((id) => built.nativeIds[id] ?? id));
			} catch (error) {
				const detail = detailOf(error);
				for (const id of readyTargets) results.set(id, {
					id,
					status: "failed",
					reason: "missing-seam",
					detail
				});
				return this.deleteBatchResponse(plan, results, 0);
			}
			try {
				await removeFromWorkspaceRows(this.ctx.workspaceRegistry, readyTargets);
			} catch {}
			const deleted = /* @__PURE__ */ new Set();
			for (const id of readyTargets) {
				const storage = storageById.get(id);
				if (storage === void 0) {
					results.set(id, {
						id,
						status: "failed",
						reason: "error",
						detail: "missing target storage plan"
					});
					continue;
				}
				const native = built.nativeIds[id];
				const spellings = native !== void 0 && native !== id ? [id, native] : [id];
				let failureDetail;
				if (storage.rdbDbs.length > 0) try {
					let removedAny = false;
					for (const dbPath of storage.rdbDbs) for (const spelling of spellings) removedAny = deleteRdbSession(dbPath, spelling) || removedAny;
					let remaining = false;
					for (const dbPath of rdbPaths) for (const spelling of spellings) if (hasRdbSession(dbPath, spelling)) remaining = true;
					if (!removedAny || remaining) failureDetail = "session rdb row was not removed";
				} catch (error) {
					failureDetail = detailOf(error);
				}
				if (failureDetail === void 0 && storage.dir !== void 0) {
					const reservation = reservations.get(id);
					if (reservation === void 0) failureDetail = "missing deletion reservation for session directory";
					else try {
						await reservation.delete();
						if (existsSync(storage.dir)) failureDetail = "session directory still present after reservation.delete()";
					} catch (error) {
						failureDetail = detailOf(error);
					}
				}
				if (failureDetail === void 0) {
					deleted.add(id);
					results.set(id, {
						id,
						status: "ok"
					});
				} else results.set(id, {
					id,
					status: "failed",
					reason: "error",
					detail: failureDetail
				});
			}
			await this.finishDeletedBookkeeping(deleted, built);
			return this.deleteBatchResponse(plan, results, this.freedBytesOf(deleted, sizeById));
		} finally {
			await releaseHeld(reservations.values());
		}
	}
	async executeLegacyDelete(plan, deletableTargets, results, built, sizeById) {
		try {
			await unarchiveSessions(this.ctx.workspaceRegistry, deletableTargets.map((id) => built.nativeIds[id] ?? id));
		} catch (error) {
			const detail = detailOf(error);
			for (const id of deletableTargets) results.set(id, {
				id,
				status: "failed",
				reason: "missing-seam",
				detail
			});
			return this.deleteBatchResponse(plan, results, 0);
		}
		try {
			await removeFromWorkspaceRows(this.ctx.workspaceRegistry, deletableTargets);
		} catch {}
		const rdbPaths = rdbDbPaths(this.dshHome).filter((path) => isSessionRdb(path));
		const rowById = new Map(built.rows.map((row) => [row.id, row]));
		const deleted = /* @__PURE__ */ new Set();
		for (const id of deletableTargets) try {
			const native = built.nativeIds[id];
			for (const dbPath of rdbPaths) {
				deleteRdbSession(dbPath, id);
				if (native !== void 0 && native !== id) deleteRdbSession(dbPath, native);
			}
			const dir = built.dirIndex.byId.get(id);
			if (dir !== void 0) removeSessionDir(dir, join(this.dshHome, "sessions"));
			else if (rdbPaths.length === 0 && rowById.get(id)?.issues.includes("no-data") !== true) {
				results.set(id, {
					id,
					status: "failed",
					reason: "unreadable",
					detail: "no session storage found"
				});
				continue;
			}
			deleted.add(id);
			results.set(id, {
				id,
				status: "ok"
			});
		} catch (error) {
			results.set(id, {
				id,
				status: "failed",
				reason: "error",
				detail: detailOf(error)
			});
		}
		await this.finishDeletedBookkeeping(deleted, built);
		return this.deleteBatchResponse(plan, results, this.freedBytesOf(deleted, sizeById));
	}
	async scrubProjcache(ids, nativeIds = {}) {
		const indexPath = join(this.dshHome, "storages", "session_projcache.json");
		if (ids.size > 0) this.projcacheIndex.invalidate();
		try {
			if (existsSync(indexPath)) {
				const parsed = JSON.parse(this.readSync(indexPath));
				const sessions = parsed.tables?.sessions;
				if (sessions !== void 0) {
					for (const id of ids) {
						delete sessions[id];
						const native = nativeIds[id];
						if (native !== void 0 && native !== id) delete sessions[native];
					}
					await writeJsonAtomic(indexPath, parsed);
				}
			}
		} catch {}
		const perSessionDir = join(this.dshHome, "storages", "session_projcache", "sessions");
		try {
			for (const id of ids) for (const spelling of [id, nativeIds[id]]) {
				if (spelling === void 0) continue;
				const file = join(perSessionDir, `${spelling}.json`);
				if (existsSync(file)) unlinkSync(file);
			}
		} catch {}
	}
	readSync(path) {
		return readFileSync(path, "utf8");
	}
	async autoPreview() {
		const built = await buildInventory(this.sources(), AbortSignal.timeout(3e4));
		const now = Date.now();
		const protectedSet = new Set(this.protectedReason(void 0, built.rows).keys());
		const pinned = this.pinnedSessionIds();
		const archiveProtectedSet = new Set(protectedSet);
		if (pinned !== void 0) for (const id of pinned) archiveProtectedSet.add(id);
		const archiveCandidates = this.config.autoArchiveEnabled && pinned !== void 0 ? autoArchiveCandidates(built.rows, {
			days: this.config.autoArchiveDays,
			now,
			protectedIds: archiveProtectedSet
		}) : [];
		const seedRows = this.config.recordManualArchive ? projectObservedArchives(built.rows, new Set(observedArchiveIds(built.rows)), now) : built.rows;
		const deleteSeeds = this.config.autoDeleteEnabled ? autoDeleteSeedCandidates(seedRows, {
			retainDays: this.config.autoDeleteDays,
			now,
			runStartedAt: now,
			protectedIds: protectedSet
		}) : [];
		const plan = planDelete(built.rows, deleteSeeds.map((seed) => seed.id), this.protectedReason(void 0, built.rows));
		let deleteBytes = 0;
		for (const id of plan.targets) {
			const size = built.rows.find((row) => row.id === id)?.sizeBytes;
			if (typeof size === "number") deleteBytes += size;
		}
		return {
			archiveCandidates,
			deleteCandidates: plan.targets.map((id) => {
				const row = built.rows.find((entry) => entry.id === id);
				return {
					id,
					archivedAt: row?.archivedAt ?? 0,
					...row?.sizeBytes !== void 0 ? { sizeBytes: row.sizeBytes } : {}
				};
			}),
			deleteBytes
		};
	}
	async runAutoCycle(kind, currentSessionId) {
		return this.withLock(async () => {
			this.cycleRunning = true;
			const startedAt = Date.now();
			try {
				if (kind === "archive") {
					const built = await buildInventory(this.sources(), AbortSignal.timeout(3e4));
					const protectedSet = new Set(this.protectedReason(currentSessionId, built.rows).keys());
					const pinned = this.pinnedSessionIds();
					if (pinned === void 0) {
						const stats = {
							at: startedAt,
							total: 0,
							ok: 0,
							skipped: 0,
							failed: 1,
							entries: [{
								id: "cycle",
								status: "failed",
								reason: "error",
								detail: "workspace pin state unavailable"
							}]
						};
						this.autoState.lastArchiveRun = stats;
						await this.flushState();
						return stats;
					}
					for (const id of pinned) protectedSet.add(id);
					const candidates = autoArchiveCandidates(built.rows, {
						days: this.config.autoArchiveDays,
						now: startedAt,
						protectedIds: protectedSet
					});
					const response = await this.archiveInternal(candidates.map((entry) => entry.id), "auto", built.nativeIds);
					const stats = this.statsFrom(response.results, startedAt);
					this.autoState.lastArchiveRun = stats;
					await this.flushState();
					return stats;
				}
				const built = await buildInventory(this.sources(), AbortSignal.timeout(3e4));
				const protectedMap = this.protectedReason(currentSessionId, built.rows);
				const protectedSet = new Set(protectedMap.keys());
				const observed = await this.recordObservedArchives(built, startedAt);
				const seeds = autoDeleteSeedCandidates(observed.length === 0 ? built.rows : projectObservedArchives(built.rows, new Set(observed), startedAt), {
					retainDays: this.config.autoDeleteDays,
					now: startedAt,
					runStartedAt: startedAt,
					protectedIds: protectedSet
				});
				if (seeds.length === 0) {
					const stats = {
						at: startedAt,
						total: 0,
						ok: 0,
						skipped: 0,
						failed: 0,
						entries: []
					};
					this.autoState.lastDeleteRun = stats;
					await this.flushState();
					return stats;
				}
				const plan = planDelete(built.rows, seeds.map((seed) => seed.id), protectedMap);
				const response = await this.executeDelete(plan, built);
				const stats = this.statsFrom(response.results, startedAt);
				this.autoState.lastDeleteRun = stats;
				await this.flushState();
				return stats;
			} finally {
				this.cycleRunning = false;
			}
		});
	}
	cycleObservedArchives() {
		return this.withLock(async () => {
			const now = Date.now();
			const built = await buildInventory(this.sources(), AbortSignal.timeout(3e4));
			return (await this.recordObservedArchives(built, now)).length;
		});
	}
	async archiveInternal(ids, source, nativeIds) {
		const results = [];
		const now = Date.now();
		for (const id of ids) {
			if (source === "auto") {
				const pinBlock = this.automaticPinBlock(id);
				if (pinBlock !== void 0) {
					results.push(pinBlock);
					continue;
				}
			}
			this.busy.add(id);
			try {
				await archiveSession(this.ctx, nativeIds[id] ?? id);
				this.ledger.entries[id] = {
					archivedAt: now,
					source
				};
				results.push({
					id,
					status: "ok"
				});
			} catch (error) {
				results.push({
					id,
					status: "failed",
					reason: "error",
					detail: error instanceof Error ? error.message.slice(0, 200) : String(error)
				});
			} finally {
				this.busy.delete(id);
			}
		}
		await this.flushLedger();
		return {
			results,
			freedBytes: 0
		};
	}
	armScheduler(catchUp) {
		if (this.schedulerTimer !== void 0) clearTimeout(this.schedulerTimer);
		if (this.disposed) return;
		const intervalMs = Math.max(15, this.config.checkIntervalMin) * 6e4;
		const due = this.autoState.nextCheckAt;
		const delay = catchUp && due !== void 0 && due <= Date.now() ? 2e3 : Math.max(2e3, due === void 0 ? intervalMs : due - Date.now());
		this.autoState.nextCheckAt = Date.now() + delay;
		this.flushState();
		this.schedulerTimer = setTimeout(() => {
			this.tick();
		}, delay);
	}
	async handleExternalSessionsDeleted(sessionIds) {
		if (this.disposed || !this.loaded || sessionIds.length === 0) return 0;
		let removed = 0;
		for (const rawId of sessionIds) {
			if (typeof rawId !== "string" || rawId === "") continue;
			const canonical = canonicalSessionId(rawId);
			for (const key of canonical === rawId ? [rawId] : [rawId, canonical]) if (Object.hasOwn(this.ledger.entries, key)) {
				delete this.ledger.entries[key];
				removed += 1;
			}
		}
		this.dirIndex.invalidate();
		this.projcacheIndex.invalidate();
		if (removed > 0) await this.flushLedger();
		return removed;
	}
	async tick() {
		if (this.disposed || readFiberSignal(this.ctx)?.aborted === true) return;
		await tryRunAsFiberTask(this.ctx, async () => {
			if (this.disposed) return;
			if (this.config.autoArchiveEnabled || this.config.autoDeleteEnabled || this.config.recordManualArchive) {
				const currentSessionId = void 0;
				try {
					if (this.config.autoArchiveEnabled) await this.runAutoCycle("archive", currentSessionId);
				} catch (error) {
					if (!(error instanceof BusyError)) {
						this.autoState.lastArchiveRun = {
							at: Date.now(),
							total: 0,
							ok: 0,
							skipped: 0,
							failed: 1,
							entries: [{
								id: "cycle",
								status: "failed",
								reason: "error",
								detail: error instanceof Error ? error.message.slice(0, 200) : String(error)
							}]
						};
						await this.flushState();
					}
				}
				if (this.config.recordManualArchive && !this.config.autoDeleteEnabled) try {
					await this.cycleObservedArchives();
				} catch (error) {
					if (!(error instanceof BusyError)) {
						this.autoState.lastDeleteRun = {
							at: Date.now(),
							total: 0,
							ok: 0,
							skipped: 0,
							failed: 1,
							entries: [{
								id: "cycle",
								status: "failed",
								reason: "error",
								detail: `observed-archive backfill: ${error instanceof Error ? error.message.slice(0, 200) : String(error)}`
							}]
						};
						await this.flushState();
					}
				}
				try {
					if (this.config.autoDeleteEnabled) await this.runAutoCycle("delete", currentSessionId);
				} catch (error) {
					if (!(error instanceof BusyError)) {
						this.autoState.lastDeleteRun = {
							at: Date.now(),
							total: 0,
							ok: 0,
							skipped: 0,
							failed: 1,
							entries: [{
								id: "cycle",
								status: "failed",
								reason: "error",
								detail: error instanceof Error ? error.message.slice(0, 200) : String(error)
							}]
						};
						await this.flushState();
					}
				}
			}
			this.autoState.nextCheckAt = Date.now() + Math.max(15, this.config.checkIntervalMin) * 6e4;
			await this.flushState();
			this.armScheduler(false);
		});
	}
	async preview(id) {
		const controller = this.serviceFace("sessionController");
		const signal = combineAbortSignals(AbortSignal.timeout(3e4), readFiberSignal(this.ctx)) ?? AbortSignal.timeout(3e4);
		const built = await buildInventory(this.sources(), signal);
		const row = built.rows.find((entry) => entry.id === id);
		if (row === void 0) throw new Error("session not found");
		let meta = {
			createdAt: row.createdAt,
			cwd: row.cwd
		};
		let excerpt = [];
		let messageCount = 0;
		if (controller !== void 0 && typeof controller.inspect === "function") try {
			const inspect = await controller.inspect(built.nativeIds[id] ?? id, AbortSignal.timeout(15e3));
			if (meta.createdAt === void 0 && inspect.meta?.createdAt !== void 0) meta = {
				...meta,
				createdAt: inspect.meta.createdAt
			};
			if (meta.cwd === void 0 && inspect.meta?.cwd !== void 0) meta = {
				...meta,
				cwd: inspect.meta.cwd
			};
			const messages = extractMessages(inspect.events ?? []);
			messageCount = messages.total;
			excerpt = messages.excerpt;
		} catch {}
		return {
			id,
			...row.title !== void 0 ? { title: row.title } : {},
			...meta.createdAt !== void 0 ? { createdAt: meta.createdAt } : {},
			...meta.cwd !== void 0 ? { cwd: meta.cwd } : {},
			...row.sizeBytes !== void 0 ? { sizeBytes: row.sizeBytes } : {},
			messageCount,
			excerpt
		};
	}
};
function extractMessages(events) {
	const excerpt = [];
	let total = 0;
	for (const event of events) {
		if (typeof event !== "object" || event === null) continue;
		const record = event;
		if (typeof record.type !== "string") continue;
		if (record.type !== "user/message" && record.type !== "assistant/message") continue;
		const text = messageText(record.data);
		if (text === void 0) continue;
		total += 1;
		if (excerpt.length < PREVIEW_MESSAGE_CAP) excerpt.push({
			role: record.type === "user/message" ? "user" : "assistant",
			text: text.length > PREVIEW_TEXT_CAP ? `${text.slice(0, PREVIEW_TEXT_CAP)}…` : text
		});
	}
	return {
		total,
		excerpt
	};
}
function messageText(data) {
	if (typeof data === "string") return data;
	if (typeof data !== "object" || data === null) return void 0;
	const record = data;
	if (typeof record.text === "string") return record.text;
	const content = record.content ?? record.message;
	if (typeof content === "string") return content;
	if (Array.isArray(content)) {
		const parts = [];
		for (const block of content) if (typeof block === "string") parts.push(block);
		else if (typeof block === "object" && block !== null && typeof block.text === "string") parts.push(block.text);
		const joined = parts.join("\n").trim();
		return joined === "" ? void 0 : joined;
	}
}
//#endregion
//#region src/host/http.ts
const JSON_HEADERS = {
	"content-type": "application/json; charset=utf-8",
	"referrer-policy": "no-referrer"
};
/** Parses at most maxBytes as JSON; throws on overflow or invalid JSON. */
async function readBoundedJson(req, maxBytes) {
	const chunks = [];
	let size = 0;
	for await (const chunk of req) {
		const buffer = chunk;
		size += buffer.length;
		if (size > maxBytes) throw new Error("body too large");
		chunks.push(buffer);
	}
	return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
/** Writes JSON with the shared headers; caller headers may append or override them. */
function writeJson(res, status, body, headers = {}) {
	const payload = JSON.stringify(body);
	res.writeHead(status, {
		...JSON_HEADERS,
		...headers
	});
	res.end(payload);
}
//#endregion
//#region src/host/loopback.ts
function isIPv4Loopback(v4) {
	const parts = v4.split(".");
	return parts.length === 4 && parts[0] === "127" && parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255);
}
function isLoopbackAddress(address) {
	if (address === void 0) return false;
	const normalized = address.toLowerCase();
	if (normalized === "::1") return true;
	if (normalized.startsWith("::ffff:")) return isIPv4Loopback(normalized.slice(7));
	return isIPv4Loopback(normalized);
}
function isLoopbackHostname(hostname) {
	if (hostname === "localhost" || hostname === "[::1]") return true;
	return isIPv4Loopback(hostname);
}
function isProxiedRequest(request) {
	return request.headers["cf-connecting-ip"] !== void 0 || request.headers["x-forwarded-for"] !== void 0 || request.headers["forwarded"] !== void 0 || request.headers["x-real-ip"] !== void 0 || request.headers["true-client-ip"] !== void 0;
}
function parseHostHeader(host) {
	if (typeof host !== "string" || host.length === 0) return void 0;
	if (/[\s@/\\?#]/.test(host)) return void 0;
	try {
		return new URL("http://" + host);
	} catch {
		return;
	}
}
/**
* Refuses forwarded requests because a proxy makes the socket and Host describe the proxy, not the client.
*/
function isLoopbackRequest(request) {
	if (!isLoopbackAddress(request.socket.remoteAddress)) return false;
	if (isProxiedRequest(request)) return false;
	const hostUrl = parseHostHeader(request.headers.host);
	if (hostUrl === void 0) return false;
	if (!isLoopbackHostname(hostUrl.hostname)) return false;
	if (request.headers["sec-fetch-site"] === "cross-site") return false;
	const origin = request.headers.origin;
	if (origin === void 0) return true;
	try {
		return new URL(origin).host === hostUrl.host;
	} catch {
		return false;
	}
}
//#endregion
//#region src/host/connection-trust.ts
function resolveConnection(ctx) {
	try {
		const lookup = ctx.get;
		const candidate = typeof lookup === "function" ? lookup.call(ctx, "connection", false) ?? lookup.call(ctx, "connection") : ctx.connection;
		if (candidate === void 0 || candidate === null || typeof candidate !== "object") return void 0;
		const service = candidate;
		return typeof service.admit === "function" ? service : void 0;
	} catch {
		return;
	}
}
function connectionAdmits(connection, request) {
	if (connection === void 0 || typeof connection.admit !== "function") return false;
	try {
		const admission = connection.admit(request);
		return admission.rejection === void 0 && "peer" in admission && admission.peer !== void 0;
	} catch {
		return false;
	}
}
/**
* Captures connection in a scope that injects connection:authentication, because admit(request) resolves it through the calling fiber.
* Falls back to an optional bare lookup when that service is absent.
*/
function captureConnection(ctx, effectName) {
	let captured;
	const inject = ctx.inject;
	if (typeof inject === "function") inject.call(ctx, ["connection", "connection:authentication"], (scoped) => {
		scoped.effect(() => {
			captured = resolveConnection(scoped);
			return () => {
				captured = void 0;
			};
		}, effectName);
	});
	return () => captured ?? resolveConnection(ctx);
}
//#endregion
//#region src/host/routes.ts
const ARCHIVE_API_PREFIX = "/api/dsh-session-archive";
const BODY_MAX_BYTES = 4e6;
function loopbackFenced(req, res) {
	if (!isLoopbackRequest(req)) {
		writeJson(res, 403, {
			ok: false,
			error: "forbidden: loopback-only"
		});
		return false;
	}
	return true;
}
async function readBody(req) {
	try {
		return await readBoundedJson(req, BODY_MAX_BYTES);
	} catch {
		return {};
	}
}
function idList(value) {
	if (!Array.isArray(value)) return [];
	const out = [];
	for (const entry of value) {
		if (typeof entry !== "string" || entry.length === 0 || entry.length > 200) continue;
		if (entry.includes("/") || entry.includes("\\") || entry.includes("..")) continue;
		out.push(canonicalSessionId(entry));
	}
	return out;
}
function batchBody(body) {
	const record = typeof body === "object" && body !== null ? body : {};
	return {
		ids: idList(record.ids),
		...typeof record.currentSessionId === "string" ? { currentSessionId: record.currentSessionId } : {},
		...typeof record.expectedTotal === "number" && Number.isFinite(record.expectedTotal) ? { expectedTotal: Math.round(record.expectedTotal) } : {}
	};
}
function errorDetail(error) {
	return error instanceof Error ? error.message.slice(0, 300) : String(error);
}
function makeInventoryRoute(service, fenced = loopbackFenced) {
	return {
		kind: "exact",
		path: `${ARCHIVE_API_PREFIX}/inventory`,
		handler: async (req, res) => {
			if (!fenced(req, res)) return;
			try {
				writeJson(res, 200, await service.inventory(), { "cache-control": "no-store" });
			} catch (error) {
				writeJson(res, 500, {
					ok: false,
					error: errorDetail(error)
				});
			}
		}
	};
}
function makePreviewRoute(service, fenced = loopbackFenced) {
	return {
		kind: "exact",
		path: `${ARCHIVE_API_PREFIX}/preview`,
		handler: async (req, res) => {
			if (!fenced(req, res)) return;
			const id = new URL(req.url ?? "/", "http://localhost").searchParams.get("id") ?? "";
			if (!id.startsWith("session-")) {
				writeJson(res, 400, {
					ok: false,
					error: "invalid session id"
				});
				return;
			}
			try {
				writeJson(res, 200, await service.preview(id), { "cache-control": "no-store" });
			} catch (error) {
				writeJson(res, 404, {
					ok: false,
					error: errorDetail(error)
				});
			}
		}
	};
}
function batchRoute(service, path, run, fenced = loopbackFenced) {
	return {
		kind: "exact",
		path,
		handler: async (req, res) => {
			if (!fenced(req, res)) return;
			if (req.method !== "POST") {
				writeJson(res, 405, {
					ok: false,
					error: "method not allowed"
				});
				return;
			}
			let body;
			try {
				body = batchBody(await readBody(req));
			} catch (error) {
				writeJson(res, 400, {
					ok: false,
					error: errorDetail(error)
				});
				return;
			}
			if (body.ids.length === 0) {
				writeJson(res, 400, {
					ok: false,
					error: "no session ids"
				});
				return;
			}
			if (body.ids.length > 2e4) {
				writeJson(res, 413, {
					ok: false,
					error: "too many session ids"
				});
				return;
			}
			try {
				writeJson(res, 200, await run(body), { "cache-control": "no-store" });
			} catch (error) {
				if (error instanceof BusyError) {
					writeJson(res, 409, {
						ok: false,
						error: "busy: another archive operation is running"
					});
					return;
				}
				if (error instanceof PlanMismatchError) {
					writeJson(res, 409, {
						error: "plan-mismatch",
						plan: error.plan
					});
					return;
				}
				writeJson(res, 500, {
					ok: false,
					error: errorDetail(error)
				});
			}
		}
	};
}
function makeArchiveRoute(service, fenced = loopbackFenced) {
	return batchRoute(service, `${ARCHIVE_API_PREFIX}/archive`, (body) => service.archive(body.ids, "manual", body.currentSessionId), fenced);
}
function makeUnarchiveRoute(service, fenced = loopbackFenced) {
	return batchRoute(service, `${ARCHIVE_API_PREFIX}/unarchive`, (body) => service.unarchive(body.ids), fenced);
}
function makeDeleteRoute(service, fenced = loopbackFenced) {
	return batchRoute(service, `${ARCHIVE_API_PREFIX}/delete`, (body) => service.deleteSessions(body.ids, {
		currentSessionId: body.currentSessionId,
		...body.expectedTotal !== void 0 ? { expectedTotal: body.expectedTotal } : {}
	}), fenced);
}
function makeAutoPreviewRoute(service, fenced = loopbackFenced) {
	return {
		kind: "exact",
		path: `${ARCHIVE_API_PREFIX}/auto/preview`,
		handler: async (req, res) => {
			if (!fenced(req, res)) return;
			try {
				writeJson(res, 200, await service.autoPreview(), { "cache-control": "no-store" });
			} catch (error) {
				writeJson(res, 500, {
					ok: false,
					error: errorDetail(error)
				});
			}
		}
	};
}
function makeAutoRunRoute(service, fenced = loopbackFenced) {
	return {
		kind: "exact",
		path: `${ARCHIVE_API_PREFIX}/auto/run`,
		handler: async (req, res) => {
			if (!fenced(req, res)) return;
			if (req.method !== "POST") {
				writeJson(res, 405, {
					ok: false,
					error: "method not allowed"
				});
				return;
			}
			let kind;
			let currentSessionId;
			try {
				const body = await readBody(req);
				if (body.kind !== "archive" && body.kind !== "delete") throw new Error("kind must be archive or delete");
				kind = body.kind;
				if (typeof body.currentSessionId === "string") currentSessionId = body.currentSessionId;
			} catch (error) {
				writeJson(res, 400, {
					ok: false,
					error: errorDetail(error)
				});
				return;
			}
			try {
				writeJson(res, 200, {
					ok: true,
					stats: await service.runAutoCycle(kind, currentSessionId)
				}, { "cache-control": "no-store" });
			} catch (error) {
				if (error instanceof BusyError) {
					writeJson(res, 409, {
						ok: false,
						error: "busy: another archive operation is running"
					});
					return;
				}
				writeJson(res, 500, {
					ok: false,
					error: errorDetail(error)
				});
			}
		}
	};
}
function makeArchiveRoutes(service, connection) {
	const fenced = (req, res) => connectionAdmits(connection?.(), req) || loopbackFenced(req, res);
	return [
		makeInventoryRoute(service, fenced),
		makePreviewRoute(service, fenced),
		makeArchiveRoute(service, fenced),
		makeUnarchiveRoute(service, fenced),
		makeDeleteRoute(service, fenced),
		makeAutoPreviewRoute(service, fenced),
		makeAutoRunRoute(service, fenced)
	].map((route) => ({
		...route,
		auth: "anonymous"
	}));
}
//#endregion
//#region src/index.ts
const name = "dsh-session-archive";
const inject = ["webServer", "workspaceRegistry"];
const Config = z.object({
	enabled: z.boolean().default(true).volatile(),
	autoArchiveEnabled: z.boolean().default(false).volatile(),
	autoArchiveDays: z.number().min(1).max(3650).default(7).volatile(),
	autoDeleteEnabled: z.boolean().default(false).volatile(),
	autoDeleteDays: z.number().min(1).max(3650).default(7).volatile(),
	recordManualArchive: z.boolean().default(false).volatile(),
	checkIntervalMin: z.number().min(15).max(1440).default(60).volatile()
});
const apply = mountOnce("@fish-under-sea/dsh-session-archive-fish", (ctx, config) => {
	const connection = captureConnection(ctx, "dsh-session-archive: connection trust");
	let service;
	let disposeRoutes;
	const rearm = () => {
		const value = readArchiveConfig(config);
		if (!resolveAutoConfig(value).enabled) {
			service?.stop();
			service = void 0;
			disposeRoutes?.();
			disposeRoutes = void 0;
			return;
		}
		if (service === void 0) {
			const next = new ArchiveService(ctx);
			service = next;
			next.start();
			const disposers = makeArchiveRoutes(next, connection).map((route) => ctx.webServer.register(route));
			disposeRoutes = () => {
				for (const dispose of disposers) try {
					dispose();
				} catch {}
			};
		}
		service?.applyConfig(value);
	};
	ctx.on("loader/volatile-update", () => {
		rearm();
	});
	ctx.effect(() => {
		rearm();
		const offDeleted = typeof ctx.on === "function" ? ctx.on("workspace/session-deleted", (payload) => {
			const current = service;
			if (current === void 0 || payload === null || typeof payload !== "object") return;
			const sessionIds = payload.sessionIds;
			if (!Array.isArray(sessionIds)) return;
			tryRunAsFiberTask(ctx, () => current.handleExternalSessionsDeleted(sessionIds));
		}) : void 0;
		return () => {
			if (typeof offDeleted === "function") offDeleted();
			disposeRoutes?.();
			service?.stop();
			service = void 0;
		};
	}, "dsh-session-archive: runtime");
});
//#endregion
export { Config, apply, inject, name };
