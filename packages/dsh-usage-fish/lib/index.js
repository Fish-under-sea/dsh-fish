import { createRequire } from "node:module";
import z from "@deepseek-ai/schemastery";
import { mkdir, open, readFile, rename, unlink } from "node:fs/promises";
import { basename, delimiter, dirname, isAbsolute, join } from "node:path";
import "@deepseek-ai/cordis";
import { homedir } from "node:os";
import { isAbsolute as isAbsolute$1, join as join$1 } from "node:path/posix";
import { spawn } from "node:child_process";
import { accessSync, constants, copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, renameSync, statSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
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
//#region ../../node_modules/.pnpm/@deepseek-ai+dsh-brand@0.4.0-rc.1_@deepseek-ai+cordis@4.3.0/node_modules/@deepseek-ai/dsh-brand/lib/index.js
/**
* Duplicate-install-safe nominal primitive helpers.
*
* A brand makes structurally identical strings or numbers non-interchangeable
* at the type level: a `SessionId` cannot be passed where a `ToolCallId` is
* expected, and an event sequence cannot be passed as a log offset. Comparison,
* logging, and serialization retain the underlying primitive behavior.
*
* This package owns no concrete domain value and keeps no runtime identity or mutable
* state, so independently installed copies produce interchangeable values.
*
* @module @deepseek-ai/dsh-brand
*/
/**
* Apply a compile-time string brand without changing the value.
* @param value - string admitted by the domain that owns the target brand.
* @returns the same string with the requested compile-time brand.
*/
function brandString(value) {
	return value;
}
//#endregion
//#region ../../node_modules/.pnpm/@deepseek-ai+dsh-credential_90be4aa04a153648d4699de540712c88/node_modules/@deepseek-ai/dsh-credentials/lib/index.js
/**
* Service Definition for the credential-reference capability seam (`ctx.credentials`). Settings and composition files carry
* *references* to secrets — environment-variable names — while providers own
* the actual values and their storage. Consumers resolve a reference once per
* operation, so a changed credential reaches the next operation without any
* plugin restart, and configuration surfaces describe a reference without
* ever seeing its full value.
* @module @deepseek-ai/dsh-credentials
*/
const REF_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;
/** Both halves of a {@link CredentialKey}; the `/` between them is what keeps it out of {@link REF_PATTERN}. */
const KEY_SEGMENT_PATTERN = /^[a-z][a-z0-9-]*$/;
/**
* Brand a raw string as a {@link CredentialRef}.
* @param value - candidate reference; a POSIX shell identifier such as `DEEPSEEK_API_KEY`.
* @returns the branded reference.
*/
function credentialRef(value) {
	if (!isCredentialRefName(value)) throw new TypeError(`credential ref "${value}" must match ${String(REF_PATTERN)}`);
	return brandString(value);
}
/**
* Whether a raw string could name a reference at all. Consumers that receive
* environment-variable names from somewhere else — a provider library's own
* ambient discovery, a hook payload — ask this before resolving, because a name
* outside the grammar has no reference to miss and should read as "not set"
* rather than as a thrown error.
* @param value - candidate reference.
* @returns true when {@link credentialRef} would accept it.
*/
function isCredentialRefName(value) {
	return REF_PATTERN.test(value);
}
/**
* Brand a scope and an id as a {@link CredentialKey}.
* @param scope - the owning plugin's registered name, such as `llm-pi-ai`.
* @param id - that plugin's own addressing unit, such as a provider route key.
* @returns the branded key.
* @throws TypeError when either segment is not a lowercase hyphenated identifier.
*/
function credentialKey(scope, id) {
	for (const segment of [scope, id]) if (!KEY_SEGMENT_PATTERN.test(segment)) throw new TypeError(`credential key segment "${segment}" must match ${String(KEY_SEGMENT_PATTERN)}`);
	return brandString(`${scope}/${id}`);
}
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
//#region src/host/http.ts
const JSON_HEADERS = {
	"content-type": "application/json; charset=utf-8",
	"referrer-policy": "no-referrer"
};
/**
* Forces identity encoding because the Host's undici wrapper drops content-encoding and automatic decompression.
* Caller headers survive, but any accept-encoding value is unusable without a decoder.
*/
function withIdentityEncoding(init = {}) {
	const headers = new Headers(init.headers);
	headers.set("accept-encoding", "identity");
	return {
		...init,
		headers
	};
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
//#region src/core/adapters.ts
function toNum(value) {
	if (typeof value === "number") return Number.isFinite(value) ? value : void 0;
	if (typeof value === "string" && value.trim() !== "") {
		const parsed = Number(value);
		return Number.isFinite(parsed) ? parsed : void 0;
	}
}
function str(value) {
	return typeof value === "string" && value.trim() !== "" ? value.trim() : void 0;
}
function clampPercent(value) {
	return Math.max(0, Math.min(100, value));
}
function money(value) {
	return value.toFixed(2);
}
function toIso(value) {
	if (typeof value === "number" && Number.isFinite(value) && value > 0) {
		const ms = value < 0xe8d4a51000 ? value * 1e3 : value;
		const date = new Date(ms);
		return Number.isNaN(date.getTime()) ? void 0 : date.toISOString();
	}
	const text = str(value);
	if (text === void 0) return void 0;
	if (/^\d+$/.test(text)) return toIso(Number(text));
	const date = new Date(text);
	return Number.isNaN(date.getTime()) ? void 0 : date.toISOString();
}
function quotaUsedPercent(used, remaining, limit) {
	const limitNum = toNum(limit);
	if (limitNum === void 0 || limitNum <= 0) return void 0;
	const usedNum = toNum(used);
	if (usedNum !== void 0) return clampPercent(usedNum / limitNum * 100);
	const remainingNum = toNum(remaining);
	if (remainingNum !== void 0) return clampPercent((limitNum - remainingNum) / limitNum * 100);
}
function bearer(apiKey) {
	return { authorization: `Bearer ${apiKey}` };
}
const DEEPSEEK = {
	ids: ["deepseek", "deepseek-official"],
	familyOnlyIds: ["deepseek-account"],
	displayName: "DeepSeek",
	balance: {
		origin: "https://api.deepseek.com",
		build: ({ apiKey }) => ({
			url: "https://api.deepseek.com/user/balance",
			headers: bearer(apiKey)
		}),
		parse: (status, body) => {
			if (status !== 200 || typeof body !== "object" || body === null) return void 0;
			const infos = body.balance_infos;
			if (!Array.isArray(infos) || infos.length === 0) return void 0;
			const first = infos[0];
			if (typeof first !== "object" || first === null) return void 0;
			const currency = str(first.currency);
			const total = str(first.total_balance);
			if (currency === void 0 || total === void 0) return void 0;
			return {
				currency,
				totalBalance: total
			};
		}
	}
};
function moonshotBalance(host, currency, ids) {
	return {
		ids,
		displayName: "Moonshot AI",
		balance: {
			build: ({ apiKey }) => ({
				url: `https://${host}/v1/users/me/balance`,
				headers: bearer(apiKey)
			}),
			parse: (status, body) => {
				if (status !== 200 || typeof body !== "object" || body === null) return void 0;
				const data = body.data;
				if (typeof data !== "object" || data === null) return void 0;
				const available = toNum(data.available_balance);
				if (available === void 0) return void 0;
				return {
					currency,
					totalBalance: money(available)
				};
			}
		}
	};
}
const KIMI_CODING = {
	ids: ["kimi-coding"],
	displayName: "Kimi For Coding",
	plan: {
		build: ({ apiKey }) => ({
			url: "https://api.kimi.com/coding/v1/usages",
			headers: bearer(apiKey)
		}),
		parse: (status, body) => {
			if (status !== 200 || typeof body !== "object" || body === null) return void 0;
			const root = body;
			const windows = [];
			const limits = root.limits;
			if (Array.isArray(limits)) for (const entry of limits) {
				if (typeof entry !== "object" || entry === null) continue;
				const detail = entry.detail;
				const window = entry.window;
				if (typeof detail !== "object" || detail === null) continue;
				const row = detail;
				const duration = typeof window === "object" && window !== null ? toNum(window.duration) : void 0;
				const unit = typeof window === "object" && window !== null ? str(window.timeUnit) : void 0;
				const key = duration === 300 && unit === "TIME_UNIT_MINUTE" ? "5h" : duration !== void 0 ? `w-${duration}` : "window";
				const percent = quotaUsedPercent(row.used, row.remaining, row.limit);
				windows.push({
					key,
					name: str(row.name),
					percent,
					resetsAt: toIso(row.resetTime)
				});
			}
			const usage = root.usage;
			if (typeof usage === "object" && usage !== null) {
				const weekly = usage;
				windows.push({
					key: "week",
					name: "Weekly",
					percent: quotaUsedPercent(weekly.used, weekly.remaining, weekly.limit),
					resetsAt: toIso(weekly.resetTime)
				});
			}
			if (windows.length === 0) return void 0;
			const user = root.user;
			const membership = typeof user === "object" && user !== null ? user.membership : void 0;
			return {
				planName: typeof membership === "object" && membership !== null ? str(membership.level) : void 0,
				windows
			};
		}
	}
};
const GLM_UNIT_KEYS = {
	3: "5h",
	5: "month",
	6: "week"
};
function glmCreditPercent(row) {
	const used = toNum(row.currentValue);
	const limit = toNum(row.usage);
	if (used !== void 0 && limit !== void 0 && limit > 0) return clampPercent(used / limit * 100);
	const percentage = toNum(row.percentage);
	return percentage === void 0 ? void 0 : clampPercent(percentage);
}
function glmPlan(host, ids) {
	return {
		ids,
		displayName: "GLM Coding Plan",
		plan: {
			build: ({ apiKey }) => ({
				url: `https://${host}/api/monitor/usage/quota/limit`,
				headers: {
					authorization: apiKey,
					"accept-language": "en-US,en"
				}
			}),
			parse: (status, body) => {
				if (status !== 200 || typeof body !== "object" || body === null) return void 0;
				const root = body;
				if (root.success !== true) return void 0;
				const data = root.data;
				if (typeof data !== "object" || data === null) return void 0;
				const limits = data.limits;
				if (!Array.isArray(limits)) return void 0;
				const windows = [];
				for (const entry of limits) {
					if (typeof entry !== "object" || entry === null) continue;
					const row = entry;
					const kind = str(row.type);
					if (kind === "TIME_LIMIT") continue;
					const key = GLM_UNIT_KEYS[toNum(row.unit) ?? NaN];
					if (key === void 0) continue;
					if (kind !== "TOKENS_LIMIT" && kind !== "CREDIT_LIMIT") continue;
					windows.push({
						key,
						percent: kind === "CREDIT_LIMIT" ? glmCreditPercent(row) : (() => {
							const percentage = toNum(row.percentage);
							return percentage === void 0 ? void 0 : clampPercent(percentage);
						})(),
						resetsAt: toIso(row.nextResetTime)
					});
				}
				if (windows.length === 0) return void 0;
				return {
					planName: str(data.level),
					windows
				};
			}
		}
	};
}
const OPENCODE_GO = {
	ids: ["opencode-go"],
	displayName: "OpenCode Go",
	plan: {
		build: ({ apiKey }) => ({
			url: "https://opencode.ai/zen/go/v1/usage",
			headers: bearer(apiKey)
		}),
		parse: (status, body) => {
			if (status !== 200 || typeof body !== "object" || body === null) return void 0;
			const usage = body.usage;
			if (typeof usage !== "object" || usage === null) return void 0;
			const windows = [];
			for (const [field, key] of [
				["rolling", "5h"],
				["weekly", "week"],
				["monthly", "month"]
			]) {
				const entry = usage[field];
				if (typeof entry !== "object" || entry === null) continue;
				const row = entry;
				const percent = toNum(row.percent);
				windows.push({
					key,
					percent: percent === void 0 ? void 0 : Math.max(0, Math.min(100, percent)),
					resetsAt: percent === 0 ? void 0 : toIso(row.resetsAt)
				});
			}
			if (windows.length === 0) return void 0;
			return { windows };
		}
	}
};
function minimaxPlan(host, ids) {
	return {
		ids,
		displayName: "MiniMax Coding Plan",
		plan: {
			build: ({ apiKey }) => ({
				url: `https://${host}/v1/api/openplatform/coding_plan/remains`,
				headers: bearer(apiKey)
			}),
			parse: (status, body) => {
				if (status !== 200 || typeof body !== "object" || body === null) return void 0;
				const remains = body.model_remains;
				if (!Array.isArray(remains)) return void 0;
				const general = remains.find((entry) => typeof entry === "object" && entry !== null && entry.model_name === "general");
				if (typeof general !== "object" || general === null) return void 0;
				const row = general;
				const windows = [];
				const intervalRemaining = toNum(row.current_interval_remaining_percent);
				if (intervalRemaining !== void 0) windows.push({
					key: "5h",
					percent: Math.max(0, Math.min(100, 100 - intervalRemaining)),
					resetsAt: toIso(row.end_time)
				});
				if (row.current_weekly_status === 1) {
					const weeklyRemaining = toNum(row.current_weekly_remaining_percent);
					if (weeklyRemaining !== void 0) windows.push({
						key: "week",
						percent: Math.max(0, Math.min(100, 100 - weeklyRemaining)),
						resetsAt: toIso(row.weekly_end_time)
					});
				}
				if (windows.length === 0) return void 0;
				return { windows };
			}
		}
	};
}
const OPENROUTER = {
	ids: ["openrouter"],
	displayName: "OpenRouter",
	balance: {
		build: ({ apiKey }) => ({
			url: "https://openrouter.ai/api/v1/credits",
			headers: bearer(apiKey)
		}),
		parse: (status, body) => {
			if (status !== 200 || typeof body !== "object" || body === null) return void 0;
			const data = body.data;
			if (typeof data !== "object" || data === null) return void 0;
			const credits = toNum(data.total_credits);
			const used = toNum(data.total_usage) ?? 0;
			if (credits === void 0) return void 0;
			return {
				currency: "USD",
				totalBalance: money(credits - used)
			};
		}
	}
};
function siliconFlow(host, ids, currency) {
	return {
		ids,
		displayName: "SiliconFlow",
		balance: {
			build: ({ apiKey }) => ({
				url: `https://${host}/v1/user/info`,
				headers: bearer(apiKey)
			}),
			parse: (status, body) => {
				if (status !== 200 || typeof body !== "object" || body === null) return void 0;
				const data = body.data;
				if (typeof data !== "object" || data === null) return void 0;
				const total = str(data.totalBalance);
				if (total === void 0) return void 0;
				return {
					currency,
					totalBalance: total
				};
			}
		}
	};
}
const ZENMUX = {
	ids: ["zenmux"],
	displayName: "ZenMux",
	balance: {
		build: ({ apiKey }) => ({
			url: "https://zenmux.ai/api/v1/management/payg/balance",
			headers: bearer(apiKey)
		}),
		parse: (status, body) => {
			if (status !== 200 || typeof body !== "object" || body === null) return void 0;
			const data = body.data;
			if (typeof data !== "object" || data === null) return void 0;
			const credits = toNum(data.total_credits);
			if (credits === void 0) return void 0;
			return {
				currency: "USD",
				totalBalance: money(credits)
			};
		}
	}
};
const OPENAI_CODEX = {
	ids: ["openai-codex"],
	displayName: "Codex (ChatGPT)",
	plan: {
		build: ({ apiKey, accountId }) => ({
			url: "https://chatgpt.com/backend-api/wham/usage",
			headers: {
				authorization: `Bearer ${apiKey}`,
				"user-agent": "codex-cli",
				accept: "application/json",
				...accountId !== void 0 ? { "chatgpt-account-id": accountId } : {}
			}
		}),
		parse: (status, body) => {
			if (status !== 200 || typeof body !== "object" || body === null) return void 0;
			const rateLimit = body.rate_limit;
			if (typeof rateLimit !== "object" || rateLimit === null) return void 0;
			const windows = [];
			const rows = rateLimit.primary_window !== void 0 || rateLimit.secondary_window !== void 0 ? [rateLimit.primary_window, rateLimit.secondary_window] : [];
			for (const entry of rows) {
				if (typeof entry !== "object" || entry === null) continue;
				const row = entry;
				const percent = toNum(row.used_percent);
				if (percent === void 0) continue;
				const seconds = toNum(row.limit_window_seconds);
				windows.push({
					key: codexWindowKey(seconds),
					percent: Math.max(0, Math.min(100, percent)),
					resetsAt: toIso(row.reset_at)
				});
			}
			if (windows.length === 0) return void 0;
			return { windows };
		}
	}
};
function codexWindowKey(seconds) {
	if (seconds === void 0) return "window";
	if (seconds === 18e3) return "5h";
	if (seconds === 604800) return "week";
	if (seconds === 2592e3) return "month";
	const hours = seconds / 3600;
	return hours >= 24 ? `${Math.round(hours / 24)}_day` : `${Math.round(hours)}_hour`;
}
const MOONSHOT_CN = moonshotBalance("api.moonshot.cn", "CNY", ["moonshotai-cn"]);
const MOONSHOT_INTL = moonshotBalance("api.moonshot.ai", "USD", ["moonshotai"]);
const GLM_CN = glmPlan("open.bigmodel.cn", ["zai-coding-cn"]);
const GLM_INTL = glmPlan("api.z.ai", ["zai", "zai-coding"]);
const MINIMAX_CN = minimaxPlan("api.minimaxi.com", ["minimax-cn"]);
const MINIMAX_INTL = minimaxPlan("api.minimax.io", ["minimax"]);
const SILICONFLOW_CN = siliconFlow("api.siliconflow.cn", ["siliconflow", "siliconflow-cn"], "CNY");
const SILICONFLOW_INTL = siliconFlow("api.siliconflow.com", ["siliconflow-intl"], "USD");
const PROVIDER_ADAPTERS = [
	DEEPSEEK,
	MOONSHOT_CN,
	MOONSHOT_INTL,
	KIMI_CODING,
	GLM_CN,
	GLM_INTL,
	OPENCODE_GO,
	MINIMAX_CN,
	MINIMAX_INTL,
	OPENAI_CODEX,
	OPENROUTER,
	SILICONFLOW_CN,
	SILICONFLOW_INTL,
	ZENMUX
];
const ENDPOINT_ADAPTERS = [
	{
		host: "api.kimi.com",
		pathPrefix: "/coding",
		adapter: KIMI_CODING
	},
	{
		host: "api.deepseek.com",
		pathPrefix: "",
		adapter: DEEPSEEK
	},
	{
		host: "api.moonshot.cn",
		pathPrefix: "",
		adapter: MOONSHOT_CN
	},
	{
		host: "api.moonshot.ai",
		pathPrefix: "",
		adapter: MOONSHOT_INTL
	},
	{
		host: "open.bigmodel.cn",
		pathPrefix: "/api/coding/paas",
		adapter: GLM_CN
	},
	{
		host: "open.bigmodel.cn",
		pathPrefix: "/api/paas",
		adapter: GLM_CN
	},
	{
		host: "open.bigmodel.cn",
		pathPrefix: "/api/anthropic",
		adapter: GLM_CN
	},
	{
		host: "api.z.ai",
		pathPrefix: "/api/coding/paas",
		adapter: GLM_INTL
	},
	{
		host: "api.z.ai",
		pathPrefix: "/api/paas",
		adapter: GLM_INTL
	},
	{
		host: "api.z.ai",
		pathPrefix: "/api/anthropic",
		adapter: GLM_INTL
	},
	{
		host: "opencode.ai",
		pathPrefix: "/zen/go",
		adapter: OPENCODE_GO
	},
	{
		host: "api.minimaxi.com",
		pathPrefix: "",
		adapter: MINIMAX_CN
	},
	{
		host: "api.minimax.io",
		pathPrefix: "",
		adapter: MINIMAX_INTL
	},
	{
		host: "openrouter.ai",
		pathPrefix: "/api",
		adapter: OPENROUTER
	},
	{
		host: "api.siliconflow.cn",
		pathPrefix: "",
		adapter: SILICONFLOW_CN
	},
	{
		host: "api.siliconflow.com",
		pathPrefix: "",
		adapter: SILICONFLOW_INTL
	},
	{
		host: "zenmux.ai",
		pathPrefix: "/api",
		adapter: ZENMUX
	}
];
function adapterFor(provider) {
	return PROVIDER_ADAPTERS.find((adapter) => adapter.ids.includes(provider));
}
function resolveRouteAdapter(provider, baseURL) {
	if (PROVIDER_ADAPTERS.some((adapter) => adapter.familyOnlyIds?.includes(provider))) return void 0;
	const byId = adapterFor(provider);
	if (byId !== void 0) return byId;
	if (baseURL === void 0 || baseURL.trim() === "") return void 0;
	let url;
	try {
		url = new URL(baseURL);
	} catch {
		return;
	}
	if (url.protocol !== "https:") return void 0;
	const host = url.hostname.toLowerCase();
	const path = url.pathname;
	for (const rule of ENDPOINT_ADAPTERS) {
		if (rule.host !== host) continue;
		if (rule.pathPrefix === "" || path === rule.pathPrefix || path.startsWith(`${rule.pathPrefix}/`)) return rule.adapter;
	}
}
function originOf(baseURL) {
	if (baseURL === void 0 || baseURL.trim() === "") return void 0;
	try {
		return new URL(baseURL).origin;
	} catch {
		return;
	}
}
function balanceAppliesToRoute(adapter, baseURL) {
	const expected = adapter.balance?.origin;
	if (expected === void 0) return true;
	const configured = originOf(baseURL);
	if (configured === void 0) return true;
	return configured === expected;
}
function isDeepSeekProviderRoute(provider) {
	if (adapterFor(provider) === DEEPSEEK) return true;
	return DEEPSEEK.familyOnlyIds?.includes(provider) === true;
}
function providerErrorMessage(status, body) {
	let message;
	if (typeof body === "object" && body !== null) {
		const root = body;
		const nested = typeof root.error === "object" && root.error !== null ? root.error : void 0;
		message = str(root.message) ?? str(root.msg) ?? (nested !== void 0 ? str(nested.message) : void 0);
	}
	return `HTTP ${status}${message === void 0 ? "" : `: ${message.slice(0, 120)}`}`;
}
//#endregion
//#region src/core/provider-routes.ts
function foldAliasRoutes(routes) {
	return routes.filter((route) => {
		if (route.live) return true;
		const family = adapterFor(route.id);
		if (family === void 0) return true;
		return !routes.some((other) => other.live && adapterFor(other.id) === family);
	});
}
//#endregion
//#region src/core/holidays.ts
const CHINESE_PUBLIC_HOLIDAYS = {
	"2020": [
		"2020-01-24",
		"2020-01-25",
		"2020-01-26",
		"2020-01-27",
		"2020-01-28",
		"2020-01-29",
		"2020-01-30",
		"2020-04-04",
		"2020-04-05",
		"2020-04-06",
		"2020-05-01",
		"2020-05-02",
		"2020-05-03",
		"2020-05-04",
		"2020-05-05",
		"2020-06-25",
		"2020-06-26",
		"2020-06-27",
		"2020-10-01",
		"2020-10-02",
		"2020-10-03",
		"2020-10-04",
		"2020-10-05",
		"2020-10-06",
		"2020-10-07",
		"2020-10-08"
	],
	"2021": [
		"2021-01-01",
		"2021-01-02",
		"2021-01-03",
		"2021-02-11",
		"2021-02-12",
		"2021-02-13",
		"2021-02-14",
		"2021-02-15",
		"2021-02-16",
		"2021-02-17",
		"2021-04-03",
		"2021-04-04",
		"2021-04-05",
		"2021-05-01",
		"2021-05-02",
		"2021-05-03",
		"2021-05-04",
		"2021-05-05",
		"2021-06-12",
		"2021-06-13",
		"2021-06-14",
		"2021-09-19",
		"2021-09-20",
		"2021-09-21",
		"2021-10-01",
		"2021-10-02",
		"2021-10-03",
		"2021-10-04",
		"2021-10-05",
		"2021-10-06",
		"2021-10-07"
	],
	"2022": [
		"2022-01-01",
		"2022-01-02",
		"2022-01-03",
		"2022-01-31",
		"2022-02-01",
		"2022-02-02",
		"2022-02-03",
		"2022-02-04",
		"2022-02-05",
		"2022-02-06",
		"2022-04-03",
		"2022-04-04",
		"2022-04-05",
		"2022-04-30",
		"2022-05-01",
		"2022-05-02",
		"2022-05-03",
		"2022-05-04",
		"2022-06-03",
		"2022-06-04",
		"2022-06-05",
		"2022-09-10",
		"2022-09-11",
		"2022-09-12",
		"2022-10-01",
		"2022-10-02",
		"2022-10-03",
		"2022-10-04",
		"2022-10-05",
		"2022-10-06",
		"2022-10-07"
	],
	"2023": [
		"2022-12-31",
		"2023-01-01",
		"2023-01-02",
		"2023-01-21",
		"2023-01-22",
		"2023-01-23",
		"2023-01-24",
		"2023-01-25",
		"2023-01-26",
		"2023-01-27",
		"2023-04-29",
		"2023-04-30",
		"2023-05-01",
		"2023-05-02",
		"2023-05-03",
		"2023-06-22",
		"2023-06-23",
		"2023-06-24",
		"2023-09-29",
		"2023-09-30",
		"2023-10-01",
		"2023-10-02",
		"2023-10-03",
		"2023-10-04",
		"2023-10-05",
		"2023-10-06"
	],
	"2024": [
		"2023-12-30",
		"2023-12-31",
		"2024-01-01",
		"2024-02-10",
		"2024-02-11",
		"2024-02-12",
		"2024-02-13",
		"2024-02-14",
		"2024-02-15",
		"2024-02-16",
		"2024-02-17",
		"2024-04-04",
		"2024-04-05",
		"2024-04-06",
		"2024-05-01",
		"2024-05-02",
		"2024-05-03",
		"2024-05-04",
		"2024-05-05",
		"2024-06-08",
		"2024-06-09",
		"2024-06-10",
		"2024-09-15",
		"2024-09-16",
		"2024-09-17",
		"2024-10-01",
		"2024-10-02",
		"2024-10-03",
		"2024-10-04",
		"2024-10-05",
		"2024-10-06",
		"2024-10-07"
	],
	"2025": [
		"2025-01-28",
		"2025-01-29",
		"2025-01-30",
		"2025-01-31",
		"2025-02-01",
		"2025-02-02",
		"2025-02-03",
		"2025-02-04",
		"2025-04-04",
		"2025-04-05",
		"2025-04-06",
		"2025-05-01",
		"2025-05-02",
		"2025-05-03",
		"2025-05-04",
		"2025-05-05",
		"2025-05-31",
		"2025-06-01",
		"2025-06-02",
		"2025-10-01",
		"2025-10-02",
		"2025-10-03",
		"2025-10-04",
		"2025-10-05",
		"2025-10-06",
		"2025-10-07",
		"2025-10-08"
	],
	"2026": [
		"2026-01-01",
		"2026-01-02",
		"2026-01-03",
		"2026-02-15",
		"2026-02-16",
		"2026-02-17",
		"2026-02-18",
		"2026-02-19",
		"2026-02-20",
		"2026-02-21",
		"2026-02-22",
		"2026-02-23",
		"2026-04-04",
		"2026-04-05",
		"2026-04-06",
		"2026-05-01",
		"2026-05-02",
		"2026-05-03",
		"2026-05-04",
		"2026-05-05",
		"2026-06-19",
		"2026-06-20",
		"2026-06-21",
		"2026-09-25",
		"2026-09-26",
		"2026-09-27",
		"2026-10-01",
		"2026-10-02",
		"2026-10-03",
		"2026-10-04",
		"2026-10-05",
		"2026-10-06",
		"2026-10-07"
	]
};
//#endregion
//#region src/core/pricing.ts
const PEAK_WINDOWS = [{
	from: 540,
	to: 720
}, {
	from: 840,
	to: 1080
}];
const BEIJING_UTC_OFFSET_MS = 8 * 36e5;
const FLASH_PRICE = {
	cacheHit: {
		offPeak: .02,
		peak: .04
	},
	inputMiss: {
		offPeak: 1,
		peak: 2
	},
	output: {
		offPeak: 4,
		peak: 8
	}
};
const PRO_PRICE = {
	cacheHit: {
		offPeak: .15,
		peak: .3
	},
	inputMiss: {
		offPeak: 4.5,
		peak: 9
	},
	output: {
		offPeak: 13.5,
		peak: 27
	}
};
const V4_PRO_FOLDED_INTO_FLASH_AT_MS = Date.UTC(2026, 8, 14, 4, 0);
function withinWindow(minuteOfDay) {
	return PEAK_WINDOWS.find((window) => minuteOfDay >= window.from && minuteOfDay < window.to);
}
const CN_PUBLIC_HOLIDAYS = { isPublicHoliday: (date) => {
	const year = date.slice(0, 4);
	if (Number(year) > 2026) return false;
	return CHINESE_PUBLIC_HOLIDAYS[year]?.includes(date) ?? false;
} };
function beijingDate(ms) {
	const shifted = new Date(ms + BEIJING_UTC_OFFSET_MS);
	const month = `${shifted.getUTCMonth() + 1}`.padStart(2, "0");
	const day = `${shifted.getUTCDate()}`.padStart(2, "0");
	return `${shifted.getUTCFullYear()}-${month}-${day}`;
}
function isPeakDay(ms, calendar) {
	const weekday = new Date(ms + BEIJING_UTC_OFFSET_MS).getUTCDay();
	if (weekday < 1 || weekday > 5) return false;
	return !calendar.isPublicHoliday(beijingDate(ms));
}
function deepseekPeriodAt(ms, calendar = CN_PUBLIC_HOLIDAYS) {
	const shifted = new Date(ms + BEIJING_UTC_OFFSET_MS);
	const minuteOfDay = shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
	const current = isPeakDay(ms, calendar) ? withinWindow(minuteOfDay) : void 0;
	if (current !== void 0) return {
		peak: true,
		boundaryMs: ms + (current.to - minuteOfDay) * 6e4 - shifted.getUTCSeconds() * 1e3 - shifted.getUTCMilliseconds()
	};
	for (let dayOffset = 0; dayOffset < 8; dayOffset += 1) {
		const dayStartMs = ms + dayOffset * 864e5;
		if (!isPeakDay(dayStartMs, calendar)) continue;
		const day = new Date(dayStartMs + BEIJING_UTC_OFFSET_MS);
		const realDayStart = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate()) - BEIJING_UTC_OFFSET_MS;
		for (const window of PEAK_WINDOWS) {
			if (dayOffset === 0 && window.from <= minuteOfDay) continue;
			return {
				peak: false,
				boundaryMs: realDayStart + window.from * 6e4
			};
		}
	}
	return {
		peak: false,
		boundaryMs: ms + 864e5
	};
}
function priceFor(model, atMs) {
	return model.includes("v4-pro") && atMs < V4_PRO_FOLDED_INTO_FLASH_AT_MS ? PRO_PRICE : FLASH_PRICE;
}
function deepseekModelSpend(model, totals, atMs, calendar = CN_PUBLIC_HOLIDAYS) {
	const price = priceFor(model, atMs);
	const column = deepseekPeriodAt(atMs, calendar).peak ? "peak" : "offPeak";
	const spend = (totals.cacheReadTokens * price.cacheHit[column] + (totals.inputTokens + totals.cacheWriteTokens) * price.inputMiss[column] + totals.outputTokens * price.output[column]) / 1e6;
	return Math.round(spend * 1e6) / 1e6;
}
//#endregion
//#region src/core/types.ts
function emptyTotals() {
	return {
		inputTokens: 0,
		outputTokens: 0,
		cacheReadTokens: 0,
		cacheWriteTokens: 0,
		reasoningTokens: 0,
		calls: 0,
		cost: 0
	};
}
function addTotals(left, right) {
	left.inputTokens += right.inputTokens;
	left.outputTokens += right.outputTokens;
	left.cacheReadTokens += right.cacheReadTokens;
	left.cacheWriteTokens += right.cacheWriteTokens;
	left.reasoningTokens += right.reasoningTokens;
	left.calls += right.calls;
	left.cost += right.cost;
	return left;
}
//#endregion
//#region src/core/ledger.ts
function localDateKey(ms) {
	const date = new Date(ms);
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${date.getFullYear()}-${month}-${day}`;
}
function isLedgerDateKey(key) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
	const atMs = (/* @__PURE__ */ new Date(key + "T12:00:00")).getTime();
	return Number.isFinite(atMs) && localDateKey(atMs) === key;
}
function createLedgerDocument() {
	return {
		version: 1,
		days: {}
	};
}
function isSafeBucketKey(key) {
	return key !== "__proto__" && key !== "constructor" && key !== "prototype";
}
function foldUsage(doc, atMs, provider, model, usage) {
	if (!isSafeBucketKey(provider) || !isSafeBucketKey(model)) return;
	if (usage.calls <= 0 && usage.inputTokens + usage.outputTokens + usage.cacheReadTokens + usage.cacheWriteTokens <= 0) return;
	const dayKey = localDateKey(atMs);
	const day = doc.days[dayKey] ?? {};
	const models = day[provider] ?? {};
	const totals = models[model] ?? emptyTotals();
	addTotals(totals, usage);
	models[model] = totals;
	day[provider] = models;
	doc.days[dayKey] = day;
}
function totalTokens(totals) {
	return totals.inputTokens + totals.cacheReadTokens + totals.cacheWriteTokens + totals.outputTokens;
}
function summarizeDays(days) {
	const merged = /* @__PURE__ */ new Map();
	for (const day of days) for (const [provider, models] of Object.entries(day)) {
		if (!isSafeBucketKey(provider) || typeof models !== "object" || models === null) continue;
		let modelMap = merged.get(provider);
		if (modelMap === void 0) {
			modelMap = /* @__PURE__ */ new Map();
			merged.set(provider, modelMap);
		}
		for (const [model, totals] of Object.entries(models)) {
			if (typeof totals !== "object" || totals === null) continue;
			const bucket = modelMap.get(model) ?? emptyTotals();
			addTotals(bucket, totals);
			modelMap.set(model, bucket);
		}
	}
	const providers = [];
	const totals = emptyTotals();
	for (const [provider, modelMap] of merged) {
		const providerTotals = emptyTotals();
		const modelRows = [...modelMap].map(([model, modelTotals]) => ({
			model,
			totals: modelTotals
		}));
		for (const row of modelRows) addTotals(providerTotals, row.totals);
		modelRows.sort((a, b) => totalTokens(b.totals) - totalTokens(a.totals));
		providers.push({
			provider,
			totals: providerTotals,
			models: modelRows.slice(0, 12)
		});
	}
	providers.sort((a, b) => totalTokens(b.totals) - totalTokens(a.totals));
	for (const row of providers) addTotals(totals, row.totals);
	return {
		totals,
		providers
	};
}
function ledgerDayKeys(doc) {
	return Object.keys(doc.days).sort();
}
function pruneLedger(doc, todayKey, retainDays) {
	const cutoff = /* @__PURE__ */ new Date(todayKey + "T00:00:00");
	cutoff.setDate(cutoff.getDate() - retainDays);
	const cutoffKey = localDateKey(cutoff.getTime());
	let pruned = 0;
	for (const key of Object.keys(doc.days)) if (key < cutoffKey) {
		delete doc.days[key];
		pruned += 1;
	}
	return pruned;
}
function reviveTotals(value) {
	if (typeof value !== "object" || value === null) return void 0;
	const source = value;
	const num = (key) => typeof source[key] === "number" && Number.isFinite(source[key]) ? source[key] : 0;
	return {
		inputTokens: num("inputTokens"),
		outputTokens: num("outputTokens"),
		cacheReadTokens: num("cacheReadTokens"),
		cacheWriteTokens: num("cacheWriteTokens"),
		reasoningTokens: num("reasoningTokens"),
		calls: num("calls"),
		cost: num("cost")
	};
}
function deserializeLedger(value) {
	const doc = createLedgerDocument();
	if (typeof value !== "object" || value === null) return doc;
	const days = value.days;
	if (typeof days !== "object" || days === null) return doc;
	for (const [dateKey, providers] of Object.entries(days)) {
		if (!isLedgerDateKey(dateKey) || typeof providers !== "object" || providers === null) continue;
		const atMs = (/* @__PURE__ */ new Date(dateKey + "T12:00:00")).getTime();
		for (const [provider, models] of Object.entries(providers)) {
			if (typeof models !== "object" || models === null) continue;
			for (const [model, totals] of Object.entries(models)) {
				const revived = reviveTotals(totals);
				if (revived !== void 0) foldUsage(doc, atMs, provider, model, revived);
			}
		}
	}
	return doc;
}
//#endregion
//#region src/core/spend.ts
const DEFAULT_CNY_PER_USD = 7.2;
function resolveSpendDisplay(input) {
	return {
		currency: input?.currency === "USD" ? "USD" : "CNY",
		cnyPerUsd: typeof input?.cnyPerUsd === "number" && Number.isFinite(input.cnyPerUsd) && input.cnyPerUsd > 0 ? input.cnyPerUsd : DEFAULT_CNY_PER_USD
	};
}
function shiftDateKey(dateKey, deltaDays) {
	const at = /* @__PURE__ */ new Date(`${dateKey}T12:00:00`);
	at.setDate(at.getDate() + deltaDays);
	return localDateKey(at.getTime());
}
function isValidWindowRange(from, to) {
	return isLedgerDateKey(from) && isLedgerDateKey(to) && from <= to;
}
function positiveSpan(maxDays) {
	return Number.isFinite(maxDays) && maxDays >= 1 ? Math.floor(maxDays) : 1;
}
function clampDateKeyRange(from, to, todayKey, maxDays = 370) {
	if (!isLedgerDateKey(from) || !isLedgerDateKey(to) || !isLedgerDateKey(todayKey)) return {
		from: todayKey,
		to: todayKey
	};
	const span = positiveSpan(maxDays);
	const end = to > todayKey ? todayKey : to;
	let start = from > end ? end : from;
	const earliest = shiftDateKey(end, -(span - 1));
	if (start < earliest) start = earliest;
	return {
		from: start,
		to: end
	};
}
function calendarDateKeys(from, to, maxDays = 370) {
	if (!isLedgerDateKey(from) || !isLedgerDateKey(to) || from > to) return [];
	const limit = Number.isFinite(maxDays) && maxDays >= 0 ? Math.floor(maxDays) : 370;
	const keys = [];
	for (let current = from; current <= to && keys.length < limit; current = shiftDateKey(current, 1)) keys.push(current);
	return keys;
}
//#endregion
//#region src/core/spend-budget.ts
const SPEND_SAMPLE_MAX = 8192;
const SPEND_SAMPLE_RETENTION_MS = 10080 * 60 * 1e3;
function isNonNegativeFinite(value) {
	return typeof value === "number" && Number.isFinite(value) && value >= 0;
}
function normalizeSpendSample(value) {
	if (typeof value !== "object" || value === null || Array.isArray(value)) return void 0;
	const row = value;
	if (!isNonNegativeFinite(row.at) || row.at <= 0) return void 0;
	if (!isNonNegativeFinite(row.costCny) || !isNonNegativeFinite(row.tokens) || !isNonNegativeFinite(row.calls)) return void 0;
	return {
		at: row.at,
		costCny: row.costCny,
		tokens: row.tokens,
		calls: row.calls
	};
}
function pruneSpendSamples(samples, now) {
	const cutoff = now - SPEND_SAMPLE_RETENTION_MS;
	const kept = samples.filter((sample) => sample.at >= cutoff);
	return kept.length > 8192 ? kept.slice(kept.length - SPEND_SAMPLE_MAX) : kept;
}
function appendSpendSample(samples, sample, now) {
	const valid = normalizeSpendSample(sample);
	if (valid === void 0) return [...samples];
	return pruneSpendSamples([...samples, valid], now);
}
function sumSpendSince(samples, sinceMs) {
	let costCny = 0;
	let tokens = 0;
	let calls = 0;
	for (const sample of samples) {
		if (sample.at < sinceMs) continue;
		costCny += sample.costCny;
		tokens += sample.tokens;
		calls += sample.calls;
	}
	return {
		costCny,
		tokens,
		calls
	};
}
function deserializeSpendSamples(value) {
	if (typeof value !== "object" || value === null || Array.isArray(value)) return [];
	const raw = value.samples;
	if (!Array.isArray(raw)) return [];
	const out = [];
	for (const item of raw) {
		const valid = normalizeSpendSample(item);
		if (valid !== void 0) out.push(valid);
	}
	return out.length > 8192 ? out.slice(out.length - SPEND_SAMPLE_MAX) : out;
}
//#endregion
//#region src/host/usage-service.ts
function mergeDeepSeekAccountBalance(value, bonusWallets) {
	let cnyTotal = 0;
	let hasCny = false;
	let usdTotal = 0;
	let hasUsd = false;
	for (const wallet of [...value, ...bonusWallets]) {
		const amount = Number(wallet.balance);
		if (!Number.isFinite(amount)) continue;
		const code = wallet.currency.toUpperCase();
		if (code === "CNY") {
			cnyTotal += amount;
			hasCny = true;
		} else if (code === "USD") {
			usdTotal += amount;
			hasUsd = true;
		}
	}
	if (hasCny) return {
		currency: "CNY",
		totalBalance: cnyTotal.toFixed(2)
	};
	if (hasUsd) return {
		currency: "USD",
		totalBalance: usdTotal.toFixed(2)
	};
	return {
		currency: "CNY",
		totalBalance: "0.00"
	};
}
const PROBE_TIMEOUT_MS = 1e4;
const FLUSH_DEBOUNCE_MS = 3e3;
const DESCRIPTOR_CACHE_TTL_MS = 3e4;
function service(ctx, name) {
	try {
		return ctx.get(name);
	} catch {
		return;
	}
}
async function writeJsonAtomic(path, value) {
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
function unwrapVolatiles(value) {
	if (value === null || value === void 0) return value;
	if (typeof value === "object") {
		if (typeof value.get === "function") return unwrapVolatiles(value.get());
		if (Array.isArray(value)) return value.map(unwrapVolatiles);
		const result = {};
		for (const [k, v] of Object.entries(value)) result[k] = unwrapVolatiles(v);
		return result;
	}
	return value;
}
function isPlainObject(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function deepMerge(base, patch) {
	if (!isPlainObject(base) || !isPlainObject(patch)) return patch !== void 0 ? patch : base;
	const result = { ...base };
	for (const [key, value] of Object.entries(patch)) {
		if (value === void 0) continue;
		result[key] = isPlainObject(value) && isPlainObject(result[key]) ? deepMerge(result[key], value) : value;
	}
	return result;
}
function readSettingsNamespace(ctx, ns, descriptors) {
	try {
		const settings = service(ctx, "settings");
		if (settings !== void 0 && typeof settings.get === "function") {
			const value = settings.get(ns);
			if (value !== void 0) return unwrapVolatiles(value);
		}
		const match = descriptors().find((d) => d.ns === ns || ns === "llm-pi-ai" && (d.ns === "llm" || isPlainObject(d.value?.providers)) || ns === "llm-deepseek" && (d.ns === "llm-deepseek" || d.ns === "llm-deepseek-api-key"));
		if (match !== void 0 && match.value !== void 0) return unwrapVolatiles(match.value);
		const loader = ctx.root?.loader ?? ctx.loader;
		if (loader !== void 0 && typeof loader.entries === "function") for (const entry of loader.entries()) {
			const id = entry.options?.id;
			const name = entry.options?.name;
			if (id === ns || name === `@deepseek-ai/dsh-${ns}` || name?.endsWith(`/${ns}`) || ns === "llm-pi-ai" && (id === "llm" || name === "@deepseek-ai/dsh-llm-pi-ai") || ns === "llm-deepseek" && (id === "llm-deepseek-api-key" || name === "@deepseek-ai/dsh-llm-deepseek-api-key")) {
				if (entry.fiber?.config !== void 0) return unwrapVolatiles(entry.fiber.config);
			}
		}
		const editor = service(ctx, "configEditor");
		if (editor !== void 0 && typeof editor.configuration === "function") {
			const match = editor.configuration().find((r) => {
				const id = r.entry.options.id;
				const name = r.entry.options.name;
				return id === ns || name === `@deepseek-ai/dsh-${ns}` || name?.endsWith(`/${ns}`) || ns === "llm-pi-ai" && (id === "llm" || name === "@deepseek-ai/dsh-llm-pi-ai") || ns === "llm-deepseek" && (id === "llm-deepseek-api-key" || name === "@deepseek-ai/dsh-llm-deepseek-api-key");
			});
			if (match !== void 0) {
				if (match.entry.fiber?.config !== void 0) return unwrapVolatiles(match.entry.fiber.config);
				return unwrapVolatiles(deepMerge(match.inherited, match.override));
			}
		}
	} catch {
		return;
	}
}
var UsageService = class {
	ctx;
	options;
	persistDir;
	ledgerPath;
	snapshotsPath;
	spendEventsPath;
	ledger = createLedgerDocument();
	snapshots = /* @__PURE__ */ new Map();
	spendWatch;
	spendSamples = [];
	spendListeners = /* @__PURE__ */ new Set();
	sessionRoutes = /* @__PURE__ */ new WeakMap();
	current = { source: "default" };
	sessionListenerDisposer;
	pollTimer;
	flushTimer;
	pollInFlight = false;
	pollPromise;
	flushChain = Promise.resolve();
	loaded = false;
	disposed = false;
	isDisposed() {
		return this.disposed;
	}
	lastPrune;
	descriptorSnapshot;
	settingsDisposer;
	constructor(ctx, options) {
		this.ctx = ctx;
		this.options = options;
		this.persistDir = join(dshHome(), "dsh-usage");
		this.ledgerPath = join(this.persistDir, "usage-ledger.json");
		this.snapshotsPath = join(this.persistDir, "provider-snapshots.json");
		this.spendEventsPath = join(this.persistDir, "spend-events.json");
	}
	start() {
		this.sessionListenerDisposer = this.ctx.on("session/event", (session, event) => this.onSessionEvent(session, event));
		this.settingsDisposer = this.ctx.on("settings/document-updated", () => {
			this.descriptorSnapshot = void 0;
		});
		this.loadPersisted();
		this.rearmPoll(2e3);
	}
	stop() {
		this.disposed = true;
		if (this.pollTimer !== void 0) clearTimeout(this.pollTimer);
		if (this.flushTimer !== void 0) clearTimeout(this.flushTimer);
		this.sessionListenerDisposer?.();
		this.settingsDisposer?.();
		return this.flushLedger();
	}
	applyOptions(options) {
		this.options = options;
		this.pruneIfNeeded();
	}
	async refresh() {
		await this.pollNow();
	}
	overview(range) {
		const todayKey = localDateKey(Date.now());
		const routes = this.listProviderRoutes();
		const deepseekAccount = this.deepseekAccountService();
		const providers = [];
		for (const route of routes) {
			const baseUrl = this.routeBaseUrl(route.id);
			const adapter = resolveRouteAdapter(route.id, baseUrl);
			const accountManaged = route.id === "deepseek-account" && deepseekAccount !== void 0;
			const snapshot = this.snapshots.get(route.id);
			const error = snapshot?.balanceError ?? snapshot?.planError;
			providers.push({
				provider: route.id,
				displayName: route.displayName || adapter?.displayName || (accountManaged ? "DeepSeek Account" : route.id),
				credential: snapshot?.credential ?? "none",
				supported: accountManaged || adapter !== void 0 && (adapter.balance !== void 0 || adapter.plan !== void 0),
				...accountManaged || adapter?.balance !== void 0 && balanceAppliesToRoute(adapter, baseUrl) ? { balanceSupported: true } : {},
				...!accountManaged && adapter?.balance !== void 0 && !balanceAppliesToRoute(adapter, baseUrl) ? { balanceSupported: false } : {},
				...adapter?.plan !== void 0 ? { planSupported: true } : {},
				...snapshot?.balance !== void 0 ? { balance: snapshot.balance } : {},
				...snapshot?.plan !== void 0 ? { plan: snapshot.plan } : {},
				...error !== void 0 ? { error } : {},
				...snapshot?.updatedAt !== void 0 ? { updatedAt: snapshot.updatedAt } : {}
			});
		}
		providers.sort((a, b) => Number(b.supported) - Number(a.supported) || a.displayName.localeCompare(b.displayName));
		const allKeys = ledgerDayKeys(this.ledger);
		const days = allKeys.slice(-30);
		const rangeSummary = summarizeDays(days.map((key) => this.ledger.days[key] ?? {}));
		const all = summarizeDays(allKeys.map((key) => this.ledger.days[key] ?? {}));
		let windowView;
		if (range !== void 0 && isValidWindowRange(range.from, range.to)) {
			const clamped = clampDateKeyRange(range.from, range.to, todayKey, 370);
			const dates = calendarDateKeys(clamped.from, clamped.to, 370);
			const dayMaps = dates.map((date) => this.ledger.days[date] ?? {});
			const summary = summarizeDays(dayMaps);
			windowView = {
				from: clamped.from,
				to: clamped.to,
				totals: summary.totals,
				providers: summary.providers,
				daily: dates.map((date, index) => ({
					date,
					totals: summarizeDays([dayMaps[index] ?? {}]).totals
				}))
			};
		}
		return {
			updatedAt: Date.now(),
			display: resolveSpendDisplay(this.options.display),
			providers,
			current: this.currentView(),
			usage: {
				today: this.daySummary(todayKey),
				days: days.map((date) => {
					return {
						date,
						totals: this.daySummary(date).totals
					};
				}),
				range: {
					from: days[0] ?? todayKey,
					to: days[days.length - 1] ?? todayKey,
					totals: rangeSummary.totals,
					providers: rangeSummary.providers
				},
				availableDays: allKeys,
				all: {
					from: allKeys[0] ?? todayKey,
					to: allKeys[allKeys.length - 1] ?? todayKey,
					totals: all.totals,
					providers: all.providers
				},
				...this.spendWatch !== void 0 && this.spendWatch.accruedCny > 0 ? { observedSpend: {
					cny: this.spendWatch.accruedCny,
					since: this.spendWatch.since
				} } : {},
				...windowView !== void 0 ? { window: windowView } : {}
			}
		};
	}
	currentView() {
		const provider = this.current.provider;
		if (provider === void 0) return { ...this.current };
		let snapshot = this.snapshots.get(provider);
		if (snapshot === void 0) {
			const family = adapterFor(provider);
			if (family !== void 0) {
				for (const [id, candidate] of this.snapshots) if (adapterFor(id) === family) {
					snapshot = candidate;
					break;
				}
			}
		}
		const displayName = snapshot?.displayName ?? this.routeDisplayName(provider);
		const today = this.familyUsageToday(provider);
		return {
			...this.current,
			displayName,
			...today.calls > 0 && totalTokens(today) > 0 ? { today } : {}
		};
	}
	day(dateKey) {
		return this.daySummary(dateKey);
	}
	spendSince(sinceMs) {
		return sumSpendSince(this.spendSamples, sinceMs);
	}
	onSpend(listener) {
		this.spendListeners.add(listener);
		return () => {
			this.spendListeners.delete(listener);
		};
	}
	daySummary(dateKey) {
		const { totals, providers } = summarizeDays([this.ledger.days[dateKey] ?? {}]);
		return {
			date: dateKey,
			totals,
			providers
		};
	}
	familyUsageToday(provider) {
		const family = adapterFor(provider);
		let merged = emptyTotals();
		for (const row of this.daySummary(localDateKey(Date.now())).providers) if (family === void 0 ? row.provider === provider : adapterFor(row.provider) === family) merged = addTotals(merged, row.totals);
		return merged;
	}
	accrueDeepSeekSpend() {
		let balanceCny;
		for (const [id, snapshot] of this.snapshots) {
			if (!isDeepSeekProviderRoute(id)) continue;
			const balance = snapshot.balance;
			if (balance === void 0 || balance.currency.toUpperCase() !== "CNY") continue;
			const value = Number(balance.totalBalance);
			if (!Number.isFinite(value)) continue;
			balanceCny = balanceCny === void 0 ? value : Math.max(balanceCny, value);
		}
		if (balanceCny === void 0) return;
		const watch = this.spendWatch ?? {
			accruedCny: 0,
			since: Date.now()
		};
		if (watch.lastBalanceCny !== void 0 && balanceCny < watch.lastBalanceCny) watch.accruedCny += watch.lastBalanceCny - balanceCny;
		watch.lastBalanceCny = balanceCny;
		this.spendWatch = watch;
	}
	routeDisplayName(provider) {
		return this.listProviderRoutes().find((entry) => entry.id === provider)?.displayName || resolveRouteAdapter(provider, this.routeBaseUrl(provider))?.displayName || provider;
	}
	onSessionEvent(session, event) {
		try {
			if (event.type === "request/header") {
				const config = event.data.header?.config;
				if (config?.provider !== void 0) {
					this.sessionRoutes.set(session, {
						provider: config.provider,
						model: config.model ?? ""
					});
					this.current = {
						provider: config.provider,
						model: config.model,
						source: "live"
					};
				}
			} else if (event.type === "request/context") {
				const data = event.data;
				if (data.provider !== void 0) {
					this.sessionRoutes.set(session, {
						provider: data.provider,
						model: data.model ?? ""
					});
					this.current = {
						provider: data.provider,
						model: data.model,
						source: "live"
					};
				}
			} else if (event.type === "assistant/message") {
				const usage = event.data.usage;
				if (usage === void 0) return;
				const route = this.sessionRoutes.get(session);
				if (route === void 0 || route.provider === "") return;
				const nowMs = Date.now();
				const model = route.model || "unknown";
				const totals = this.totalsFrom(usage, route.provider, model, nowMs);
				foldUsage(this.ledger, nowMs, route.provider, model, totals);
				const sample = {
					at: nowMs,
					costCny: totals.cost,
					tokens: totalTokens(totals),
					calls: totals.calls
				};
				this.spendSamples = appendSpendSample(this.spendSamples, sample, nowMs);
				this.scheduleFlush();
				for (const listener of [...this.spendListeners]) try {
					listener(sample);
				} catch {}
			}
		} catch {}
	}
	totalsFrom(usage, provider, model, atMs) {
		const totals = emptyTotals();
		totals.inputTokens = usage.inputTokens;
		totals.outputTokens = usage.outputTokens;
		totals.cacheReadTokens = usage.cacheReadTokens ?? 0;
		totals.cacheWriteTokens = usage.cacheWriteTokens ?? 0;
		totals.reasoningTokens = usage.reasoningTokens ?? 0;
		totals.calls = 1;
		if (isDeepSeekProviderRoute(provider)) totals.cost = deepseekModelSpend(model, totals, atMs);
		return totals;
	}
	async loadPersisted() {
		try {
			const [rawLedger, rawSnapshots] = await Promise.all([readFile(this.ledgerPath, "utf8").catch(() => void 0), readFile(this.snapshotsPath, "utf8").catch(() => void 0)]);
			if (rawLedger !== void 0) {
				const loaded = deserializeLedger(JSON.parse(rawLedger));
				for (const [dayKey, providers] of Object.entries(loaded.days)) {
					const atMs = (/* @__PURE__ */ new Date(dayKey + "T12:00:00")).getTime();
					for (const [provider, models] of Object.entries(providers)) for (const [model, totals] of Object.entries(models)) foldUsage(this.ledger, atMs, provider, model, totals);
				}
				pruneLedger(this.ledger, localDateKey(Date.now()), this.options.retainDays);
				this.lastPrune = {
					dayKey: localDateKey(Date.now()),
					retainDays: this.options.retainDays
				};
			}
			if (rawSnapshots !== void 0) {
				const parsed = JSON.parse(rawSnapshots);
				if (typeof parsed === "object" && parsed !== null && typeof parsed.providers === "object" && parsed.providers !== null) {
					for (const [provider, snapshot] of Object.entries(parsed.providers)) if (typeof snapshot === "object" && snapshot !== null && typeof snapshot.provider === "string") this.snapshots.set(provider, snapshot);
				}
				const watch = parsed.spendWatch;
				if (typeof watch === "object" && watch !== null && typeof watch.accruedCny === "number" && Number.isFinite(watch.accruedCny) && watch.accruedCny >= 0 && typeof watch.since === "number" && Number.isFinite(watch.since) && watch.since > 0) this.spendWatch = {
					accruedCny: watch.accruedCny,
					since: watch.since,
					...typeof watch.lastBalanceCny === "number" && Number.isFinite(watch.lastBalanceCny) ? { lastBalanceCny: watch.lastBalanceCny } : {}
				};
			}
		} catch {}
		try {
			const rawSpend = await readFile(this.spendEventsPath, "utf8").catch(() => void 0);
			const loadedSpend = rawSpend === void 0 ? [] : deserializeSpendSamples(JSON.parse(rawSpend));
			this.spendSamples = pruneSpendSamples([...loadedSpend, ...this.spendSamples], Date.now());
		} catch {
			this.spendSamples = pruneSpendSamples(this.spendSamples, Date.now());
		} finally {
			this.loaded = true;
		}
	}
	scheduleFlush() {
		if (this.flushTimer !== void 0 || this.disposed) return;
		this.flushTimer = setTimeout(() => {
			this.flushTimer = void 0;
			this.flushLedger();
		}, FLUSH_DEBOUNCE_MS);
	}
	flushLedger() {
		const next = this.flushChain.then(() => this.writeLedgerOnce());
		this.flushChain = next.catch(() => {});
		return next;
	}
	async writeLedgerOnce() {
		if (!this.loaded) return;
		try {
			await mkdir(dirname(this.ledgerPath), { recursive: true });
			await writeJsonAtomic(this.ledgerPath, this.ledger);
		} catch {}
		try {
			await writeJsonAtomic(this.spendEventsPath, {
				version: 1,
				samples: this.spendSamples
			});
		} catch {}
	}
	pruneIfNeeded() {
		const todayKey = localDateKey(Date.now());
		if (this.lastPrune?.dayKey === todayKey && this.lastPrune.retainDays === this.options.retainDays) return;
		const pruned = pruneLedger(this.ledger, todayKey, this.options.retainDays);
		this.lastPrune = {
			dayKey: todayKey,
			retainDays: this.options.retainDays
		};
		if (pruned > 0) this.scheduleFlush();
	}
	async persistSnapshots() {
		if (!this.loaded) return;
		try {
			await mkdir(dirname(this.snapshotsPath), { recursive: true });
			await writeJsonAtomic(this.snapshotsPath, {
				version: 1,
				providers: Object.fromEntries(this.snapshots),
				...this.spendWatch !== void 0 ? { spendWatch: this.spendWatch } : {}
			});
		} catch {}
	}
	rearmPoll(delayMs) {
		if (this.disposed) return;
		if (this.pollTimer !== void 0) clearTimeout(this.pollTimer);
		this.pollTimer = setTimeout(() => {
			this.pollTimer = void 0;
			this.pollNow().finally(() => this.rearmPoll(Math.max(30, this.options.pollIntervalSec) * 1e3));
		}, delayMs);
	}
	pollNow() {
		if (this.pollInFlight) return this.pollPromise ?? Promise.resolve();
		if (this.disposed) return Promise.resolve();
		this.pollInFlight = true;
		const cycle = (async () => {
			try {
				this.pruneIfNeeded();
				const routes = this.listProviderRoutes();
				const seen = /* @__PURE__ */ new Set();
				const deepseekAccount = this.deepseekAccountService();
				const probeTasks = [];
				for (const route of routes) {
					seen.add(route.id);
					if (route.id === "deepseek-account" && deepseekAccount !== void 0) {
						probeTasks.push(this.probeDeepSeekAccount(route, deepseekAccount));
						continue;
					}
					const adapter = resolveRouteAdapter(route.id, this.routeBaseUrl(route.id));
					if (adapter === void 0 || adapter.balance === void 0 && adapter.plan === void 0) continue;
					probeTasks.push(this.probeRoute(route, adapter));
				}
				await Promise.allSettled(probeTasks);
				if (this.disposed) return;
				for (const id of [...this.snapshots.keys()]) if (!seen.has(id)) this.snapshots.delete(id);
				if (this.disposed) return;
				this.accrueDeepSeekSpend();
				await this.persistSnapshots();
			} finally {
				this.pollInFlight = false;
				this.pollPromise = void 0;
			}
		})();
		this.pollPromise = cycle;
		return cycle;
	}
	listProviderRoutes() {
		const routes = /* @__PURE__ */ new Map();
		const runtime = service(this.ctx, "llm");
		if (runtime !== void 0) try {
			for (const provider of runtime.listProviders()) if (provider.id !== "") routes.set(provider.id, {
				id: provider.id,
				displayName: provider.name,
				live: true
			});
			for (const provider of runtime.listConfigurableProviders()) if (!routes.has(provider.provider)) routes.set(provider.provider, {
				id: provider.provider,
				displayName: provider.displayName,
				live: false
			});
		} catch {}
		return foldAliasRoutes([...routes.values()]);
	}
	async probeRoute(route, adapter) {
		const previous = this.snapshots.get(route.id);
		const deepseekAuthSpec = await this.resolveDeepSeekAuthBalanceSpec(route.id, adapter);
		const credential = deepseekAuthSpec !== void 0 ? {
			kind: "api-key",
			key: "deepseek-auth-managed"
		} : await this.resolveCredential(route.id);
		const balanceApplies = deepseekAuthSpec !== void 0 ? true : balanceAppliesToRoute(adapter, this.routeBaseUrl(route.id));
		if (credential.key === void 0) {
			this.snapshots.set(route.id, {
				provider: route.id,
				displayName: route.displayName || adapter.displayName,
				credential: credential.kind,
				supported: true,
				updatedAt: Date.now()
			});
			return;
		}
		const snapshot = {
			provider: route.id,
			displayName: route.displayName || adapter.displayName,
			credential: credential.kind,
			supported: true,
			...adapter.balance !== void 0 && !balanceApplies ? { balanceSupported: false } : {},
			updatedAt: Date.now()
		};
		const runProbe = async (kind) => {
			const half = adapter[kind];
			if (half === void 0) return void 0;
			if (kind === "balance" && !balanceApplies) return void 0;
			try {
				const spec = kind === "balance" && deepseekAuthSpec !== void 0 ? deepseekAuthSpec : half.build({
					apiKey: credential.key,
					...credential.accountId !== void 0 ? { accountId: credential.accountId } : {}
				});
				const response = await fetch(spec.url, withIdentityEncoding({
					headers: spec.headers,
					signal: AbortSignal.timeout(PROBE_TIMEOUT_MS)
				}));
				const body = await response.json().catch(() => void 0);
				if (!response.ok) throw new Error(providerErrorMessage(response.status, body));
				const parsed = half.parse(response.status, body);
				if (parsed === void 0) throw new Error("unrecognized response shape");
				const updatedAt = Date.now();
				if (kind === "balance") {
					const fact = parsed;
					return {
						currency: fact.currency,
						totalBalance: fact.totalBalance,
						updatedAt
					};
				}
				const plan = parsed;
				return {
					planName: plan.planName,
					windows: plan.windows,
					updatedAt
				};
			} catch (error) {
				const message = error instanceof Error ? error.message.slice(0, 200) : String(error);
				if (kind === "balance") snapshot.balanceError = message;
				else snapshot.planError = message;
				return;
			}
		};
		const [balance, plan] = await Promise.all([runProbe("balance"), runProbe("plan")]);
		if (this.disposed) return;
		if (balance !== void 0) snapshot.balance = balance;
		else if (previous?.balance !== void 0) snapshot.balance = previous.balance;
		if (plan !== void 0) snapshot.plan = plan;
		else if (previous?.plan !== void 0) snapshot.plan = previous.plan;
		this.snapshots.set(route.id, snapshot);
	}
	async resolveCredential(provider) {
		const credentials = service(this.ctx, "credentials");
		if (credentials === void 0) return { kind: "none" };
		try {
			const record = await credentials.readRecord(credentialKey("llm-pi-ai", provider));
			if (record?.kind === "api-key" && typeof record.key === "string" && record.key !== "") return {
				kind: "api-key",
				key: record.key
			};
			if (record?.kind === "grant" && typeof record.payload === "object" && record.payload !== null) {
				const payload = record.payload;
				const access = typeof payload.access === "string" && payload.access !== "" ? payload.access : void 0;
				const accountId = typeof payload.chatgpt_account_id === "string" && payload.chatgpt_account_id !== "" ? payload.chatgpt_account_id : void 0;
				if (access !== void 0) return {
					kind: "oauth",
					key: access,
					...accountId !== void 0 ? { accountId } : {}
				};
				return { kind: "oauth" };
			}
		} catch {}
		try {
			const envName = this.piAiProfile(provider)?.apiKeyEnv ?? (isDeepSeekProviderRoute(provider) ? this.deepseekApiKeyEnv() : void 0);
			if (typeof envName === "string" && envName !== "") {
				const resolved = await credentials.resolve(credentialRef(envName));
				if (resolved?.value !== void 0 && resolved.value !== "") return {
					kind: "env",
					key: resolved.value
				};
			}
		} catch {}
		return { kind: "none" };
	}
	readNamespace(ns) {
		return readSettingsNamespace(this.ctx, ns, () => this.settingsDescriptors());
	}
	settingsDescriptors() {
		const now = Date.now();
		const cached = this.descriptorSnapshot;
		if (cached !== void 0 && now - cached.at < DESCRIPTOR_CACHE_TTL_MS) return cached.rows;
		const settings = service(this.ctx, "settings");
		if (settings === void 0 || typeof settings.describe !== "function") return [];
		let rows;
		try {
			const described = settings.describe({ redactSecrets: false });
			rows = Array.isArray(described) ? described : [];
		} catch {
			this.descriptorSnapshot = void 0;
			return [];
		}
		if (rows.length === 0) return rows;
		this.descriptorSnapshot = {
			at: now,
			rows
		};
		return rows;
	}
	piAiProfile(provider) {
		return this.readNamespace("llm-pi-ai")?.providers?.[provider];
	}
	deepseekApiKeyEnv() {
		return this.readNamespace("llm-deepseek")?.apiKeyEnv ?? "DEEPSEEK_API_KEY";
	}
	deepseekBaseUrl() {
		return this.readNamespace("llm-deepseek")?.baseURL;
	}
	routeBaseUrl(provider) {
		return this.piAiProfile(provider)?.baseURL ?? (isDeepSeekProviderRoute(provider) ? this.deepseekBaseUrl() : void 0);
	}
	deepseekAuthService() {
		const candidate = service(this.ctx, "deepseekAuth");
		return candidate !== void 0 && typeof candidate.authorize === "function" ? candidate : void 0;
	}
	async resolveDeepSeekAuthBalanceSpec(provider, adapter) {
		if (!isDeepSeekProviderRoute(provider) || adapter.balance === void 0) return void 0;
		if (!balanceAppliesToRoute(adapter, this.routeBaseUrl(provider))) return void 0;
		const authService = this.deepseekAuthService();
		if (authService === void 0) return void 0;
		try {
			const authorization = await authService.authorize({
				consumer: "dsh-usage",
				accepts: ["api-key"],
				billing: "api-key",
				route: provider,
				destination: { path: "/user/balance" }
			}, AbortSignal.timeout(PROBE_TIMEOUT_MS));
			if (authorization === void 0 || authorization.kind !== "api-key") return void 0;
			if (!balanceAppliesToRoute(adapter, authorization.endpoint)) return void 0;
			return {
				url: authorization.endpoint,
				headers: {
					...authorization.headers,
					accept: "application/json"
				}
			};
		} catch {
			return;
		}
	}
	deepseekAccountService() {
		return service(this.ctx, "deepseekAccount");
	}
	async probeDeepSeekAccount(route, accountService) {
		const previous = this.snapshots.get(route.id);
		const displayName = route.displayName || "DeepSeek Account";
		let credential = previous?.credential ?? "none";
		try {
			if ((await accountService.getState()).status !== "credential-stored") {
				this.snapshots.set(route.id, {
					provider: route.id,
					displayName,
					credential: "none",
					supported: true,
					updatedAt: Date.now()
				});
				return;
			}
			credential = "oauth";
			const offsetMin = (/* @__PURE__ */ new Date()).getTimezoneOffset();
			const client = {
				version: "0.2.3",
				locale: "zh-CN",
				timezoneOffsetSeconds: offsetMin === 0 ? 0 : -offsetMin * 60
			};
			const outcome = await accountService.getBalance(client);
			if (outcome === null) {
				this.snapshots.set(route.id, {
					provider: route.id,
					displayName,
					credential: "none",
					supported: true,
					updatedAt: Date.now()
				});
				return;
			}
			if (outcome.status === "failed") {
				this.snapshots.set(route.id, {
					provider: route.id,
					displayName,
					credential: "oauth",
					supported: true,
					...previous?.balance !== void 0 ? { balance: previous.balance } : {},
					balanceError: "account balance query failed",
					updatedAt: Date.now()
				});
				return;
			}
			const now = Date.now();
			const merged = mergeDeepSeekAccountBalance(outcome.value, outcome.bonusWallets);
			this.snapshots.set(route.id, {
				provider: route.id,
				displayName,
				credential: "oauth",
				supported: true,
				balance: {
					...merged,
					updatedAt: now
				},
				updatedAt: now
			});
		} catch (error) {
			const message = error instanceof Error ? error.message.slice(0, 200) : String(error);
			this.snapshots.set(route.id, {
				provider: route.id,
				displayName,
				credential,
				supported: true,
				...previous?.balance !== void 0 ? { balance: previous.balance } : {},
				balanceError: message || "account balance query failed",
				updatedAt: Date.now()
			});
		}
	}
};
var UsageSpendBridge = class {
	current;
	detachCurrent;
	listeners = /* @__PURE__ */ new Set();
	attach(service) {
		this.detachCurrent?.();
		this.detachCurrent = void 0;
		this.current = service;
		if (service !== void 0) this.detachCurrent = service.onSpend((sample) => {
			for (const listener of [...this.listeners]) try {
				listener(sample);
			} catch {}
		});
	}
	spendSince(sinceMs) {
		return this.current === void 0 || this.current.isDisposed() ? void 0 : this.current.spendSince(sinceMs);
	}
	onSpend(listener) {
		this.listeners.add(listener);
		return () => {
			this.listeners.delete(listener);
		};
	}
	dispose() {
		this.attach(void 0);
		this.listeners.clear();
	}
};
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
//#region src/host/pair-access.ts
function isConnectionOrLoopbackAllowed(ctx, request) {
	if (isLoopbackRequest(request)) return true;
	try {
		const candidate = typeof ctx.get === "function" ? ctx.get("connection", false) : ctx.connection;
		if (candidate === void 0 || candidate === null || typeof candidate.admit !== "function") return false;
		const admission = candidate.admit(request);
		return admission !== void 0 && admission !== null && admission.rejection === void 0 && admission.peer !== void 0;
	} catch {
		return false;
	}
}
//#endregion
//#region src/host/access.ts
function isUsageAllowed(ctx, request, connection) {
	if (request.headers["sec-fetch-site"] === "cross-site") return false;
	return connectionAdmits(connection?.(), request) || isConnectionOrLoopbackAllowed(ctx, request);
}
//#endregion
//#region src/core/partner.ts
function hiddenUsagePartner() {
	return {
		show: false,
		remainingMs: 0
	};
}
function parseTimestamp(value) {
	if (typeof value !== "string") return void 0;
	const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(?:Z|([+-])(\d{2}):(\d{2}))$/.exec(value);
	if (match === null) return void 0;
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	const hour = Number(match[4]);
	const minute = Number(match[5]);
	const second = Number(match[6]);
	const millisecond = Number((match[7] ?? "").padEnd(3, "0"));
	const offsetHour = Number(match[9] ?? "0");
	const offsetMinute = Number(match[10] ?? "0");
	if (hour > 23 || minute > 59 || second > 59 || offsetHour > 14 || offsetMinute > 59 || offsetHour === 14 && offsetMinute !== 0) return void 0;
	const local = /* @__PURE__ */ new Date(0);
	local.setUTCHours(hour, minute, second, millisecond);
	local.setUTCFullYear(year, month - 1, day);
	if (local.getUTCFullYear() !== year || local.getUTCMonth() !== month - 1 || local.getUTCDate() !== day || local.getUTCHours() !== hour) return void 0;
	const offset = (offsetHour * 60 + offsetMinute) * (match[8] === "-" ? -1 : 1);
	const parsed = local.getTime() - offset * 6e4;
	return Number.isFinite(parsed) ? parsed : void 0;
}
function resolveUsagePartnerVisibility(value, nowMs) {
	if (typeof value !== "object" || value === null || Array.isArray(value) || !Number.isFinite(nowMs)) return hiddenUsagePartner();
	const config = value;
	const startsAt = parseTimestamp(config.startsAt);
	const endsAt = parseTimestamp(config.endsAt);
	if (config.version !== 1 || config.enabled !== true || startsAt === void 0 || endsAt === void 0 || startsAt >= endsAt) return hiddenUsagePartner();
	if (nowMs < startsAt || nowMs >= endsAt) return hiddenUsagePartner();
	return {
		show: true,
		remainingMs: endsAt - nowMs
	};
}
//#endregion
//#region src/host/partner.ts
const USAGE_PARTNER_CONFIG_URL = "https://dsh-market.com/usage-partner.json";
const PARTNER_CONFIG_MAX_BYTES = 4096;
const PARTNER_FETCH_TIMEOUT_MS = 5e3;
async function readPartnerJson(response) {
	if (response.body === null) throw new Error("missing partner config body");
	const reader = response.body.getReader();
	const decoder = new TextDecoder();
	let bytes = 0;
	let text = "";
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		bytes += value.byteLength;
		if (bytes > PARTNER_CONFIG_MAX_BYTES) {
			await reader.cancel();
			throw new Error("partner config too large");
		}
		text += decoder.decode(value, { stream: true });
	}
	text += decoder.decode();
	return JSON.parse(text);
}
async function discardPartnerResponse(response) {
	if (response.body !== null) await response.body.cancel().catch(() => {});
}
async function fetchUsagePartnerVisibility(fetchImpl = fetch, now = Date.now) {
	try {
		const response = await fetchImpl(USAGE_PARTNER_CONFIG_URL, withIdentityEncoding({
			headers: { accept: "application/json" },
			cache: "no-store",
			signal: AbortSignal.timeout(PARTNER_FETCH_TIMEOUT_MS)
		}));
		const contentType = response.headers.get("content-type") ?? "";
		const contentLength = Number(response.headers.get("content-length") ?? "0");
		if (!response.ok || !/^application\/json(?:\s*;|$)/i.test(contentType)) {
			await discardPartnerResponse(response);
			return hiddenUsagePartner();
		}
		if (Number.isFinite(contentLength) && contentLength > PARTNER_CONFIG_MAX_BYTES) {
			await discardPartnerResponse(response);
			return hiddenUsagePartner();
		}
		return resolveUsagePartnerVisibility(await readPartnerJson(response), now());
	} catch {
		return hiddenUsagePartner();
	}
}
//#endregion
//#region src/core/update.ts
const VERSION_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
function parseReleaseVersion(value) {
	const match = VERSION_PATTERN.exec(value);
	if (match === null) return void 0;
	const prerelease = match[4]?.split(".") ?? [];
	if (prerelease.some((part) => part.length > 1 && part.startsWith("0") && /^\d+$/.test(part))) return void 0;
	return {
		core: [
			match[1],
			match[2],
			match[3]
		],
		prerelease: prerelease.map((value) => ({
			value,
			numeric: /^\d+$/.test(value)
		}))
	};
}
function isReleaseVersion(value) {
	return parseReleaseVersion(value) !== void 0;
}
function compareNumeric(left, right) {
	if (left.length !== right.length) return left.length < right.length ? -1 : 1;
	if (left === right) return 0;
	return left < right ? -1 : 1;
}
function compareVersions(left, right) {
	for (let index = 0; index < 3; index += 1) {
		const compared = compareNumeric(left.core[index], right.core[index]);
		if (compared !== 0) return compared;
	}
	if (left.prerelease.length === 0 || right.prerelease.length === 0) {
		if (left.prerelease.length === right.prerelease.length) return 0;
		return left.prerelease.length === 0 ? 1 : -1;
	}
	for (let index = 0; index < Math.max(left.prerelease.length, right.prerelease.length); index += 1) {
		const a = left.prerelease[index];
		const b = right.prerelease[index];
		if (a === void 0 || b === void 0) return a === void 0 ? -1 : 1;
		if (a.numeric && b.numeric) {
			const compared = compareNumeric(a.value, b.value);
			if (compared !== 0) return compared;
		} else if (a.numeric !== b.numeric) return a.numeric ? -1 : 1;
		else if (a.value !== b.value) return a.value < b.value ? -1 : 1;
	}
	return 0;
}
function isNewerRelease(current, candidate) {
	const left = parseReleaseVersion(current);
	const right = parseReleaseVersion(candidate);
	if (left === void 0 || right === void 0) return false;
	return compareVersions(left, right) < 0;
}
function compareReleaseVersions(left, right) {
	const a = parseReleaseVersion(left);
	const b = parseReleaseVersion(right);
	if (a === void 0 || b === void 0) return void 0;
	return compareVersions(a, b);
}
function comparatorMatches(version, rawComparator) {
	const token = rawComparator.trim();
	if (token === "") return true;
	if (token === "*" || token === "x") return true;
	const match = /^(>=|<=|>|<|=|\^|~)?\s*(.+)$/.exec(token);
	if (match === null) return false;
	const op = match[1] ?? "=";
	const target = match[2].trim();
	if (target === "*" || target === "x") return true;
	const parsedTarget = parseReleaseVersion(target);
	if (parsedTarget === void 0) return false;
	if (op === "^") {
		const cmp = compareReleaseVersions(version, target);
		if (cmp === void 0 || cmp < 0) return false;
		const major = Number(parsedTarget.core[0]);
		const minor = Number(parsedTarget.core[1]);
		return (compareReleaseVersions(version, major > 0 ? `${major + 1}.0.0` : minor > 0 ? `0.${minor + 1}.0` : `0.0.${Number(parsedTarget.core[2]) + 1}`) ?? 1) < 0;
	}
	if (op === "~") {
		const cmp = compareReleaseVersions(version, target);
		if (cmp === void 0 || cmp < 0) return false;
		return (compareReleaseVersions(version, `${parsedTarget.core[0]}.${Number(parsedTarget.core[1]) + 1}.0`) ?? 1) < 0;
	}
	const cmp = compareReleaseVersions(version, target);
	if (cmp === void 0) return false;
	if (op === ">=") return cmp >= 0;
	if (op === "<=") return cmp <= 0;
	if (op === ">") return cmp > 0;
	if (op === "<") return cmp < 0;
	return cmp === 0;
}
function isDshRangeSatisfied(version, range) {
	if (!isReleaseVersion(version) || range.trim() === "") return false;
	return range.split(/\s*\|\|\s*/).some((branch) => {
		const parts = branch.trim().split(/\s+/).filter(Boolean);
		if (parts.length === 0) return false;
		return parts.every((part) => comparatorMatches(version, part));
	});
}
//#endregion
//#region src/host/update.ts
const USAGE_UPDATE_REGISTRY_URL = "https://registry.npmjs.org/@fish-under-sea%2Fdsh-fish/latest";
const REGISTRY_TIMEOUT_MS = 5e3;
const REGISTRY_MAX_BYTES = 64 * 1024;
function readPackageVersionNear(fromFile, packageName) {
	const manifestPath = createRequire(fromFile).resolve(`${packageName}/package.json`);
	const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
	if (typeof manifest.version !== "string") throw new Error("missing dsh-usage package version");
	return manifest.version;
}
let cachedFamilyVersion;
function installedFamilyVersion() {
	if (cachedFamilyVersion === void 0) cachedFamilyVersion = readPackageVersionNear(import.meta.url, "@fish-under-sea/dsh-usage-fish");
	return cachedFamilyVersion;
}
function readHostDshVersion() {
	try {
		const version = readPackageVersionNear(import.meta.url, "@deepseek-ai/dsh-app-boot");
		if (isReleaseVersion(version)) return version;
	} catch {}
	const envVersion = process.env.DSH_VERSION?.trim();
	return envVersion !== void 0 && isReleaseVersion(envVersion) ? envVersion : void 0;
}
function registryLatestUrl(packageName) {
	if (packageName === "@fish-under-sea/dsh-fish") return USAGE_UPDATE_REGISTRY_URL;
	const slash = packageName.indexOf("/");
	return `https://registry.npmjs.org/${packageName.startsWith("@") && slash > 1 ? `@${encodeURIComponent(packageName.slice(1, slash))}%2F${encodeURIComponent(packageName.slice(slash + 1))}` : encodeURIComponent(packageName)}/latest`;
}
async function fetchRegistryLatest(packageName, fetchImpl = fetch) {
	try {
		const body = await readRegistryJson(await fetchImpl(registryLatestUrl(packageName), withIdentityEncoding({
			headers: { accept: "application/json" },
			cache: "no-store",
			signal: AbortSignal.timeout(REGISTRY_TIMEOUT_MS)
		})));
		if (body === null || typeof body !== "object") return void 0;
		const manifest = body;
		if (typeof manifest.version !== "string" || !isReleaseVersion(manifest.version)) return void 0;
		const dshField = manifest.dsh !== null && typeof manifest.dsh === "object" ? manifest.dsh : void 0;
		const dshEngines = dshField?.engines !== null && typeof dshField?.engines === "object" ? dshField.engines : void 0;
		const engines = manifest.engines !== null && typeof manifest.engines === "object" ? manifest.engines : void 0;
		const range = typeof dshEngines?.dsh === "string" ? dshEngines.dsh : typeof engines?.dsh === "string" ? engines.dsh : void 0;
		return {
			version: manifest.version,
			...range !== void 0 && range.trim() !== "" ? { requiresDsh: range } : {}
		};
	} catch {
		return;
	}
}
async function discardRegistryResponse(response) {
	if (response.body !== null) await response.body.cancel().catch(() => {});
}
async function readRegistryJson(response) {
	const contentType = response.headers.get("content-type") ?? "";
	const contentLength = Number(response.headers.get("content-length") ?? "0");
	if (!response.ok || !/^application\/json(?:\s*;|$)/i.test(contentType) || Number.isFinite(contentLength) && contentLength > REGISTRY_MAX_BYTES) {
		await discardRegistryResponse(response);
		return;
	}
	if (response.body === null) return void 0;
	const reader = response.body.getReader();
	const decoder = new TextDecoder();
	let bytes = 0;
	let text = "";
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		bytes += value.byteLength;
		if (bytes > REGISTRY_MAX_BYTES) {
			await reader.cancel();
			throw new Error("registry manifest too large");
		}
		text += decoder.decode(value, { stream: true });
	}
	text += decoder.decode();
	return JSON.parse(text);
}
function createUsageUpdateChecker(options = {}) {
	const fetchImpl = options.fetchImpl ?? fetch;
	const now = options.now ?? Date.now;
	const cacheMs = options.cacheMs ?? 36e5;
	let cached;
	let pending;
	const load = async () => {
		let current = "";
		try {
			current = options.current ?? installedFamilyVersion();
			if (!isReleaseVersion(current)) return {
				current,
				latest: null
			};
			const body = await readRegistryJson(await fetchImpl(USAGE_UPDATE_REGISTRY_URL, withIdentityEncoding({
				headers: { accept: "application/json" },
				cache: "no-store",
				signal: AbortSignal.timeout(REGISTRY_TIMEOUT_MS)
			})));
			if (body === null || typeof body !== "object") return {
				current,
				latest: null
			};
			const candidate = body.version;
			if (typeof candidate !== "string" || !isReleaseVersion(candidate)) return {
				current,
				latest: null
			};
			const value = {
				current,
				latest: isNewerRelease(current, candidate) ? candidate : null
			};
			cached = {
				at: now(),
				value
			};
			return value;
		} catch {
			return {
				current,
				latest: null
			};
		}
	};
	return async () => {
		if (cached !== void 0 && now() - cached.at < cacheMs) return cached.value;
		if (pending !== void 0) return pending;
		pending = Promise.resolve().then(load).finally(() => {
			pending = void 0;
		});
		return pending;
	};
}
createUsageUpdateChecker();
//#endregion
//#region src/host/update-service.ts
const FAMILY_UPDATE_PACKAGES = ["@fish-under-sea/dsh-fish", "@fish-under-sea/dsh-usage-fish"];
function getService(ctx, name) {
	if (ctx === void 0 || typeof ctx.get !== "function") return void 0;
	try {
		return ctx.get(name) ?? void 0;
	} catch {
		return;
	}
}
function getNativePluginManager(ctx) {
	const manager = getService(ctx, "pluginManager");
	return manager !== void 0 && manager !== null && typeof manager === "object" ? manager : void 0;
}
function isFamilyUpdatePackage(value) {
	return typeof value === "string" && FAMILY_UPDATE_PACKAGES.includes(value);
}
function isDirectRegistrySpec(spec) {
	const value = spec.trim();
	if (value === "" || /[\s\\]/.test(value)) return false;
	if (/^(?:link:|file:|git|github:|git\+|http|npm:|workspace:|catalog:|\.|\/|~)/i.test(value)) return false;
	return !value.includes("..");
}
function isSafeProfileName(name) {
	return typeof name === "string" && /^[A-Za-z0-9._-]+$/.test(name) && name !== "." && name !== "..";
}
function isSafeProfileDir(dir) {
	return typeof dir === "string" && dir.trim() !== "" && isAbsolute(dir) && !dir.split(/[/\\]/).includes("..");
}
function resolveProfileLocation(ctx, options = {}) {
	const argv = options.argv ?? process.argv;
	const env = options.env ?? process.env;
	const profileContext = getService(ctx, "profileContext");
	if (profileContext !== void 0 && profileContext !== null && typeof profileContext === "object") {
		if (profileContext.dir !== void 0) {
			if (!isSafeProfileDir(profileContext.dir)) return void 0;
			return {
				dir: profileContext.dir,
				name: basename(profileContext.dir)
			};
		}
		if (isSafeProfileName(profileContext.name)) return {
			dir: join(resolveDshHome(env), "profiles", profileContext.name),
			name: profileContext.name
		};
	}
	const flagIndex = argv.indexOf("--profile");
	if (flagIndex !== -1 && isSafeProfileName(argv[flagIndex + 1])) {
		const name = argv[flagIndex + 1];
		return {
			dir: join(resolveDshHome(env), "profiles", name),
			name
		};
	}
	if (isSafeProfileName(env.DSH_PROFILE)) return {
		dir: join(resolveDshHome(env), "profiles", env.DSH_PROFILE),
		name: env.DSH_PROFILE
	};
	if (argv.includes("web")) return {
		dir: join(resolveDshHome(env), "profiles", "web"),
		name: "web"
	};
}
function readProfileManifestSafe(profileDir) {
	if (profileDir === void 0 || !isSafeProfileDir(profileDir)) return {
		dependencies: {},
		bundles: []
	};
	try {
		const parsed = JSON.parse(readFileSync(join(profileDir, "package.json"), "utf8").replace(/^\uFEFF/, ""));
		const dependencies = {};
		if (parsed.dependencies !== null && typeof parsed.dependencies === "object" && !Array.isArray(parsed.dependencies)) {
			for (const [key, value] of Object.entries(parsed.dependencies)) if (typeof value === "string") dependencies[key] = value;
		}
		return {
			dependencies,
			bundles: Array.isArray(parsed.dsh?.profile?.bundles) ? parsed.dsh.profile.bundles.filter((item) => typeof item === "string") : []
		};
	} catch {
		return {
			dependencies: {},
			bundles: []
		};
	}
}
function carrierFromBundles(bundles) {
	if (!Array.isArray(bundles)) return void 0;
	for (const pkg of FAMILY_UPDATE_PACKAGES) for (const item of bundles) {
		if (item === null || typeof item !== "object") continue;
		const record = item;
		if (record.name === pkg && record.installed === true && record.update === "registry") return pkg;
	}
	return null;
}
function carrierFromProfileDependencies(profileDir) {
	const { dependencies } = readProfileManifestSafe(profileDir);
	for (const pkg of FAMILY_UPDATE_PACKAGES) {
		const spec = dependencies[pkg];
		if (typeof spec === "string" && isDirectRegistrySpec(spec)) return pkg;
	}
	return null;
}
async function resolveCarrierPackage(manager, profileDir) {
	if (manager !== void 0 && typeof manager.listBundles === "function") try {
		const carrier = carrierFromBundles(await manager.listBundles({ names: [...FAMILY_UPDATE_PACKAGES] }));
		if (carrier !== void 0) return carrier;
	} catch {}
	return carrierFromProfileDependencies(profileDir);
}
function installedVersionOnDisk(profileDir, packageName) {
	if (profileDir === void 0 || !isSafeProfileDir(profileDir) || !isFamilyUpdatePackage(packageName)) return void 0;
	try {
		const manifestPath = join(profileDir, "node_modules", ...packageName.split("/"), "package.json");
		const parsed = JSON.parse(readFileSync(manifestPath, "utf8"));
		return typeof parsed.version === "string" && isReleaseVersion(parsed.version) ? parsed.version : void 0;
	} catch {
		return;
	}
}
const DEFAULT_TIMEOUT_MS = 18e4;
const STORE_PATH_TIMEOUT_MS = 3e4;
const DEFAULT_COOLDOWN_MS = 600 * 1e3;
const DEFAULT_MAX_OUTPUT_BYTES = 64 * 1024;
function killProcessTree(child) {
	try {
		if (process.platform !== "win32" && child.pid !== void 0) process.kill(-child.pid, "SIGKILL");
	} catch {}
	try {
		child.kill("SIGKILL");
	} catch {}
}
const runCommandProcess = (command, args, options) => {
	return new Promise((resolve) => {
		const env = options.env ?? process.env;
		let child;
		try {
			child = spawn(command, [...args], {
				cwd: options.cwd,
				env,
				stdio: [
					"ignore",
					"pipe",
					"pipe"
				],
				shell: false,
				detached: process.platform !== "win32"
			});
		} catch (error) {
			resolve({
				code: null,
				stdout: "",
				stderr: error instanceof Error ? error.message : String(error)
			});
			return;
		}
		let stdout = "";
		let stderr = "";
		let timedOut = false;
		let aborted = false;
		let settled = false;
		const maxBytes = options.maxOutputBytes;
		const onData = (target, chunk) => {
			if (target === "out" && stdout.length < maxBytes) stdout += chunk.toString("utf8").slice(0, Math.max(0, maxBytes - stdout.length));
			if (target === "err" && stderr.length < maxBytes) stderr += chunk.toString("utf8").slice(0, Math.max(0, maxBytes - stderr.length));
		};
		child.stdout?.on("data", (chunk) => onData("out", chunk));
		child.stderr?.on("data", (chunk) => onData("err", chunk));
		const finish = (code) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			options.signal?.removeEventListener("abort", onAbort);
			resolve({
				code,
				stdout,
				stderr,
				...timedOut ? { timedOut: true } : {},
				...aborted ? { aborted: true } : {}
			});
		};
		const onAbort = () => {
			aborted = true;
			killProcessTree(child);
		};
		const timer = setTimeout(() => {
			timedOut = true;
			killProcessTree(child);
		}, options.timeoutMs);
		timer.unref?.();
		options.signal?.addEventListener("abort", onAbort, { once: true });
		if (options.signal?.aborted) onAbort();
		child.on("error", (error) => {
			if (stderr.length < maxBytes) stderr += error.message;
		});
		child.on("close", (code) => finish(code));
	});
};
function isSafeCommandHint(value) {
	return typeof value === "string" && value.trim() !== "" && !/[\0\r\n]/.test(value) && !value.includes("..") && !/[;&|`$]/.test(value);
}
function pathDirectories(env) {
	const dirs = (env.PATH ?? "").split(delimiter).filter((entry) => entry !== "");
	const execDir = dirname(process.execPath);
	if (!dirs.includes(execDir)) dirs.unshift(execDir);
	return dirs;
}
function findExecutableFile(base) {
	try {
		if (!statSync(base).isFile()) return void 0;
		if (process.platform !== "win32") accessSync(base, constants.X_OK);
		return base;
	} catch {
		return;
	}
}
function resolveInPath(command, env) {
	if (isAbsolute(command) || command.includes("/") || command.includes("\\")) return findExecutableFile(command);
	const names = process.platform === "win32" && !/\.exe$/i.test(command) ? [
		`${command}.cmd`,
		`${command}.exe`,
		`${command}.CMD`,
		command
	] : [command];
	for (const dir of pathDirectories(env)) for (const name of names) {
		const candidate = findExecutableFile(join(dir, name));
		if (candidate !== void 0) return candidate;
	}
}
function invocationForRealPath(realPath, env, extraArgs = []) {
	const lower = realPath.toLowerCase();
	const childEnv = {
		...env,
		PATH: `${dirname(process.execPath)}${delimiter}${env.PATH ?? ""}`
	};
	if (lower.endsWith(".js") || lower.endsWith(".cjs") || lower.endsWith(".mjs")) return {
		command: process.execPath,
		argsPrefix: [realPath, ...extraArgs],
		env: {
			...childEnv,
			ELECTRON_RUN_AS_NODE: "1"
		}
	};
	if (lower.endsWith(".cmd") || lower.endsWith(".bat")) {
		const dir = dirname(realPath);
		const siblings = [
			join(dir, "pnpm.cjs"),
			join(dir, "pnpm.mjs"),
			join(dir, "node_modules", "pnpm", "bin", "pnpm.cjs"),
			join(dir, "node_modules", "pnpm", "dist", "pnpm.cjs"),
			join(dir, "..", "bin", "pnpm.cjs"),
			join(dir, "..", "dist", "pnpm.cjs"),
			join(dir, "..", "node_modules", "pnpm", "bin", "pnpm.cjs"),
			join(dir, "..", "lib", "node_modules", "pnpm", "bin", "pnpm.cjs")
		];
		for (const script of siblings) {
			const found = findExecutableFile(script);
			if (found !== void 0) return {
				command: process.execPath,
				argsPrefix: [found, ...extraArgs],
				env: {
					...childEnv,
					ELECTRON_RUN_AS_NODE: "1"
				}
			};
		}
		return;
	}
	return {
		command: realPath,
		argsPrefix: extraArgs,
		env: childEnv
	};
}
function invocationFromPackageManager(value) {
	if (value === null || typeof value !== "object") return void 0;
	const pm = value;
	if (!isSafeCommandHint(pm.command)) return void 0;
	const command = pm.command;
	const args = Array.isArray(pm.args) && pm.args.every((arg) => typeof arg === "string" && !arg.includes("\0")) ? pm.args : [];
	const baseEnv = pm.env !== null && typeof pm.env === "object" ? {
		...process.env,
		...pm.env
	} : { ...process.env };
	const lower = command.toLowerCase();
	if (lower.endsWith(".js") || lower.endsWith(".cjs") || lower.endsWith(".mjs")) return {
		command: process.execPath,
		argsPrefix: [command, ...args],
		env: {
			...baseEnv,
			ELECTRON_RUN_AS_NODE: "1"
		}
	};
	if (lower.endsWith(".cmd") || lower.endsWith(".bat")) return invocationForRealPath(command, baseEnv, args);
	return {
		command,
		argsPrefix: args,
		env: baseEnv
	};
}
function resolvePnpmInvocation(hintCommand, env = process.env) {
	const fromManager = invocationFromPackageManager(hintCommand);
	if (fromManager !== void 0) return fromManager;
	const candidates = isSafeCommandHint(hintCommand) ? [hintCommand, "pnpm"] : ["pnpm"];
	for (const candidate of candidates) {
		const resolved = resolveInPath(candidate, env);
		if (resolved === void 0) continue;
		let realPath = resolved;
		try {
			realPath = realpathSync(resolved);
		} catch {}
		const invocation = invocationForRealPath(realPath, env);
		if (invocation !== void 0) return invocation;
	}
	return {
		command: "pnpm",
		argsPrefix: [],
		env: { ...env }
	};
}
var UsagePrefetcher = class {
	runCommand;
	now;
	timeoutMs;
	cooldownMs;
	maxOutputBytes;
	options;
	records = /* @__PURE__ */ new Map();
	controllers = /* @__PURE__ */ new Set();
	disposed = false;
	constructor(options = {}) {
		this.options = options;
		this.runCommand = options.runCommand ?? runCommandProcess;
		this.now = options.now ?? Date.now;
		this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
		this.cooldownMs = options.cooldownMs ?? DEFAULT_COOLDOWN_MS;
		this.maxOutputBytes = options.maxOutputBytes ?? DEFAULT_MAX_OUTPUT_BYTES;
	}
	ensure(target, targetVersion, profileDir) {
		if (this.disposed || target === null || targetVersion === null) return { prefetch: "idle" };
		if (!isFamilyUpdatePackage(target) || !isReleaseVersion(targetVersion)) return { prefetch: "idle" };
		const key = `${profileDir ?? ""}|${target}|${targetVersion}`;
		const existing = this.records.get(key);
		if (existing !== void 0) {
			if (existing.state === "ready") return { prefetch: "ready" };
			if (existing.state === "downloading") return { prefetch: "downloading" };
			if (existing.state === "failed" && existing.failedAt !== void 0 && this.now() - existing.failedAt < this.cooldownMs) return {
				prefetch: "failed",
				...existing.error !== void 0 ? { prefetchError: existing.error } : {}
			};
		}
		if (profileDir === void 0 || !isSafeProfileDir(profileDir) || !existsSync(profileDir)) return { prefetch: "idle" };
		this.records.set(key, { state: "downloading" });
		const controller = new AbortController();
		this.controllers.add(controller);
		this.runPrefetch(key, target, targetVersion, profileDir, controller.signal).catch((error) => {
			if (controller.signal.aborted || this.disposed) return;
			this.records.set(key, {
				state: "failed",
				error: error instanceof Error ? error.message : String(error),
				failedAt: this.now()
			});
		}).finally(() => {
			this.controllers.delete(controller);
		});
		return { prefetch: "downloading" };
	}
	dispose() {
		this.disposed = true;
		for (const controller of this.controllers) controller.abort();
		this.controllers.clear();
	}
	async runPrefetch(key, target, targetVersion, profileDir, signal) {
		const hint = this.options.getPnpmHint?.();
		const invocation = this.options.resolveInvocation?.() ?? resolvePnpmInvocation(hint);
		const invoke = (args, timeoutMs) => this.runCommand(invocation.command, [...invocation.argsPrefix, ...args], {
			cwd: profileDir,
			timeoutMs,
			maxOutputBytes: this.maxOutputBytes,
			env: invocation.env,
			signal
		});
		const storeResult = await invoke(["store", "path"], Math.min(this.timeoutMs, STORE_PATH_TIMEOUT_MS));
		if (signal.aborted || this.disposed || storeResult.aborted) {
			this.records.delete(key);
			return;
		}
		const stdoutLines = storeResult.stdout.split(/\r?\n/).map((line) => line.trim());
		let storeDir = "";
		for (let index = stdoutLines.length - 1; index >= 0; index -= 1) if (stdoutLines[index] !== "") {
			storeDir = stdoutLines[index];
			break;
		}
		if (storeResult.code !== 0 || !isAbsolute(storeDir)) throw new Error("pnpm store path failed");
		const addResult = await invoke([
			"store",
			"add",
			"--store-dir",
			storeDir,
			"--ignore-scripts",
			`${target}@${targetVersion}`
		], this.timeoutMs);
		if (signal.aborted || this.disposed || addResult.aborted) {
			this.records.delete(key);
			return;
		}
		if (addResult.code === 0 && !addResult.timedOut) {
			this.records.set(key, { state: "ready" });
			return;
		}
		const detail = (addResult.stderr.trim() || addResult.stdout.trim()).slice(-400);
		this.records.set(key, {
			state: "failed",
			error: addResult.timedOut ? "prefetch timed out" : detail !== "" ? detail : `pnpm store add exited with ${String(addResult.code)}`,
			failedAt: this.now()
		});
	}
};
function isVersionEntry(value) {
	if (value === null || typeof value !== "object") return false;
	const version = value.version;
	return typeof version === "string" && isReleaseVersion(version);
}
function isPrereleaseEntry(entry) {
	return typeof entry.prerelease === "boolean" ? entry.prerelease : entry.version.includes("-");
}
function pickCompatibleVersion(versions, current, allowPrerelease) {
	return versions.find((entry) => {
		if (!isNewerRelease(current, entry.version)) return false;
		if (entry.bundle !== true) return false;
		if (entry.incompatible !== void 0 && entry.incompatible !== null) return false;
		if (!allowPrerelease && isPrereleaseEntry(entry)) return false;
		return true;
	});
}
function requirementText(entry) {
	const requirements = entry?.incompatible?.requirements;
	if (requirements === void 0 || requirements === null || typeof requirements !== "object") return void 0;
	const enginesDsh = requirements["engines.dsh"];
	if (typeof enginesDsh === "string" && enginesDsh.trim() !== "") return enginesDsh.trim();
	const peerDsh = requirements["@deepseek-ai/dsh"];
	if (typeof peerDsh === "string" && peerDsh.trim() !== "") return peerDsh.trim();
	const parts = Object.entries(requirements).filter((pair) => typeof pair[1] === "string" && pair[1].trim() !== "").map(([key, value]) => `${key} ${value}`);
	return parts.length > 0 ? parts.join(", ") : void 0;
}
var UsageUpdateCoordinator = class {
	ctx;
	getManager;
	prefetcher;
	ownsPrefetcher;
	fetchImpl;
	now;
	cacheMs;
	negativeCacheMs;
	options;
	cached;
	pending;
	constructor(options = {}) {
		this.options = options;
		this.ctx = options.ctx;
		this.getManager = options.getManager ?? (() => getNativePluginManager(this.ctx));
		this.ownsPrefetcher = options.prefetcher === void 0;
		this.prefetcher = options.prefetcher ?? new UsagePrefetcher({ getPnpmHint: () => this.pnpmHint() });
		this.fetchImpl = options.fetchImpl ?? fetch;
		this.now = options.now ?? Date.now;
		this.cacheMs = options.cacheMs ?? 36e5;
		this.negativeCacheMs = options.negativeCacheMs ?? 12e4;
	}
	pnpmHint() {
		const manager = this.getManager();
		return manager?.profile?.packageManager ?? manager?.pnpmCommand;
	}
	currentVersion() {
		const source = this.options.current;
		if (typeof source === "string") return source;
		if (typeof source === "function") return source();
		try {
			return installedFamilyVersion();
		} catch {
			return "";
		}
	}
	hostVersion() {
		const source = this.options.hostVersion;
		if (typeof source === "string") return source;
		if (typeof source === "function") return source();
		const profileContext = getService(this.ctx, "profileContext");
		if (profileContext !== null && profileContext !== void 0 && typeof profileContext.runtimeVersion === "string" && isReleaseVersion(profileContext.runtimeVersion)) return profileContext.runtimeVersion;
		return readHostDshVersion();
	}
	profileDir() {
		if (typeof this.options.resolveProfileDir === "function") return this.options.resolveProfileDir();
		if (this.options.profileDir !== void 0) return this.options.profileDir;
		return resolveProfileLocation(this.ctx)?.dir;
	}
	dispose() {
		if (this.ownsPrefetcher) this.prefetcher.dispose();
	}
	async loadPlan(current, profileDir) {
		const manager = this.getManager();
		const carrier = await resolveCarrierPackage(manager, profileDir);
		const hostVersion = this.hostVersion();
		if (carrier === null) return {
			plan: {
				target: null,
				latest: null,
				npmLatest: null
			},
			cacheable: false
		};
		if (manager !== void 0 && typeof manager.listVersions === "function") {
			let listing;
			try {
				listing = await manager.listVersions(carrier);
			} catch {
				return {
					plan: {
						target: carrier,
						latest: null,
						npmLatest: null
					},
					cacheable: false
				};
			}
			if (listing === null || typeof listing !== "object" || listing.status !== "listed") {
				if (listing?.problem === "not-updatable") return {
					plan: {
						target: null,
						latest: null,
						npmLatest: null
					},
					cacheable: false
				};
				return {
					plan: {
						target: carrier,
						latest: null,
						npmLatest: null
					},
					cacheable: false
				};
			}
			const versions = [...Array.isArray(listing.versions) ? listing.versions.filter(isVersionEntry) : []].sort((a, b) => compareReleaseVersions(b.version, a.version) ?? 0);
			const allowPrerelease = current.includes("-");
			const latest = (pickCompatibleVersion(versions, current, allowPrerelease) ?? (allowPrerelease && typeof listing.omitted === "number" && listing.omitted > 0 ? pickCompatibleVersion(versions, current, true) : void 0))?.version ?? null;
			const tagged = versions.find((entry) => Array.isArray(entry.tags) && entry.tags.includes("latest"));
			let npmLatest = null;
			if (tagged !== void 0) npmLatest = tagged.version;
			else if (versions.length === 0) npmLatest = current;
			else npmLatest = (await this.fetchLatest(carrier))?.version ?? versions[0].version;
			const npmEntry = npmLatest !== null ? versions.find((entry) => entry.version === npmLatest) : void 0;
			const requiresDsh = requirementText(npmEntry);
			const registry = typeof listing.registry === "string" || listing.registry === null ? listing.registry : void 0;
			const runtimeFromIncompatible = typeof npmEntry?.incompatible?.runtimeVersion === "string" ? npmEntry.incompatible.runtimeVersion : void 0;
			return {
				plan: {
					target: carrier,
					latest,
					npmLatest,
					...requiresDsh !== void 0 ? { requiresDsh } : {},
					...registry !== void 0 ? { registry } : {},
					...hostVersion === void 0 && runtimeFromIncompatible !== void 0 && isReleaseVersion(runtimeFromIncompatible) ? { hostVersionHint: runtimeFromIncompatible } : {}
				},
				cacheable: true
			};
		}
		const fetched = await this.fetchLatest(carrier);
		if (fetched === void 0) return {
			plan: {
				target: carrier,
				latest: null,
				npmLatest: null
			},
			cacheable: false
		};
		const latest = (fetched.requiresDsh === void 0 || hostVersion !== void 0 && isDshRangeSatisfied(hostVersion, fetched.requiresDsh)) && isNewerRelease(current, fetched.version) ? fetched.version : null;
		const showRequires = fetched.requiresDsh !== void 0 && compareReleaseVersions(fetched.version, latest ?? current) > 0;
		return {
			plan: {
				target: carrier,
				latest,
				npmLatest: fetched.version,
				...showRequires ? { requiresDsh: fetched.requiresDsh } : {}
			},
			cacheable: true
		};
	}
	fetchLatest(packageName) {
		if (this.options.fetchLatest !== void 0) return this.options.fetchLatest(packageName);
		return fetchRegistryLatest(packageName, this.fetchImpl);
	}
	async internalPlan(current, profileDir) {
		if (this.cached !== void 0) {
			const ttl = this.cached.plan.latest === null ? this.negativeCacheMs : this.cacheMs;
			if (this.now() - this.cached.at < ttl) return {
				plan: this.cached.plan,
				cacheable: true
			};
		}
		if (this.pending !== void 0) return this.pending;
		this.pending = this.loadPlan(current, profileDir).then((result) => {
			if (result.cacheable) this.cached = {
				at: this.now(),
				plan: result.plan
			};
			return result;
		}).finally(() => {
			this.pending = void 0;
		});
		return this.pending;
	}
	async getView() {
		const current = this.currentVersion();
		const profileDir = this.profileDir();
		const { plan } = await this.internalPlan(current, profileDir);
		const latest = plan.target !== null && plan.latest !== null && isReleaseVersion(current) && isNewerRelease(current, plan.latest) ? plan.latest : null;
		const hostVersion = this.hostVersion() ?? plan.hostVersionHint;
		let prefetch = { prefetch: "idle" };
		if (plan.target !== null && latest !== null) prefetch = this.prefetcher.ensure(plan.target, latest, profileDir);
		const compareBase = latest ?? (isReleaseVersion(current) ? current : null);
		const showRequires = plan.requiresDsh !== void 0 && plan.npmLatest !== null && compareBase !== null && compareReleaseVersions(compareBase, plan.npmLatest) !== void 0 && compareReleaseVersions(plan.npmLatest, compareBase) > 0;
		return {
			current,
			latest,
			targetVersion: latest,
			target: plan.target,
			npmLatest: plan.npmLatest,
			...showRequires ? { requiresDsh: plan.requiresDsh } : {},
			...hostVersion !== void 0 ? { hostVersion } : {},
			prefetch: prefetch.prefetch,
			...prefetch.prefetchError !== void 0 ? { prefetchError: prefetch.prefetchError } : {}
		};
	}
	async resolveApplyTarget() {
		const current = this.currentVersion();
		const profileDir = this.profileDir();
		const { plan } = await this.internalPlan(current, profileDir);
		const targetVersion = plan.target !== null && plan.latest !== null && isFamilyUpdatePackage(plan.target) && isNewerRelease(current, plan.latest) ? plan.latest : null;
		return {
			target: plan.target,
			targetVersion,
			...plan.registry !== void 0 ? { registry: plan.registry } : {}
		};
	}
};
//#endregion
//#region src/core/update-notes.ts
const CATEGORY_DEFS = [
	{
		key: "features",
		zh: "新功能",
		en: "New features",
		aliases: [
			"features",
			"feature",
			"new features",
			"new feature",
			"功能",
			"新功能",
			"新特性",
			"特性",
			"新增功能"
		]
	},
	{
		key: "improvements",
		zh: "改进",
		en: "Improvements",
		aliases: [
			"improvements",
			"improvement",
			"enhancements",
			"enhancement",
			"改进",
			"优化",
			"体验优化",
			"改進"
		]
	},
	{
		key: "performance",
		zh: "性能",
		en: "Performance",
		aliases: [
			"performance improvements",
			"performance",
			"性能",
			"性能改进",
			"性能优化",
			"效能改進"
		]
	},
	{
		key: "bug-fixes",
		zh: "错误修复",
		en: "Bug fixes",
		aliases: [
			"bug fixes",
			"bug fix",
			"bugfixes",
			"fixes",
			"错误修复",
			"缺陷修复",
			"bug 修复",
			"bug修复",
			"问题修复",
			"修复",
			"錯誤修正",
			"錯誤修復"
		]
	},
	{
		key: "security",
		zh: "安全",
		en: "Security",
		aliases: [
			"security",
			"安全",
			"安全性"
		]
	},
	{
		key: "removed",
		zh: "移除",
		en: "Removed",
		aliases: [
			"removed",
			"removals",
			"removal",
			"移除"
		]
	},
	{
		key: "provider-changes",
		zh: "供应商变更",
		en: "Provider changes",
		aliases: [
			"provider changes",
			"提供商变更",
			"供应商变更",
			"供應商變更"
		]
	},
	{
		key: "changes",
		zh: "更新",
		en: "Changes",
		aliases: [
			"changes",
			"更新",
			"变更",
			"變更"
		]
	},
	{
		key: "documentation",
		zh: "文档",
		en: "Documentation",
		aliases: [
			"documentation",
			"docs",
			"文档"
		]
	},
	{
		key: "other",
		zh: "其他",
		en: "Other",
		aliases: [
			"other",
			"other changes",
			"其他",
			"其他变更",
			"其他改动",
			"其它变更"
		]
	}
];
const CATEGORY_BY_ALIAS = /* @__PURE__ */ new Map();
CATEGORY_DEFS.forEach((def, rank) => {
	for (const alias of def.aliases) CATEGORY_BY_ALIAS.set(alias, {
		def,
		rank
	});
});
const AREA_DEFS = [
	{
		key: "routing",
		aliases: [
			"routing",
			"route",
			"路由"
		]
	},
	{
		key: "agents",
		aliases: [
			"agents",
			"agent",
			"子 agent",
			"子代理"
		]
	},
	{
		key: "providers",
		aliases: [
			"providers",
			"provider",
			"供应商",
			"提供商"
		]
	},
	{
		key: "plugins",
		aliases: [
			"plugins",
			"plugin",
			"插件"
		]
	},
	{
		key: "usage",
		aliases: ["usage", "用量"]
	},
	{
		key: "sessions",
		aliases: [
			"sessions",
			"session",
			"会话",
			"會話"
		]
	},
	{
		key: "library",
		aliases: [
			"library",
			"资源库",
			"資源庫"
		]
	},
	{
		key: "masking",
		aliases: [
			"masking",
			"脱敏",
			"脫敏"
		]
	},
	{
		key: "artifacts",
		aliases: ["artifacts", "artifact"]
	},
	{
		key: "settings",
		aliases: [
			"settings",
			"setting",
			"设置",
			"設置"
		]
	},
	{
		key: "interface",
		aliases: [
			"interface",
			"ui",
			"界面",
			"介面"
		]
	},
	{
		key: "other",
		aliases: [
			"other",
			"其他",
			"其它"
		]
	}
];
const NOTE_AREA_ORDER = AREA_DEFS.map((def) => def.key);
const AREA_KEY_BY_ALIAS = /* @__PURE__ */ new Map();
for (const def of AREA_DEFS) for (const alias of def.aliases) AREA_KEY_BY_ALIAS.set(alias, def.key);
function normalizeHeading(raw) {
	return raw.replace(/#+\s*$/, "").replace(/[:：]\s*$/, "").trim().replace(/\s+/g, " ").toLowerCase();
}
function canonicalNoteCategory(heading, side = "zh") {
	const normalized = normalizeHeading(heading);
	const candidates = [normalized, ...normalized.split(/\s+\/\s+/).map((part) => part.trim())];
	for (const candidate of candidates) {
		const hit = CATEGORY_BY_ALIAS.get(candidate);
		if (hit !== void 0) return {
			key: hit.def.key,
			title: side === "zh" ? hit.def.zh : hit.def.en,
			rank: hit.rank
		};
	}
	const display = heading.replace(/#+\s*$/, "").replace(/\s+/g, " ").trim();
	return {
		key: "custom:" + normalized,
		title: display,
		rank: CATEGORY_DEFS.length
	};
}
function noteAreaKey(heading) {
	const normalized = normalizeHeading(heading);
	const candidates = [normalized, ...normalized.split(/\s+\/\s+/).map((part) => part.trim())];
	for (const candidate of candidates) {
		const hit = AREA_KEY_BY_ALIAS.get(candidate);
		if (hit !== void 0) return hit;
	}
	return "";
}
function cleanUpdateNoteText(raw) {
	return raw.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/<[^>]+>/g, "").replace(/\*\*/g, "").replace(/__(.+?)__/g, "$1").replace(/`+/g, "").replace(/\s+/g, " ").trim();
}
function tableCells(line) {
	const s = line.trim();
	const cells = [];
	let cur = "";
	for (let k = 0; k < s.length; k++) if (s[k] === "\\" && s[k + 1] === "|") cur += s[++k];
	else if (s[k] !== "|") cur += s[k];
	else if (k > 0) {
		cells.push(cur.trim());
		cur = "";
	}
	if (cur.trim() || !s.endsWith("|") || s.endsWith("\\|")) cells.push(cur.trim());
	return cells;
}
function tableAt(lines, index) {
	const head = lines[index];
	const delim = lines[index + 1];
	if (head === void 0 || delim === void 0 || !head.includes("|") || !delim.includes("|")) return void 0;
	const cols = tableCells(head);
	const marks = tableCells(delim);
	if (cols.length === 0 || cols.length !== marks.length || !marks.every((mark) => /^:?-+:?$/.test(mark))) return void 0;
	const align = marks.map((mark) => mark.endsWith(":") ? mark.startsWith(":") ? "center" : "right" : mark.startsWith(":") ? "left" : "");
	const rows = [];
	let end = index + 2;
	for (; end < lines.length; end++) {
		const line = lines[end];
		if (!line.trim() || /^\s{0,3}(#{1,6}\s|[-*+]\s|>|`{3}|~~~)/.test(line)) break;
		if (!line.includes("|")) break;
		const cells = tableCells(line).slice(0, cols.length).map((cell) => cleanUpdateNoteText(cell));
		while (cells.length < cols.length) cells.push("");
		rows.push(cells);
	}
	if (rows.length === 0) return void 0;
	return {
		table: {
			align,
			headers: cols.map((col) => cleanUpdateNoteText(col)),
			rows
		},
		end
	};
}
function isEndMarker(line) {
	return /^(?:-{3,}|\*{3,}|_{3,})$/.test(line) || /^<\/?(?:details|summary)\b/i.test(line) || /^generated automatically\b/i.test(line);
}
function isHtmlTagLine(line) {
	return /^<\/?[a-zA-Z][^>]*>$/.test(line);
}
function parseLangSection(lines, side) {
	const byKey = /* @__PURE__ */ new Map();
	const catOrder = [];
	const notices = [];
	let inFence = false;
	let sectionClosed = false;
	let current = null;
	let area;
	const cursor = {
		current: null,
		lead: null
	};
	let quoteLines = [];
	const openCategory = (headingText) => {
		const cat = canonicalNoteCategory(headingText, side);
		let target = byKey.get(cat.key);
		if (target === void 0) {
			target = {
				key: cat.key,
				title: cat.title,
				rank: cat.rank,
				items: []
			};
			byKey.set(cat.key, target);
			catOrder.push(cat.key);
		}
		current = target;
		sectionClosed = false;
		area = void 0;
		cursor.current = null;
		cursor.lead = null;
	};
	const pushItem = (entry) => {
		if (current === null) return;
		const cleanedText = cleanUpdateNoteText(entry.text);
		if (cleanedText === "" && entry.table === void 0) return;
		if (cleanedText !== "" && current.items.some((item) => item.text === cleanedText && item.area === entry.area)) {
			const existing = current.items.find((item) => item.text === cleanedText && item.area === entry.area);
			if (entry.table !== void 0 && existing.table === void 0) existing.table = entry.table;
			cursor.current = existing;
			cursor.lead = entry.table !== void 0 ? null : existing;
			return;
		}
		entry.text = cleanedText;
		current.items.push(entry);
		cursor.current = entry;
	};
	const flushQuote = () => {
		if (quoteLines.length > 0) {
			const cleaned = cleanUpdateNoteText(quoteLines.join(" "));
			if (cleaned !== "") notices.push(cleaned);
		}
		quoteLines = [];
	};
	for (let i = 0; i < lines.length; i++) {
		const rawLine = lines[i];
		const line = rawLine.trim();
		if (/^(?:`{3}|~~~)/.test(line)) {
			if (!inFence) inFence = true;
			else inFence = false;
			cursor.current = null;
			cursor.lead = null;
			continue;
		}
		if (inFence) continue;
		const heading = /^(#{1,6})[ \t]+(.+?)\s*#*$/.exec(line);
		if (heading !== null) {
			flushQuote();
			cursor.current = null;
			cursor.lead = null;
			const level = heading[1].length;
			const text = heading[2];
			if (level === 1) continue;
			if (level === 2 || current === null) {
				openCategory(text);
				continue;
			}
			const areaKey = noteAreaKey(text);
			if (areaKey !== "") {
				area = areaKey === "other" ? void 0 : areaKey;
				continue;
			}
			openCategory(text);
			continue;
		}
		if (isEndMarker(line)) {
			sectionClosed = true;
			cursor.current = null;
			cursor.lead = null;
			continue;
		}
		if (sectionClosed) continue;
		if (current === null) {
			const quote = /^>[ \t]?(.*)$/.exec(line);
			if (quote !== null) {
				const inner = quote[1].trim();
				if (inner === "") flushQuote();
				else quoteLines.push(inner);
			} else flushQuote();
			continue;
		}
		const tb = tableAt(lines, i);
		if (tb !== void 0) {
			const entryArea = area;
			if (cursor.lead !== null && cursor.lead.table === void 0 && !cursor.lead.tableAlone) cursor.lead.table = tb.table;
			else pushItem({
				...entryArea !== void 0 ? { area: entryArea } : {},
				text: "",
				table: tb.table,
				tableAlone: true
			});
			cursor.current = null;
			cursor.lead = null;
			i = tb.end - 1;
			continue;
		}
		const bullet = /^[-*+][ \t]+(.*)$/.exec(rawLine.trimStart());
		if (bullet !== null) {
			pushItem({
				...area !== void 0 ? { area } : {},
				text: bullet[1]
			});
			cursor.lead = null;
			continue;
		}
		if (line === "" || isHtmlTagLine(line) || line.startsWith(">")) {
			cursor.current = null;
			if (line !== "") cursor.lead = null;
			continue;
		}
		if (cursor.current !== null && /^\s{2,}\S/.test(rawLine) && cursor.current.tableAlone !== true) {
			cursor.current.text = cleanUpdateNoteText(cursor.current.text + " " + line);
			cursor.lead = null;
			continue;
		}
		pushItem({
			...area !== void 0 ? { area } : {},
			text: line
		});
		cursor.lead = cursor.current;
	}
	flushQuote();
	return {
		categories: catOrder.map((key) => byKey.get(key)),
		notices
	};
}
function mergeLangSections(zhSec, enSec, version, acc, orderCounter, seenPerCat) {
	const enKnown = new Map(enSec.categories.filter((cat) => !cat.key.startsWith("custom:")).map((cat) => [cat.key, cat]));
	const enCustom = enSec.categories.filter((cat) => cat.key.startsWith("custom:"));
	const usedEnKnown = /* @__PURE__ */ new Set();
	const usedEnCustom = /* @__PURE__ */ new Set();
	const pairs = [];
	let customCursor = 0;
	for (const zc of zhSec.categories) {
		if (zc.key.startsWith("custom:")) {
			let idx = enCustom.findIndex((cat, i) => !usedEnCustom.has(i) && cat.key === zc.key);
			if (idx < 0) {
				while (customCursor < enCustom.length && usedEnCustom.has(customCursor)) customCursor++;
				idx = customCursor < enCustom.length ? customCursor : -1;
			}
			if (idx >= 0) {
				usedEnCustom.add(idx);
				pairs.push({
					key: zc.key,
					zc,
					ec: enCustom[idx]
				});
			} else pairs.push({
				key: zc.key,
				zc
			});
			continue;
		}
		const ec = enKnown.get(zc.key);
		if (ec !== void 0) usedEnKnown.add(ec.key);
		pairs.push({
			key: zc.key,
			zc,
			...ec !== void 0 ? { ec } : {}
		});
	}
	for (const ec of enSec.categories) {
		if (ec.key.startsWith("custom:")) continue;
		if (!usedEnKnown.has(ec.key)) pairs.push({
			key: ec.key,
			ec
		});
	}
	enCustom.forEach((ec, i) => {
		if (!usedEnCustom.has(i)) pairs.push({
			key: ec.key,
			ec
		});
	});
	let itemCount = 0;
	for (const pair of pairs) {
		const { key, zc, ec } = pair;
		let builder = acc.get(key);
		if (builder === void 0) {
			builder = {
				key,
				zhTitle: zc?.title ?? ec?.title ?? "",
				enTitle: ec?.title ?? zc?.title ?? "",
				rank: (zc ?? ec).rank,
				firstSeen: orderCounter.value++,
				items: []
			};
			acc.set(key, builder);
		} else {
			if (zc !== void 0 && builder.zhTitle === "") builder.zhTitle = zc.title;
			if (ec !== void 0 && builder.enTitle !== "" && builder.enTitle === builder.zhTitle && ec.title !== "") builder.enTitle = ec.title;
		}
		let seen = seenPerCat.get(key);
		if (seen === void 0) {
			seen = /* @__PURE__ */ new Set();
			seenPerCat.set(key, seen);
		}
		const zAreas = /* @__PURE__ */ new Map();
		const eAreas = /* @__PURE__ */ new Map();
		for (const item of zc?.items ?? []) {
			const ag = item.area ?? "other";
			if (!zAreas.has(ag)) zAreas.set(ag, []);
			zAreas.get(ag).push(item);
		}
		for (const item of ec?.items ?? []) {
			const ag = item.area ?? "other";
			if (!eAreas.has(ag)) eAreas.set(ag, []);
			eAreas.get(ag).push(item);
		}
		for (const areaGroup of NOTE_AREA_ORDER) {
			const zl = zAreas.get(areaGroup) ?? [];
			const el = eAreas.get(areaGroup) ?? [];
			if (zl.length === 0 && el.length === 0) continue;
			const length = Math.max(zl.length, el.length);
			for (let index = 0; index < length; index++) {
				const z = zl[index];
				const e = el[index];
				const zText = z?.text ?? "";
				const eText = e?.text ?? "";
				const zh = zText !== "" ? zText : eText;
				const en = eText !== "" ? eText : zText;
				const hasTable = z?.table !== void 0 || e?.table !== void 0;
				if (zh === "" && !hasTable) continue;
				const dedupeKey = areaGroup + "|" + (zh !== "" ? zh : "table:" + (z?.table?.headers.join("|") ?? e?.table?.headers.join("|") ?? String(index)));
				if (seen.has(dedupeKey)) continue;
				seen.add(dedupeKey);
				const zt = z?.table;
				const et = e?.table;
				const tableSideZh = zt ?? et;
				const tableSideEn = et ?? zt;
				builder.items.push({
					version,
					zh,
					en,
					...areaGroup !== "other" ? { area: areaGroup } : {},
					...tableSideZh !== void 0 && tableSideEn !== void 0 ? { table: {
						align: tableSideZh.align,
						zh: {
							headers: tableSideZh.headers,
							rows: tableSideZh.rows
						},
						en: {
							headers: tableSideEn.headers,
							rows: tableSideEn.rows
						}
					} } : {},
					...(z?.tableAlone ?? e?.tableAlone) === true ? { tableAlone: true } : {}
				});
				itemCount++;
			}
		}
	}
	const notices = zhSec.notices.length > 0 ? zhSec.notices : enSec.notices;
	return {
		itemCount,
		notices
	};
}
function splitReleaseLanguages(markdown) {
	const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
	const summaryIndex = lines.findIndex((line) => /^\s*<summary>\s*English\s*<\/summary>\s*$/i.test(line));
	if (summaryIndex >= 0) return {
		zhLines: lines.slice(0, summaryIndex),
		enLines: lines.slice(summaryIndex + 1)
	};
	return {
		zhLines: lines,
		enLines: lines
	};
}
function sortCategories(acc) {
	return [...acc.values()].filter((cat) => cat.items.length > 0).sort((a, b) => a.rank - b.rank || a.firstSeen - b.firstSeen).map((cat) => ({
		key: cat.key,
		zhTitle: cat.zhTitle,
		enTitle: cat.enTitle || cat.zhTitle,
		items: cat.items
	}));
}
function inReleaseInterval(current, latest, version) {
	if (!isReleaseVersion(version)) return false;
	const lower = compareReleaseVersions(current, version);
	const upper = compareReleaseVersions(version, latest);
	return lower !== void 0 && upper !== void 0 && lower < 0 && upper <= 0;
}
function buildAggregatedUpdateNotes(input) {
	const maxVersions = input.maxVersions ?? 30;
	const maxPerCategory = input.maxPerBucket ?? 200;
	if (input.latest === null || compareReleaseVersions(input.current, input.latest) === void 0 || compareReleaseVersions(input.current, input.latest) >= 0) return {
		current: input.current,
		latest: input.latest,
		categories: [],
		notices: [],
		missing: [],
		truncated: false,
		versionCount: 0,
		versionFrom: input.current
	};
	const latest = input.latest;
	const versionSet = /* @__PURE__ */ new Set();
	for (const version of [...input.expectedVersions ?? [], ...input.notes.map((note) => note.version)]) if (inReleaseInterval(input.current, latest, version)) versionSet.add(version);
	const allVersions = [...versionSet].sort((a, b) => compareReleaseVersions(b, a) ?? 0);
	let truncated = allVersions.length > maxVersions;
	const versions = allVersions.slice(0, maxVersions);
	const markdownByVersion = /* @__PURE__ */ new Map();
	for (const note of input.notes) if (!markdownByVersion.has(note.version) && note.markdown.trim() !== "") markdownByVersion.set(note.version, note.markdown);
	const missing = [];
	const notices = [];
	const acc = /* @__PURE__ */ new Map();
	const seen = /* @__PURE__ */ new Map();
	const counter = { value: 0 };
	for (const version of versions) {
		const markdown = markdownByVersion.get(version);
		if (markdown === void 0) {
			missing.push(version);
			continue;
		}
		const { zhLines, enLines } = splitReleaseLanguages(markdown);
		const zhSec = parseLangSection(zhLines, "zh");
		const enSec = parseLangSection(enLines, "en");
		const noticeTexts = zhSec.notices.length > 0 ? zhSec.notices : enSec.notices;
		const cappedPerCatAcc = /* @__PURE__ */ new Map();
		if (mergeLangSections(zhSec, enSec, version, cappedPerCatAcc, { value: 0 }, /* @__PURE__ */ new Map()).itemCount === 0 && noticeTexts.length === 0) {
			missing.push(version);
			continue;
		}
		for (const [key, cat] of cappedPerCatAcc) {
			let target = acc.get(key);
			if (target === void 0) {
				target = {
					key,
					zhTitle: cat.zhTitle,
					enTitle: cat.enTitle,
					rank: cat.rank,
					firstSeen: counter.value++,
					items: []
				};
				acc.set(key, target);
			}
			let seenCat = seen.get(key);
			if (seenCat === void 0) {
				seenCat = /* @__PURE__ */ new Set();
				seen.set(key, seenCat);
			}
			for (const item of cat.items) {
				const dedupe = (item.area ?? "") + "|" + (item.zh !== "" ? item.zh : "table:" + (item.table?.zh.headers.join("|") ?? ""));
				if (seenCat.has(dedupe)) continue;
				if (target.items.length >= maxPerCategory) {
					truncated = true;
					break;
				}
				seenCat.add(dedupe);
				target.items.push(item);
			}
		}
		for (const text of noticeTexts) if (notices.length < 60) notices.push({
			version,
			text
		});
		else truncated = true;
	}
	const categories = sortCategories(acc);
	return {
		current: input.current,
		latest,
		categories,
		notices,
		missing,
		truncated,
		versionCount: allVersions.length,
		versionFrom: versions[versions.length - 1] ?? input.current
	};
}
//#endregion
//#region src/host/update-notes.ts
const GITHUB_RELEASES_NOTES_URL = "https://api.github.com/repos/Fish-under-sea/dsh-fish/releases?per_page=50";
const NPM_PACKUMENT_URL = "https://registry.npmjs.org/@fish-under-sea%2Fdsh-fish";
const JSDELIVR_RELEASE_NOTE_BASE = "https://cdn.jsdelivr.net/gh/Fish-under-sea/dsh-fish@main/docs/release-notes/";
const RAW_RELEASE_NOTE_BASE = "https://raw.githubusercontent.com/Fish-under-sea/dsh-fish/main/docs/release-notes/";
const NOTES_TIMEOUT_MS = 8e3;
const GITHUB_MAX_BYTES = 8 * 1024 * 1024;
const PACKUMENT_MAX_BYTES = 8 * 1024 * 1024;
const NOTE_FILE_MAX_BYTES = 256 * 1024;
const MAX_FALLBACK_VERSIONS = 30;
const FETCH_CONCURRENCY = 4;
async function discardBody(response) {
	if (response.body !== null) await response.body.cancel().catch(() => {});
}
async function readBoundedText(response, maxBytes) {
	const contentLength = Number(response.headers.get("content-length") ?? "0");
	if (!response.ok || Number.isFinite(contentLength) && contentLength > maxBytes) {
		await discardBody(response);
		return;
	}
	if (response.body === null) return void 0;
	const reader = response.body.getReader();
	const decoder = new TextDecoder();
	let bytes = 0;
	let text = "";
	try {
		for (;;) {
			const { done, value } = await reader.read();
			if (done) break;
			bytes += value.byteLength;
			if (bytes > maxBytes) {
				await reader.cancel().catch(() => {});
				return;
			}
			text += decoder.decode(value, { stream: true });
		}
		text += decoder.decode();
		return text;
	} catch {
		await reader.cancel().catch(() => {});
		return;
	}
}
function sortedDescending(versions) {
	return [...new Set(versions)].sort((a, b) => compareReleaseVersions(b, a) ?? 0);
}
function createUsageReleaseNotesLoader(options = {}) {
	const fetchImpl = options.fetchImpl ?? fetch;
	const now = options.now ?? Date.now;
	const cacheMs = options.cacheMs ?? 18e5;
	const cache = /* @__PURE__ */ new Map();
	const inflight = /* @__PURE__ */ new Map();
	const fetchText = async (url, headers, maxBytes) => {
		try {
			return await readBoundedText(await fetchImpl(url, withIdentityEncoding({
				headers,
				cache: "no-store",
				signal: AbortSignal.timeout(NOTES_TIMEOUT_MS)
			})), maxBytes);
		} catch {
			return;
		}
	};
	const fromGithub = async (current, latest) => {
		const text = await fetchText(GITHUB_RELEASES_NOTES_URL, {
			"user-agent": "dsh-usage",
			accept: "application/vnd.github+json"
		}, GITHUB_MAX_BYTES);
		if (text === void 0) return void 0;
		let parsed;
		try {
			parsed = JSON.parse(text);
		} catch {
			return;
		}
		if (!Array.isArray(parsed)) return void 0;
		const inRangeTags = [];
		const bodyByVersion = /* @__PURE__ */ new Map();
		for (const item of parsed) {
			if (item === null || typeof item !== "object") continue;
			const release = item;
			if (release.draft === true || typeof release.tag_name !== "string") continue;
			const version = release.tag_name.startsWith("v") ? release.tag_name.slice(1) : release.tag_name;
			if (!isReleaseVersion(version) || !inReleaseInterval(current, latest, version)) continue;
			inRangeTags.push(version);
			if (typeof release.body === "string" && release.body.trim() !== "") bodyByVersion.set(version, release.body);
		}
		const notes = sortedDescending(inRangeTags).filter((version) => bodyByVersion.has(version)).map((version) => ({
			version,
			markdown: bodyByVersion.get(version)
		}));
		if (notes.length === 0) return void 0;
		return {
			notes,
			expectedVersions: sortedDescending([...inRangeTags, latest])
		};
	};
	const fetchNoteFile = async (version) => {
		const fileName = `v${version}.md`;
		const cdn = await fetchText(`${JSDELIVR_RELEASE_NOTE_BASE}${fileName}`, { accept: "text/plain, text/markdown, */*" }, NOTE_FILE_MAX_BYTES);
		if (cdn !== void 0 && cdn.trim() !== "") return {
			version,
			markdown: cdn
		};
		const raw = await fetchText(`${RAW_RELEASE_NOTE_BASE}${fileName}`, { accept: "text/plain, text/markdown, */*" }, NOTE_FILE_MAX_BYTES);
		if (raw !== void 0 && raw.trim() !== "") return {
			version,
			markdown: raw
		};
	};
	const fromFallback = async (current, latest) => {
		const packText = await fetchText(NPM_PACKUMENT_URL, { accept: "application/vnd.npm.install-v1+json" }, PACKUMENT_MAX_BYTES);
		let versionsInRange;
		if (packText !== void 0) try {
			const pack = JSON.parse(packText);
			if (pack !== null && typeof pack === "object" && pack.versions !== null && typeof pack.versions === "object") versionsInRange = Object.keys(pack.versions).filter((version) => inReleaseInterval(current, latest, version));
		} catch {}
		const expectedVersions = versionsInRange !== void 0 ? sortedDescending([...versionsInRange, latest]).slice(0, MAX_FALLBACK_VERSIONS) : [latest];
		const results = /* @__PURE__ */ new Map();
		let cursor = 0;
		const workers = Array.from({ length: Math.min(FETCH_CONCURRENCY, expectedVersions.length) }, async () => {
			for (;;) {
				const index = cursor;
				cursor += 1;
				const version = expectedVersions[index];
				if (version === void 0) return;
				const note = await fetchNoteFile(version);
				if (note !== void 0) results.set(version, note);
			}
		});
		await Promise.all(workers);
		const notes = expectedVersions.filter((version) => results.has(version)).map((version) => results.get(version));
		if (notes.length === 0) return void 0;
		return {
			notes,
			expectedVersions
		};
	};
	return async (current, latest) => {
		if (latest === null || !isReleaseVersion(current) || !isReleaseVersion(latest) || (compareReleaseVersions(current, latest) ?? 0) >= 0) return {
			ok: true,
			...buildAggregatedUpdateNotes({
				current,
				latest,
				notes: []
			})
		};
		const key = `${current}->${latest}`;
		const hit = cache.get(key);
		if (hit !== void 0 && now() - hit.at < cacheMs) return hit.value;
		const existing = inflight.get(key);
		if (existing !== void 0) return existing;
		const run = (async () => {
			const data = await fromGithub(current, latest) ?? await fromFallback(current, latest);
			if (data === void 0) return {
				ok: false,
				error: "release notes are temporarily unavailable from all sources"
			};
			return {
				ok: true,
				...buildAggregatedUpdateNotes({
					current,
					latest,
					notes: data.notes,
					expectedVersions: data.expectedVersions,
					maxVersions: MAX_FALLBACK_VERSIONS
				})
			};
		})();
		inflight.set(key, run);
		try {
			const result = await run;
			if (result.ok) cache.set(key, {
				at: now(),
				value: result
			});
			return result;
		} finally {
			if (inflight.get(key) === run) inflight.delete(key);
		}
	};
}
//#endregion
//#region src/host/update-runner.ts
const SHARED_KEY = Symbol.for("dsh-web.usage-update-runner-state");
function sharedState() {
	const root = globalThis;
	if (root[SHARED_KEY] === void 0) root[SHARED_KEY] = {
		records: /* @__PURE__ */ new Map(),
		recordFiles: /* @__PURE__ */ new Map(),
		runningLoops: /* @__PURE__ */ new Set(),
		lastStatusCheck: /* @__PURE__ */ new Map(),
		unavailableSince: /* @__PURE__ */ new Map(),
		startChains: /* @__PURE__ */ new Map(),
		tmpCounter: 0
	};
	const state = root[SHARED_KEY];
	if (state.startChains === void 0) state.startChains = /* @__PURE__ */ new Map();
	if (state.unavailableSince === void 0) state.unavailableSince = /* @__PURE__ */ new Map();
	if (state.recordFiles === void 0) state.recordFiles = /* @__PURE__ */ new Map();
	return state;
}
const DEFAULT_POLL_MS = 1500;
const GATEWAY_TIMEOUT_MS = 5e3;
const GATEWAY_UNAVAILABLE_DONE_MS = 5e3;
function messageOf(error) {
	return error instanceof Error ? error.message : String(error);
}
function publicJob(record) {
	const job = {
		id: record.id,
		phase: record.phase,
		target: record.target,
		targetVersion: record.targetVersion
	};
	if (record.landed !== void 0) job.landed = record.landed;
	if (record.restartRequired !== void 0) job.restartRequired = record.restartRequired;
	if (record.error !== void 0) job.error = record.error;
	if (record.warning !== void 0) job.warning = record.warning;
	return job;
}
function validPersistedJob(value) {
	if (value === null || typeof value !== "object") return false;
	const record = value;
	return typeof record.id === "string" && (record.phase === "running" || record.phase === "done" || record.phase === "error") && typeof record.target === "string" && typeof record.targetVersion === "string" && typeof record.startedAt === "number";
}
function refusalCode(result) {
	if (result?.application !== "failed") return void 0;
	return typeof result.error?.code === "string" && result.error.code !== "" ? result.error.code : void 0;
}
function failureText(result, step) {
	if (result?.application === "cancelled") return "本次更新已取消";
	const error = result?.error;
	const diagnostic = typeof error?.diagnostic === "string" ? error.diagnostic.trim() : "";
	const code = typeof error?.code === "string" ? error.code : "";
	const incompatible = Array.isArray(error?.incompatible) ? error.incompatible : [];
	let detail = diagnostic;
	if (detail === "" && incompatible.length > 0) detail = incompatible.map((item) => {
		if (item === null || typeof item !== "object") return "不兼容依赖";
		const row = item;
		return `${String(row.name ?? "")}@${String(row.version ?? "")}`;
	}).join("、");
	if (detail === "" && code !== "") detail = `官方插件管理器拒绝执行（${code}）`;
	if (detail === "") detail = "官方插件管理器报告更新失败";
	return (typeof step === "string" ? {
		check: "检查目标版本时被拒：",
		remove: "移除旧版本时被拒：",
		install: "安装新版本时失败："
	}[step] ?? "" : "") + detail;
}
function restoreNote(restore) {
	if (restore === void 0 || restore === null) return "";
	if (restore.application === "failed" || restore.application === "cancelled") return "；自动回滚旧版本也失败";
	if (restore.application === "restart-required") return "；已回滚旧版本文件，需重启 DSH 后生效";
	return "；已恢复旧版本";
}
function restartRequiredFromResult(result) {
	if (result?.application === "restart-required") return true;
	return result?.application !== "applied" && result?.restartReason !== void 0 && result?.restartReason !== null && result?.restartReason !== "";
}
function gatewayJobRestartRequired(job) {
	const raw = job.restartRequired;
	if (Array.isArray(raw)) return raw.length > 0;
	return raw === true;
}
function portFromHostHeader(host) {
	if (typeof host !== "string" || host === "" || /[\s@/\\?#]/.test(host)) return void 0;
	try {
		const url = new URL("http://" + host);
		if (url.port === "") return void 0;
		const port = Number(url.port);
		return Number.isInteger(port) && port >= 1 && port <= 65535 ? port : void 0;
	} catch {
		return;
	}
}
function gatewayRequestHeaders(req, port) {
	const hostHeader = `127.0.0.1:${port}`;
	const headers = {
		host: hostHeader,
		origin: `http://${hostHeader}`
	};
	const cookie = req.headers.cookie;
	if (typeof cookie === "string" && cookie !== "") headers.cookie = cookie;
	const authorization = req.headers.authorization;
	if (typeof authorization === "string" && authorization !== "") headers.authorization = authorization;
	return headers;
}
var UsageUpdateRunner = class {
	options;
	stateFile;
	now;
	sleep;
	pollIntervalMs;
	timeoutMs;
	fetchImpl;
	constructor(options = {}) {
		this.options = options;
		this.stateFile = options.stateFile ?? join(resolveDshHome(), "dsh-usage", "update-job.json");
		this.now = options.now ?? Date.now;
		this.sleep = options.sleep ?? ((ms) => new Promise((resolve) => {
			setTimeout(resolve, ms);
		}));
		this.pollIntervalMs = options.pollIntervalMs ?? DEFAULT_POLL_MS;
		this.timeoutMs = options.timeoutMs ?? 48e4;
		this.fetchImpl = options.fetchImpl ?? fetch;
	}
	shared() {
		return sharedState();
	}
	getManager() {
		if (this.options.getManager !== void 0) return this.options.getManager();
		return getNativePluginManager(this.options.ctx);
	}
	profileDir(record) {
		const source = this.options.profileDir;
		return (typeof source === "function" ? source() : source) ?? record?.profileDir ?? resolveProfileLocation(this.options.ctx)?.dir;
	}
	installedVersion(target, profileDir) {
		if (this.options.readInstalledVersion !== void 0) return this.options.readInstalledVersion(target, profileDir);
		return installedVersionOnDisk(profileDir, target);
	}
	familyVersion() {
		try {
			return this.options.readFamilyVersion !== void 0 ? this.options.readFamilyVersion() : installedFamilyVersion();
		} catch {
			return;
		}
	}
	isLanded(record) {
		const profileDir = this.profileDir(record);
		const onDisk = this.installedVersion(record.target, profileDir);
		if (onDisk !== void 0) return onDisk === record.targetVersion;
		return this.familyVersion() === record.targetVersion;
	}
	loopKeyOf(record) {
		return `${this.stateFile}:${record.id}`;
	}
	diskLandedWithDependency(record) {
		if (this.installedVersion(record.target, this.profileDir(record)) !== record.targetVersion) return false;
		const manifest = readProfileManifestSafe(this.profileDir(record));
		if (Object.keys(manifest.dependencies).length > 0 && manifest.dependencies[record.target] === void 0) return false;
		return true;
	}
	resolveRestartRequired(record, officialRequired) {
		if (officialRequired === true || record.restartRequired === true) return true;
		return this.familyVersion() !== record.targetVersion;
	}
	isActiveRecord(record) {
		return record.phase === "running" || record.phase === "done" && record.restartRequired === true && this.familyVersion() !== record.targetVersion;
	}
	isRecordRunning(id) {
		return this.findRecord(id)?.phase === "running";
	}
	recoveryCommand(record, version) {
		const profileDir = this.profileDir(record);
		const base = profileDir !== void 0 ? basename(profileDir) : "web";
		const profileName = isSafeProfileName(base) ? base : "web";
		const versionSpec = version !== void 0 && isReleaseVersion(version) ? version : "<version>";
		return `dsh plugin --profile ${profileName} add ${record.target}@${versionSpec} --registry=https://registry.npmjs.org`;
	}
	withStartLock(fn) {
		const shared = this.shared();
		const run = (shared.startChains.get(this.stateFile) ?? Promise.resolve()).then(fn);
		const tracked = run.then(() => void 0, () => void 0);
		shared.startChains.set(this.stateFile, tracked);
		tracked.then(() => {
			if (shared.startChains.get(this.stateFile) === tracked) shared.startChains.delete(this.stateFile);
		});
		return run;
	}
	readPersistedFromDisk() {
		try {
			const parsed = JSON.parse(readFileSync(this.stateFile, "utf8"));
			return validPersistedJob(parsed) ? parsed : void 0;
		} catch {
			return;
		}
	}
	findRecord(id) {
		const shared = this.shared();
		const fromDisk = this.readPersistedFromDisk();
		const candidates = [];
		if (fromDisk !== void 0) candidates.push(fromDisk);
		if (id !== void 0) {
			const inMemory = shared.records.get(id);
			if (inMemory !== void 0 && (shared.recordFiles.get(inMemory.id) ?? this.stateFile) === this.stateFile) candidates.push(inMemory);
		} else for (const record of shared.records.values()) if (shared.recordFiles.get(record.id) === this.stateFile) candidates.push(record);
		let best;
		for (const record of candidates) {
			if (id !== void 0 && record.id !== id) continue;
			if (best === void 0 || record.updatedAt >= best.updatedAt) best = record;
		}
		return best;
	}
	persist(record) {
		const shared = this.shared();
		const previous = shared.records.get(record.id);
		const updatedAt = Math.max(record.updatedAt, this.now(), (previous?.updatedAt ?? 0) + 1);
		const next = {
			...record,
			updatedAt
		};
		shared.records.set(next.id, next);
		shared.recordFiles.set(next.id, this.stateFile);
		try {
			mkdirSync(dirname(this.stateFile), { recursive: true });
			shared.tmpCounter += 1;
			const tmp = `${this.stateFile}.${process.pid}.${shared.tmpCounter}.tmp`;
			writeFileSync(tmp, JSON.stringify(next, null, 2) + "\n", { mode: 384 });
			renameSync(tmp, this.stateFile);
		} catch {}
		return next;
	}
	async updateProfileBundleIndex(record, index) {
		if (index === void 0 || index < 0) return void 0;
		const profileDir = this.profileDir(record);
		if (profileDir === void 0 || !isSafeProfileDir(profileDir)) return void 0;
		try {
			const packageJsonPath = join(profileDir, "package.json");
			const raw = readFileSync(packageJsonPath, "utf8").replace(/^\uFEFF/, "");
			const parsed = JSON.parse(raw);
			const deps = parsed.dependencies;
			if (deps === null || typeof deps !== "object" || !Object.hasOwn(deps, record.target)) return void 0;
			const profile = parsed.dsh?.profile;
			if (profile === void 0 || !Array.isArray(profile.bundles)) return void 0;
			const bundles = profile.bundles.filter((item) => typeof item === "string");
			if (!bundles.includes(record.target) || bundles.indexOf(record.target) === index) return void 0;
			const nextBundles = bundles.filter((name) => name !== record.target);
			nextBundles.splice(Math.min(index, nextBundles.length), 0, record.target);
			profile.bundles = nextBundles;
			let mode = 384;
			try {
				mode = statSync(packageJsonPath).mode & 511;
			} catch {}
			try {
				copyFileSync(packageJsonPath, `${packageJsonPath}.bak-usage-update`);
			} catch {}
			const shared = this.shared();
			shared.tmpCounter += 1;
			const tmp = `${packageJsonPath}.usage-update-${process.pid}-${shared.tmpCounter}.tmp`;
			writeFileSync(tmp, JSON.stringify(parsed, null, 2) + "\n", { mode });
			renameSync(tmp, packageJsonPath);
			return;
		} catch (error) {
			return `未能恢复原 bundle 顺序：${messageOf(error)}`;
		}
	}
	async restoreBundleSelection(manager, record) {
		const manifest = readProfileManifestSafe(this.profileDir(record));
		if (manifest.dependencies[record.target] === void 0 || manifest.bundles.includes(record.target)) return void 0;
		if (typeof manager.setBundleEnabled !== "function") return "未能恢复 bundle 勾选：当前环境缺少 setBundleEnabled";
		try {
			await manager.setBundleEnabled(record.target, true);
			return;
		} catch (error) {
			return `未能恢复 bundle 勾选：${messageOf(error)}`;
		}
	}
	combineWarnings(...parts) {
		const list = parts.filter((part) => part !== void 0 && part.trim() !== "");
		return list.length > 0 ? list.join("；") : void 0;
	}
	async reconcile(record, req) {
		if (record.phase === "done" || record.phase === "error") return record;
		const shared = this.shared();
		const loopRunning = shared.runningLoops.has(this.loopKeyOf(record));
		if (!loopRunning && this.diskLandedWithDependency(record)) {
			shared.unavailableSince.delete(record.id);
			return this.persist({
				...record,
				phase: "done",
				landed: record.targetVersion,
				restartRequired: this.resolveRestartRequired(record)
			});
		}
		if (record.ownerPid !== void 0 && record.ownerPid !== process.pid) return this.persist({
			...record,
			phase: "error",
			error: record.error ?? "宿主进程已重启，上次更新任务已中断，请重新发起更新"
		});
		if (!loopRunning && this.now() - record.startedAt >= this.timeoutMs) return this.persist({
			...record,
			phase: "error",
			error: "更新超时（超过 8 分钟无活跃执行器），请检查插件管理任务或稍后重试"
		});
		if (record.viaGateway && record.gatewayJobId !== void 0 && record.gatewayPort !== void 0 && req !== void 0) {
			const lastCheck = shared.lastStatusCheck.get(record.id) ?? 0;
			if (lastCheck === 0 || this.now() - lastCheck >= 1e3) {
				shared.lastStatusCheck.set(record.id, this.now());
				const status = await this.queryGatewayJob(req, record.gatewayPort, record.gatewayJobId);
				if (status.kind === "job") {
					shared.unavailableSince.delete(record.id);
					if (!loopRunning) {
						const warnings = Array.isArray(status.job.warnings) ? status.job.warnings.filter((w) => typeof w === "string") : [];
						if (status.job.phase === "done" && this.isLanded(record)) return this.persist({
							...record,
							phase: "done",
							landed: record.targetVersion,
							restartRequired: gatewayJobRestartRequired(status.job) || this.resolveRestartRequired(record),
							...warnings.length > 0 ? { warning: warnings.join("；") } : {}
						});
						if (status.job.phase === "error") return this.persist({
							...record,
							phase: "error",
							error: typeof status.job.error === "string" && status.job.error !== "" ? status.job.error : "更新任务失败",
							...warnings.length > 0 ? { warning: warnings.join("；") } : {}
						});
					}
				} else if (!loopRunning) {
					const since = shared.unavailableSince.get(record.id);
					if (since === void 0) shared.unavailableSince.set(record.id, this.now());
					else if (this.now() - since >= GATEWAY_UNAVAILABLE_DONE_MS && this.diskLandedWithDependency(record)) return this.persist({
						...record,
						phase: "done",
						landed: record.targetVersion,
						restartRequired: this.resolveRestartRequired(record)
					});
				}
			}
		}
		return record;
	}
	async queryGatewayJob(req, port, gatewayJobId) {
		try {
			const response = await this.fetchImpl(`http://127.0.0.1:${port}/api/plugin-manager/status?job=${encodeURIComponent(gatewayJobId)}`, withIdentityEncoding({
				headers: gatewayRequestHeaders(req, port),
				cache: "no-store",
				signal: AbortSignal.timeout(GATEWAY_TIMEOUT_MS)
			}));
			if (!response.ok) {
				await response.body?.cancel().catch(() => {});
				return { kind: "unavailable" };
			}
			const body = await response.json().catch(() => void 0);
			if (body === void 0 || body.job === null || typeof body.job !== "object") return { kind: "unavailable" };
			return {
				kind: "job",
				job: body.job
			};
		} catch {
			return { kind: "unavailable" };
		}
	}
	async start(params, req) {
		if (!isFamilyUpdatePackage(params.target) || !isReleaseVersion(params.targetVersion)) return {
			status: 400,
			error: "无效的更新目标包或目标版本"
		};
		return this.withStartLock(async () => {
			const existing = this.findRecord();
			if (existing !== void 0) {
				const reconciled = await this.reconcile(existing, req);
				if (reconciled.phase === "running") {
					if (reconciled.target !== params.target || reconciled.targetVersion !== params.targetVersion) return {
						status: 409,
						error: `另一个更新任务正在进行中（${reconciled.target}@${reconciled.targetVersion}），请等待其完成后再试`
					};
					this.ensureBackground(reconciled, req);
					return {
						status: 200,
						job: publicJob(reconciled)
					};
				}
			}
			const now = this.now();
			const profileDir = this.profileDir();
			const record = {
				id: this.options.idFactory !== void 0 ? this.options.idFactory() : randomUUID(),
				phase: "running",
				target: params.target,
				targetVersion: params.targetVersion,
				startedAt: now,
				updatedAt: now,
				ownerPid: process.pid,
				...profileDir !== void 0 ? { profileDir } : {},
				...params.registry !== void 0 ? { registry: params.registry } : {}
			};
			const saved = this.persist(record);
			this.ensureBackground(saved, req);
			return {
				status: 200,
				job: publicJob(saved)
			};
		});
	}
	async get(id, req) {
		const record = this.findRecord(id);
		if (record === void 0) return id !== void 0 ? {
			status: 404,
			job: null
		} : {
			status: 200,
			job: null
		};
		const reconciled = await this.reconcile(record, req);
		if (reconciled.phase === "running") this.ensureBackground(reconciled, req);
		if (id === void 0 && !this.isActiveRecord(reconciled)) return {
			status: 200,
			job: null
		};
		return {
			status: 200,
			job: publicJob(reconciled)
		};
	}
	async getActiveSummary() {
		const record = this.findRecord();
		if (record === void 0) return null;
		const reconciled = await this.reconcile(record);
		return this.isActiveRecord(reconciled) ? publicJob(reconciled) : null;
	}
	ensureBackground(record, req) {
		const shared = this.shared();
		const loopKey = this.loopKeyOf(record);
		if (shared.runningLoops.has(loopKey)) return;
		if (record.ownerPid !== void 0 && record.ownerPid !== process.pid) return;
		const manager = this.getManager();
		const hasNative = manager !== void 0 && typeof manager.updateBundle === "function";
		if (!hasNative && record.viaGateway !== true && req === void 0) return;
		shared.runningLoops.add(loopKey);
		(hasNative ? this.executeNative(record) : this.executeGatewayFallback(record, req)).catch((error) => {
			const current = this.findRecord(record.id) ?? record;
			if (current.phase !== "running") return;
			this.persist({
				...current,
				phase: "error",
				error: messageOf(error)
			});
		}).finally(() => {
			shared.runningLoops.delete(loopKey);
		});
	}
	async executeNative(initial) {
		const manager = this.getManager();
		if (manager === void 0 || typeof manager.updateBundle !== "function") return;
		let current = this.findRecord(initial.id) ?? initial;
		const profileDir = this.profileDir(current);
		const rawIndex = readProfileManifestSafe(profileDir).bundles.indexOf(current.target);
		const bundleIndex = rawIndex >= 0 ? rawIndex : void 0;
		const previousVersion = this.installedVersion(current.target, profileDir);
		const options = {
			requestId: current.id,
			...current.registry !== void 0 ? { registry: current.registry } : {}
		};
		const invoke = async () => {
			return await manager.updateBundle(current.target, current.targetVersion, options) ?? {};
		};
		let outcome;
		try {
			outcome = await invoke();
			if (refusalCode(outcome.result) === "bundle-in-use" && this.isRecordRunning(current.id)) {
				await this.sleep(1e3);
				if (!this.isRecordRunning(current.id)) return;
				outcome = await invoke();
				if (refusalCode(outcome.result) === "bundle-in-use") {
					current = this.findRecord(current.id) ?? current;
					if (current.phase === "running") {
						const selectionWarning = await this.restoreBundleSelection(manager, current);
						const orderWarning = await this.updateProfileBundleIndex(current, bundleIndex);
						this.persist({
							...current,
							phase: "error",
							error: "插件仍被当前 DSH 进程占用（bundle-in-use），请重启 DSH 后再执行更新",
							...this.combineWarnings(selectionWarning, orderWarning) !== void 0 ? { warning: this.combineWarnings(selectionWarning, orderWarning) } : {}
						});
					}
					return;
				}
			}
		} catch (error) {
			current = this.findRecord(initial.id) ?? current;
			if (current.phase === "running") {
				const selectionWarning = await this.restoreBundleSelection(manager, current);
				const orderWarning = await this.updateProfileBundleIndex(current, bundleIndex);
				this.persist({
					...current,
					phase: "error",
					error: messageOf(error),
					...this.combineWarnings(selectionWarning, orderWarning) !== void 0 ? { warning: this.combineWarnings(selectionWarning, orderWarning) } : {}
				});
			}
			return;
		}
		current = this.findRecord(initial.id) ?? current;
		if (current.phase !== "running") return;
		const application = outcome.result?.application;
		if (application === "failed" || application === "cancelled") {
			const selectionWarning = await this.restoreBundleSelection(manager, current);
			const orderWarning = await this.updateProfileBundleIndex(current, bundleIndex);
			const manifestNow = readProfileManifestSafe(this.profileDir(current));
			const recoveryHint = outcome.restore !== void 0 && (outcome.restore.application === "failed" || outcome.restore.application === "cancelled") && manifestNow.dependencies[current.target] === void 0 ? `；请执行官方命令恢复：${this.recoveryCommand(current, previousVersion ?? (typeof outcome.from === "string" ? outcome.from : void 0))}` : "";
			this.persist({
				...current,
				phase: "error",
				error: failureText(outcome.result, outcome.step) + restoreNote(outcome.restore) + recoveryHint,
				...this.combineWarnings(selectionWarning, orderWarning) !== void 0 ? { warning: this.combineWarnings(selectionWarning, orderWarning) } : {}
			});
			return;
		}
		let installed = this.installedVersion(current.target, profileDir);
		let manifestAfter = readProfileManifestSafe(profileDir);
		const hasProfileDir = profileDir !== void 0;
		for (let attempt = 0; attempt < 6; attempt += 1) {
			if (!this.isRecordRunning(current.id)) return;
			if (installed === current.targetVersion && (!hasProfileDir || manifestAfter.dependencies[current.target] !== void 0)) break;
			await this.sleep(500);
			installed = this.installedVersion(current.target, profileDir);
			manifestAfter = readProfileManifestSafe(profileDir);
		}
		if (installed !== current.targetVersion || profileDir !== void 0 && manifestAfter.dependencies[current.target] === void 0) {
			current = this.findRecord(current.id) ?? current;
			if (current.phase === "running") {
				const selectionWarning = await this.restoreBundleSelection(manager, current);
				const orderWarning = await this.updateProfileBundleIndex(current, bundleIndex);
				this.persist({
					...current,
					phase: "error",
					error: `官方插件管理器报告完成，但安装版本仍为 ${installed ?? "未知"}（目标 ${current.targetVersion}），更新未生效`,
					...this.combineWarnings(selectionWarning, orderWarning) !== void 0 ? { warning: this.combineWarnings(selectionWarning, orderWarning) } : {}
				});
			}
			return;
		}
		current = this.findRecord(current.id) ?? current;
		if (current.phase !== "running") return;
		const selectionWarning = await this.restoreBundleSelection(manager, current);
		const orderWarning = await this.updateProfileBundleIndex(current, bundleIndex);
		if (!this.isRecordRunning(current.id)) return;
		const resultWarnings = Array.isArray(outcome.result?.warnings) ? outcome.result.warnings.filter((item) => typeof item === "string" && item.trim() !== "").join("；") : void 0;
		this.persist({
			...current,
			phase: "done",
			landed: installed,
			restartRequired: restartRequiredFromResult(outcome.result) || this.familyVersion() !== current.targetVersion,
			...this.combineWarnings(selectionWarning, orderWarning, resultWarnings) !== void 0 ? { warning: this.combineWarnings(selectionWarning, orderWarning, resultWarnings) } : {}
		});
	}
	async fetchNpmLatestVersion(target) {
		if (this.options.fetchLatestVersion !== void 0) return this.options.fetchLatestVersion(target);
		return (await fetchRegistryLatest(target, this.fetchImpl))?.version;
	}
	async executeGatewayFallback(initial, req) {
		let current = this.findRecord(initial.id) ?? initial;
		const port = current.gatewayPort ?? (req !== void 0 ? portFromHostHeader(req.headers.host) : void 0);
		if (port === void 0 || req === void 0) {
			this.persist({
				...current,
				phase: "error",
				error: "当前环境缺少官方 updateBundle，且无法确定本机插件管理网关端口"
			});
			return;
		}
		if (current.viaGateway !== true || current.gatewayJobId === void 0) {
			const npmLatest = await this.fetchNpmLatestVersion(current.target);
			if (npmLatest !== current.targetVersion) {
				this.persist({
					...current,
					phase: "error",
					error: `回退网关只能安装 npm latest（${npmLatest ?? "未知"}），与兼容目标版本 ${current.targetVersion} 不一致，已拒绝执行`
				});
				return;
			}
			try {
				const probe = await this.fetchImpl(`http://127.0.0.1:${port}/api/plugin-manager/mode`, withIdentityEncoding({
					headers: gatewayRequestHeaders(req, port),
					cache: "no-store",
					signal: AbortSignal.timeout(GATEWAY_TIMEOUT_MS)
				}));
				await probe.body?.cancel().catch(() => {});
				if (!probe.ok) {
					this.persist({
						...current,
						phase: "error",
						error: `插件管理网关不可用（HTTP ${String(probe.status)}）`
					});
					return;
				}
				const response = await this.fetchImpl(`http://127.0.0.1:${port}/api/plugin-manager/update`, withIdentityEncoding({
					method: "POST",
					headers: {
						...gatewayRequestHeaders(req, port),
						"content-type": "application/json"
					},
					body: JSON.stringify({ id: current.target }),
					signal: AbortSignal.timeout(3e4)
				}));
				const body = await response.json().catch(() => ({}));
				if (response.status === 409 && typeof body.error === "string" && /already at/i.test(body.error)) {
					if (this.isLanded(current)) {
						this.persist({
							...current,
							phase: "done",
							landed: current.targetVersion,
							restartRequired: this.resolveRestartRequired(current)
						});
						return;
					}
					this.persist({
						...current,
						phase: "error",
						error: body.error
					});
					return;
				}
				if (!response.ok) {
					this.persist({
						...current,
						phase: "error",
						error: typeof body.error === "string" && body.error !== "" ? body.error : `网关更新请求失败（HTTP ${String(response.status)}）`
					});
					return;
				}
				if (typeof body.jobId !== "string" || body.jobId === "") {
					this.persist({
						...current,
						phase: "error",
						error: "网关更新接口未返回 jobId"
					});
					return;
				}
				current = this.persist({
					...current,
					viaGateway: true,
					gatewayJobId: body.jobId,
					gatewayPort: port
				});
			} catch (error) {
				if (this.isLanded(current)) {
					this.persist({
						...current,
						phase: "done",
						landed: current.targetVersion,
						restartRequired: false
					});
					return;
				}
				this.persist({
					...current,
					phase: "error",
					error: messageOf(error)
				});
				return;
			}
		}
		let unavailableSince;
		for (;;) {
			current = this.findRecord(initial.id) ?? current;
			if (current.phase !== "running") return;
			if (this.now() - current.startedAt >= this.timeoutMs) {
				this.persist({
					...current,
					phase: "error",
					error: "更新超时（超过 8 分钟未完成），请稍后重试"
				});
				return;
			}
			await this.sleep(this.pollIntervalMs);
			const status = await this.queryGatewayJob(req, port, current.gatewayJobId);
			if (status.kind === "unavailable") {
				if (unavailableSince === void 0) unavailableSince = this.now();
				if (this.now() - unavailableSince >= GATEWAY_UNAVAILABLE_DONE_MS && this.isLanded(current)) {
					this.persist({
						...current,
						phase: "done",
						landed: current.targetVersion,
						restartRequired: this.resolveRestartRequired(current)
					});
					return;
				}
				continue;
			}
			unavailableSince = void 0;
			if (status.kind === "job") {
				if (status.job.phase === "done") {
					if (this.isLanded(current) || this.installedVersion(current.target, this.profileDir(current)) === current.targetVersion) {
						this.persist({
							...current,
							phase: "done",
							landed: current.targetVersion,
							restartRequired: gatewayJobRestartRequired(status.job) || this.resolveRestartRequired(current)
						});
						return;
					}
					continue;
				}
				if (status.job.phase === "error") {
					const warnings = Array.isArray(status.job.warnings) ? status.job.warnings.filter((w) => typeof w === "string") : [];
					this.persist({
						...current,
						phase: "error",
						error: typeof status.job.error === "string" ? status.job.error : "网关更新失败",
						...warnings.length > 0 ? { warning: warnings.join("；") } : {}
					});
					return;
				}
			}
		}
	}
};
//#endregion
//#region src/host/routes.ts
function makeUsagePartnerRoute(ctx, connection, load = fetchUsagePartnerVisibility) {
	return {
		kind: "exact",
		path: "/api/dsh-usage/partner",
		auth: "anonymous",
		handler: async (req, res) => {
			if (!isUsageAllowed(ctx, req, connection)) {
				writeJson(res, 403, {
					ok: false,
					error: "forbidden: loopback-only"
				});
				return;
			}
			writeJson(res, 200, await load(), { "cache-control": "no-store" });
		}
	};
}
function makeUsageUpdateRoute(ctx, connection, load) {
	const loadView = load ?? (() => defaultCoordinatorRef().getView());
	return {
		kind: "exact",
		path: "/api/dsh-usage/update",
		auth: "anonymous",
		handler: async (req, res) => {
			if (!isUsageAllowed(ctx, req, connection)) {
				writeJson(res, 403, {
					ok: false,
					error: "forbidden: loopback-only"
				});
				return;
			}
			if (req.method !== "GET") {
				writeJson(res, 405, {
					ok: false,
					error: "method not allowed"
				}, {
					"cache-control": "no-store",
					allow: "GET"
				});
				return;
			}
			writeJson(res, 200, await loadView(), { "cache-control": "no-store" });
		}
	};
}
function makeUsageNotesRoute(ctx, connection, loadNotes) {
	const load = loadNotes ?? defaultNotesLoad;
	return {
		kind: "exact",
		path: "/api/dsh-usage/update/notes",
		auth: "anonymous",
		handler: async (req, res) => {
			if (!isUsageAllowed(ctx, req, connection)) {
				writeJson(res, 403, {
					ok: false,
					error: "forbidden: loopback-only"
				});
				return;
			}
			if (req.method !== "GET") {
				writeJson(res, 405, {
					ok: false,
					error: "method not allowed"
				}, { "cache-control": "no-store" });
				return;
			}
			const result = await load();
			writeJson(res, result.ok ? 200 : 502, result, { "cache-control": "no-store" });
		}
	};
}
function makeUsageApplyRoute(ctx, connection, runner, resolveTarget) {
	const effectiveRunner = runner ?? (sharedApplyRunner ??= new UsageUpdateRunner());
	const effectiveResolve = resolveTarget ?? defaultApplyResolve;
	return {
		kind: "exact",
		path: "/api/dsh-usage/update/apply",
		auth: "anonymous",
		handler: async (req, res) => {
			if (!isUsageAllowed(ctx, req, connection)) {
				writeJson(res, 403, {
					ok: false,
					error: "forbidden: loopback-only"
				}, { "cache-control": "no-store" });
				return;
			}
			if (req.method === "GET") {
				const id = new URL(req.url ?? "/", "http://127.0.0.1").searchParams.get("id") ?? void 0;
				const result = await effectiveRunner.get(id, req);
				if (result.status !== 200) {
					writeJson(res, result.status, {
						ok: false,
						error: "unknown update job"
					}, { "cache-control": "no-store" });
					return;
				}
				writeJson(res, 200, { job: result.job ?? null }, { "cache-control": "no-store" });
				return;
			}
			if (req.method === "POST") {
				if (!isLoopbackRequest(req)) {
					writeJson(res, 403, {
						ok: false,
						error: "forbidden: loopback-only"
					}, { "cache-control": "no-store" });
					return;
				}
				const plan = await effectiveResolve();
				if (plan.target === null || !isFamilyUpdatePackage(plan.target)) {
					writeJson(res, 400, {
						ok: false,
						error: "当前安装不是可通过 npm registry 原地更新的目标"
					}, { "cache-control": "no-store" });
					return;
				}
				if (plan.targetVersion === null) {
					writeJson(res, 409, {
						ok: false,
						error: "当前没有匹配本机 DSH 的可更新目标版本"
					}, { "cache-control": "no-store" });
					return;
				}
				const started = await effectiveRunner.start({
					target: plan.target,
					targetVersion: plan.targetVersion,
					...plan.registry !== void 0 ? { registry: plan.registry } : {}
				}, req);
				if (started.status !== 200 || started.job === void 0) {
					writeJson(res, started.status, {
						ok: false,
						error: started.error ?? "update failed to start"
					}, { "cache-control": "no-store" });
					return;
				}
				writeJson(res, 200, { job: started.job }, { "cache-control": "no-store" });
				return;
			}
			writeJson(res, 405, {
				ok: false,
				error: "method not allowed"
			}, {
				"cache-control": "no-store",
				allow: "GET, POST"
			});
		}
	};
}
let sharedCoordinator;
let sharedApplyRunner;
const defaultNotesFetcher = createUsageReleaseNotesLoader();
function defaultCoordinatorRef() {
	if (sharedCoordinator === void 0) sharedCoordinator = new UsageUpdateCoordinator();
	return sharedCoordinator;
}
function defaultApplyResolve() {
	return defaultCoordinatorRef().resolveApplyTarget();
}
async function defaultNotesLoad() {
	const view = await defaultCoordinatorRef().getView();
	return defaultNotesFetcher(view.current, view.latest);
}
function makeUsageOverviewRoute(ctx, service, connection) {
	return {
		kind: "exact",
		path: "/api/dsh-usage/overview",
		auth: "anonymous",
		handler: async (req, res) => {
			if (!isUsageAllowed(ctx, req, connection)) {
				writeJson(res, 403, {
					ok: false,
					error: "forbidden: loopback-only"
				});
				return;
			}
			const params = new URL(req.url ?? "/", "http://127.0.0.1").searchParams;
			const fromParam = params.get("from");
			const toParam = params.get("to");
			if (fromParam === null && toParam === null) {
				writeJson(res, 200, service.overview(), { "cache-control": "no-store" });
				return;
			}
			if (fromParam !== null && toParam !== null && isLedgerDateKey(fromParam) && isLedgerDateKey(toParam) && fromParam <= toParam) {
				writeJson(res, 200, service.overview({
					from: fromParam,
					to: toParam
				}), { "cache-control": "no-store" });
				return;
			}
			writeJson(res, 400, {
				ok: false,
				error: "from and to must be YYYY-MM-DD dates with from <= to"
			}, { "cache-control": "no-store" });
		}
	};
}
function makeUsageDayRoute(ctx, service, connection) {
	return {
		kind: "exact",
		path: "/api/dsh-usage/day",
		auth: "anonymous",
		handler: (req, res) => {
			if (!isUsageAllowed(ctx, req, connection)) {
				writeJson(res, 403, {
					ok: false,
					error: "forbidden: loopback-only"
				});
				return;
			}
			const date = new URL(req.url ?? "/", "http://127.0.0.1").searchParams.get("date") ?? "";
			if (!isLedgerDateKey(date)) {
				writeJson(res, 400, {
					ok: false,
					error: "date must be YYYY-MM-DD"
				});
				return;
			}
			writeJson(res, 200, {
				ok: true,
				day: service.day(date)
			}, { "cache-control": "no-store" });
		}
	};
}
function makeUsageRefreshRoute(ctx, service, connection) {
	return {
		kind: "exact",
		path: "/api/dsh-usage/refresh",
		auth: "anonymous",
		handler: async (req, res) => {
			if (!isUsageAllowed(ctx, req, connection)) {
				writeJson(res, 403, {
					ok: false,
					error: "forbidden: loopback-only"
				});
				return;
			}
			if (req.method !== "POST") {
				writeJson(res, 405, {
					ok: false,
					error: "method not allowed"
				});
				return;
			}
			try {
				await service.refresh();
			} catch (error) {
				writeJson(res, 500, {
					ok: false,
					error: error instanceof Error ? error.message : "refresh failed"
				});
				return;
			}
			writeJson(res, 200, service.overview(), { "cache-control": "no-store" });
		}
	};
}
//#endregion
//#region src/index.ts
const name = "dsh-usage";
const inject = ["webServer"];
const USAGE_SETTINGS_NAMESPACE = "dsh-usage";
const DSH_USAGE_SERVICE = "dshUsage";
const Config = z.object({
	enabled: z.boolean().default(true).volatile(),
	pollIntervalSec: z.number().min(30).max(3600).default(60).volatile(),
	retainDays: z.number().min(7).max(730).default(180).volatile(),
	spendCurrency: z.union(["CNY", "USD"]).default("CNY").volatile(),
	cnyPerUsd: z.number().min(.01).max(1e3).default(DEFAULT_CNY_PER_USD).volatile()
});
function readConfigField(field) {
	if (field === void 0) return void 0;
	if (typeof field === "object" && field !== null && typeof field.get === "function") return field.get();
	return field;
}
function readNumber(field, fallback) {
	const value = readConfigField(field);
	return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
function resolveConfig(config) {
	return {
		enabled: readConfigField(config?.enabled) ?? true,
		pollIntervalSec: readNumber(config?.pollIntervalSec, 60),
		retainDays: readNumber(config?.retainDays, 180),
		display: resolveSpendDisplay({
			currency: readConfigField(config?.spendCurrency),
			cnyPerUsd: readNumber(config?.cnyPerUsd, DEFAULT_CNY_PER_USD)
		})
	};
}
let pendingStop;
function provideBudgetService(ctx, face) {
	try {
		const provide = ctx.provide;
		if (typeof provide === "function") {
			const dispose = provide.call(ctx, DSH_USAGE_SERVICE, face);
			if (typeof dispose === "function") return dispose;
		}
	} catch {}
	try {
		const reflect = ctx.reflect;
		if (typeof reflect?.provide === "function") return reflect.provide(DSH_USAGE_SERVICE, face);
	} catch {}
	return () => void 0;
}
const apply = mountOnce("@fish-under-sea/dsh-usage-fish", (ctx, config) => {
	const bridge = new UsageSpendBridge();
	let live = true;
	let service;
	let disposeRoutes;
	const connection = captureConnection(ctx, "dsh-usage: connection trust");
	let queued = false;
	const mountRoutes = (next) => {
		const updateCoordinator = new UsageUpdateCoordinator({ ctx });
		const updateRunner = new UsageUpdateRunner({ ctx });
		const notesLoader = createUsageReleaseNotesLoader();
		const disposers = [
			makeUsageOverviewRoute(ctx, next, connection),
			makeUsageDayRoute(ctx, next, connection),
			makeUsageRefreshRoute(ctx, next, connection),
			makeUsagePartnerRoute(ctx, connection),
			makeUsageUpdateRoute(ctx, connection, async () => {
				const view = await updateCoordinator.getView();
				const job = await updateRunner.getActiveSummary();
				return {
					...view,
					job
				};
			}),
			makeUsageNotesRoute(ctx, connection, async () => {
				const view = await updateCoordinator.getView();
				return notesLoader(view.current, view.latest);
			}),
			makeUsageApplyRoute(ctx, connection, updateRunner, () => updateCoordinator.resolveApplyTarget())
		].map((route) => ctx.webServer.register(route));
		return () => {
			for (const dispose of disposers) try {
				dispose();
			} catch {}
			updateCoordinator.dispose();
		};
	};
	const launch = () => {
		queued = false;
		if (!live || service !== void 0) return;
		const value = resolveConfig(config);
		if (!value.enabled) return;
		const next = new UsageService(ctx, value);
		service = next;
		bridge.attach(next);
		next.start();
		disposeRoutes = mountRoutes(next);
	};
	const stop = () => {
		bridge.attach(void 0);
		disposeRoutes?.();
		disposeRoutes = void 0;
		const stopping = service?.stop();
		service = void 0;
		if (stopping !== void 0) pendingStop = (pendingStop ?? Promise.resolve()).then(() => stopping);
	};
	const rearm = () => {
		const value = resolveConfig(config);
		if (!value.enabled) {
			queued = false;
			stop();
			return;
		}
		if (service !== void 0) {
			service.applyOptions(value);
			return;
		}
		if (queued) return;
		if (pendingStop === void 0) {
			launch();
			return;
		}
		queued = true;
		pendingStop = pendingStop.then(launch, launch).then(() => void 0);
	};
	ctx.on("loader/volatile-update", () => {
		rearm();
	});
	ctx.effect(() => {
		const disposeService = provideBudgetService(ctx, bridge);
		return () => {
			disposeService();
			bridge.dispose();
		};
	}, "dsh-usage: budget query service");
	ctx.effect(() => {
		rearm();
		return () => {
			live = false;
			queued = false;
			stop();
		};
	}, "dsh-usage: runtime");
});
//#endregion
export { Config, DSH_USAGE_SERVICE, USAGE_SETTINGS_NAMESPACE, apply, inject, name, resolveConfig };
