import z from "@deepseek-ai/schemastery";
import { mkdir, open, readFile, rename, unlink } from "node:fs/promises";
import { dirname, isAbsolute, join } from "node:path";
import "@deepseek-ai/cordis";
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
//#region ../../node_modules/.pnpm/@deepseek-ai+dsh-brand@0.3.0-rc.2_@deepseek-ai+cordis@4.2.0/node_modules/@deepseek-ai/dsh-brand/lib/index.js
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
//#region ../../node_modules/.pnpm/@deepseek-ai+dsh-credential_36bae97347b1389e58489649676bf546/node_modules/@deepseek-ai/dsh-credentials/lib/index.js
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
	ledger = createLedgerDocument();
	snapshots = /* @__PURE__ */ new Map();
	spendWatch;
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
	lastPrune;
	descriptorSnapshot;
	settingsDisposer;
	constructor(ctx, options) {
		this.ctx = ctx;
		this.options = options;
		this.persistDir = join(dshHome(), "dsh-usage");
		this.ledgerPath = join(this.persistDir, "usage-ledger.json");
		this.snapshotsPath = join(this.persistDir, "provider-snapshots.json");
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
	overview() {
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
		const range = summarizeDays(days.map((key) => this.ledger.days[key] ?? {}));
		const all = summarizeDays(allKeys.map((key) => this.ledger.days[key] ?? {}));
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
					totals: range.totals,
					providers: range.providers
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
				} } : {}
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
				foldUsage(this.ledger, Date.now(), route.provider, route.model || "unknown", this.totalsFrom(usage, route.provider, route.model || "unknown", Date.now()));
				this.scheduleFlush();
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
		} catch {} finally {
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
//#endregion
//#region src/host/connection-trust.ts
function resolveConnection(ctx) {
	try {
		const candidate = typeof ctx.get === "function" ? ctx.get("connection", false) ?? ctx.get("connection") : ctx.connection;
		return candidate !== void 0 && candidate !== null && typeof candidate.admit === "function" ? candidate : void 0;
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
* Captures connection in a scope that injects connection.authentication, because admit(request) resolves it through the calling fiber.
* Falls back to an optional bare lookup when that service is absent.
*/
function captureConnection(ctx, effectName) {
	let captured;
	const inject = ctx.inject;
	if (typeof inject === "function") inject.call(ctx, ["connection", "connection.authentication"], (scoped) => {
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
function isPairedOrLoopbackAllowed(ctx, request) {
	if (isLoopbackRequest(request)) return true;
	if (admittedByConnection(ctx, request)) return true;
	return lookupPairing(ctx)?.isPairedDevice(request) === true;
}
function admittedByConnection(ctx, request) {
	try {
		const candidate = typeof ctx.get === "function" ? ctx.get("connection", false) : ctx.connection;
		if (candidate === void 0 || candidate === null || typeof candidate.admit !== "function") return false;
		const admission = candidate.admit(request);
		return admission !== void 0 && admission !== null && admission.rejection === void 0 && admission.peer !== void 0;
	} catch {
		return false;
	}
}
/**
* Uses non-strict get so an unloaded service returns undefined, then falls back to a direct property for bare test contexts.
* A property read of an un-injected cordis service throws, so the fence treats it as not paired.
*/
function lookupPairing(ctx) {
	if (typeof ctx.get === "function") {
		const viaGet = ctx.get("remoteWebUiPairing", false);
		return isPairingAccess(viaGet) ? viaGet : void 0;
	}
	try {
		const viaProperty = ctx.remoteWebUiPairing;
		return isPairingAccess(viaProperty) ? viaProperty : void 0;
	} catch {
		return;
	}
}
function isPairingAccess(value) {
	return value !== void 0 && value !== null && typeof value.isPairedDevice === "function";
}
//#endregion
//#region src/host/access.ts
function isUsageAllowed(ctx, request, connection) {
	if (request.headers["sec-fetch-site"] === "cross-site") return false;
	return connectionAdmits(connection?.(), request) || isPairedOrLoopbackAllowed(ctx, request);
}
//#endregion
//#region src/host/routes.ts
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
			writeJson(res, 200, service.overview(), { "cache-control": "no-store" });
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
const apply = mountOnce("@fish-under-sea/dsh-usage-fish", (ctx, config) => {
	let live = true;
	let service;
	let disposeRoutes;
	const connection = captureConnection(ctx, "dsh-usage: connection trust");
	let queued = false;
	const mountRoutes = (next) => {
		const disposers = [
			makeUsageOverviewRoute(ctx, next, connection),
			makeUsageDayRoute(ctx, next, connection),
			makeUsageRefreshRoute(ctx, next, connection)
		].map((route) => ctx.webServer.register(route));
		return () => {
			for (const dispose of disposers) try {
				dispose();
			} catch {}
		};
	};
	const launch = () => {
		queued = false;
		if (!live || service !== void 0) return;
		const value = resolveConfig(config);
		if (!value.enabled) return;
		const next = new UsageService(ctx, value);
		service = next;
		next.start();
		disposeRoutes = mountRoutes(next);
	};
	const stop = () => {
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
		rearm();
		return () => {
			live = false;
			queued = false;
			stop();
		};
	}, "dsh-usage: runtime");
});
//#endregion
export { Config, USAGE_SETTINGS_NAMESPACE, apply, inject, name, resolveConfig };
