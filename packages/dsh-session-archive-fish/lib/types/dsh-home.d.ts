/** Resolves DSH_HOME and DSH_AGENTS_HOME from non-blank environment overrides, then platform home fallbacks matching @deepseek-ai/dsh-home-paths. */
export declare function expandHome(path: string, home?: string): string;
export declare function resolveDshHome(env?: NodeJS.ProcessEnv, home?: string): string;
export declare function dshHome(): string;
/** Resolves $DSH_AGENTS_HOME, defaulting to <home>/.agents. */
export declare function resolveAgentsHome(env?: NodeJS.ProcessEnv, home?: string): string;
export declare function agentsHome(): string;
