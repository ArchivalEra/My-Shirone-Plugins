/**
 * Configuration normalisation. Pure: no DOM, no network, no clock.
 */

import {
	DEFAULT_ENGINE_TIMEOUT_MS,
	PLAYER_LABEL_KEYS,
	type PlayerConfigResolution,
	type PlayerLabels,
	type PlayerOptionsInput,
	type PlayerTicketConfig,
} from "./protocol/types.js";

export const DEFAULT_PLAYER_LABELS_EN: Readonly<PlayerLabels> = {
	play: "Play",
	pause: "Pause",
	mute: "Mute",
	unmute: "Unmute",
	seek: "Seek",
	volume: "Volume",
	rate: "Speed",
	fullscreen: "Fullscreen",
	exitFullscreen: "Exit fullscreen",
	loading: "Loading",
	error: "Playback failed",
	diagnostics: "Diagnostics",
	engine: "Engine",
	engineNative: "Native",
	engineMellow: "Mellow",
	requests: "Requests",
	transferred: "Transferred",
	hardware: "Hardware decode",
	hardwareEnabled: "Yes",
	hardwareDisabled: "No",
	startup: "Startup",
	seekLatency: "Seek latency",
};

export const DEFAULT_PLAYER_LABELS_ZH_CN: Readonly<PlayerLabels> = {
	play: "播放",
	pause: "暂停",
	mute: "静音",
	unmute: "取消静音",
	seek: "进度",
	volume: "音量",
	rate: "倍速",
	fullscreen: "全屏",
	exitFullscreen: "退出全屏",
	loading: "加载中",
	error: "播放失败",
	diagnostics: "传输诊断",
	engine: "内核",
	engineNative: "原生",
	engineMellow: "Mellow",
	requests: "请求数",
	transferred: "已传输",
	hardware: "硬件解码",
	hardwareEnabled: "已启用",
	hardwareDisabled: "未启用",
	startup: "首帧耗时",
	seekLatency: "跳转延迟",
};

/** Self-contained default label sets for host sites without custom theme i18n keys. */
export function getDefaultPlayerLabels(lang = "en"): PlayerLabels {
	const normalized = lang.trim().toLowerCase();
	if (normalized.startsWith("zh")) {
		return { ...DEFAULT_PLAYER_LABELS_ZH_CN };
	}
	return { ...DEFAULT_PLAYER_LABELS_EN };
}

const ENGINE_PREFERENCES = new Set(["auto", "native", "mellow"]);

function normalizeEngine(value: PlayerOptionsInput["engine"]) {
	return value && ENGINE_PREFERENCES.has(value) ? value : "auto";
}

/**
 * Accepts only the two shapes a dynamic `import()` can resolve from any route:
 * a site-root path or an absolute URL. Everything else disables the Mellow
 * engine rather than failing at play time with an opaque module error.
 */
export function normalizeEngineUrl(value: unknown): string | null {
	if (typeof value !== "string") return null;
	const url = value.trim();
	if (!url) return null;
	if (url.startsWith("//")) return null;
	if (url.startsWith("/")) return url;
	try {
		const protocol = new URL(url).protocol;
		return protocol === "https:" || protocol === "http:" ? url : null;
	} catch {
		return null;
	}
}

function normalizeTimeout(value: unknown): number {
	if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
		return DEFAULT_ENGINE_TIMEOUT_MS;
	}
	return Math.floor(value);
}

function normalizeRouteFilter(value: unknown): string[] {
	if (!Array.isArray(value)) return [];
	return value
		.filter((entry): entry is string => typeof entry === "string")
		.map((entry) => entry.trim())
		.filter((entry) => entry.length > 0);
}

/**
 * Ticketing needs both halves to be worth anything: an endpoint nobody
 * answers, or hosts nobody serves, would only add a doomed request in front
 * of every embed. Either half missing — or malformed — disables the whole
 * route rather than degrading at play time.
 */
export function normalizeTicketConfig(
	value: PlayerOptionsInput["ticket"],
): PlayerTicketConfig | null {
	if (!value || typeof value !== "object") return null;
	const endpoint = normalizeEngineUrl(value.endpoint);
	if (!endpoint) return null;
	const hosts = normalizeRouteFilter(value.hosts)
		.map((host) => host.toLowerCase())
		.filter((host) => host.length > 0);
	if (hosts.length === 0) return null;
	return { endpoint, hosts: [...new Set(hosts)] };
}

function collectLabels(input: Partial<PlayerLabels> | undefined): {
	labels: PlayerLabels;
	missing: (keyof PlayerLabels)[];
} {
	const source = input ?? {};
	const labels = {} as PlayerLabels;
	const missing: (keyof PlayerLabels)[] = [];

	for (const key of PLAYER_LABEL_KEYS) {
		const value = source[key];
		if (typeof value !== "string" || value.trim() === "") {
			missing.push(key);
			labels[key] = "";
			continue;
		}
		// An accessible name never wants the padding a translation string
		// sometimes carries.
		labels[key] = value.trim();
	}

	return { labels, missing };
}

/**
 * Turns author configuration into either a ready-to-run config or a refusal
 * that names what to fix. Explicit disabling wins over missing labels so a
 * host that turned the plugin off is never told about its labels.
 */
export function resolvePlayerConfig(
	input: PlayerOptionsInput = {},
): PlayerConfigResolution {
	const { labels, missing } = collectLabels(input.labels);

	if (input.enabled === false) {
		return {
			enabled: false,
			reason: "disabled",
			missingLabels: missing,
			config: null,
		};
	}

	if (missing.length > 0) {
		return {
			enabled: false,
			reason: "incomplete-labels",
			missingLabels: missing,
			config: null,
		};
	}

	return {
		enabled: true,
		reason: null,
		missingLabels: [],
		config: {
			engine: normalizeEngine(input.engine),
			engineUrl: normalizeEngineUrl(input.engineUrl),
			engineTimeoutMs: normalizeTimeout(input.engineTimeoutMs),
			diagnostics: input.diagnostics === true,
			labels,
			routeFilter: normalizeRouteFilter(input.routeFilter),
			ticket: normalizeTicketConfig(input.ticket),
		},
	};
}
