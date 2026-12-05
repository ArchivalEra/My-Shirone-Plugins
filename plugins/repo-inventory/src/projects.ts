import type { RepoInventory, RepoPagesState } from "./index.js";

export type ProjectPhase = "shipped" | "building" | "exploring";

export interface ProjectCategory {
	key: string;
	label: string;
	icon?: string;
}

export interface ProjectMirrorState {
	pages: RepoPagesState;
	accelerated: boolean;
	pushedAt: string;
}

export interface ProjectItem {
	enable?: boolean;
	key: string;
	title: string;
	summary: string;
	category: ProjectCategory["key"];
	phase?: ProjectPhase;
	technologies: string[];
	icon?: string;
	cover?: string;
	coverAlt?: string;
	featured?: boolean;
	website?: string;
	repository?: string;
	year?: string;
	state?: ProjectMirrorState;
	isSiteIcon?: boolean;
}

export interface ProjectsConfigLike {
	disabledKeys?: readonly string[];
	items?: readonly ProjectItem[];
}

export interface ProjectUiLabels {
	mirrorReady: string;
	mirrorReadme: string;
	mirrorPending: string;
	mirrorAccelerated: string;
	refresh: string;
	refreshing: string;
	refreshFailed: string;
	updatedPrefix: string;
}

const ZH_CN_LABELS: ProjectUiLabels = {
	mirrorReady: "镜像可用",
	mirrorReadme: "仅 README",
	mirrorPending: "构建中",
	mirrorAccelerated: "直连加速",
	refresh: "刷新镜像状态",
	refreshing: "正在刷新…",
	refreshFailed: "刷新失败",
	updatedPrefix: "数据更新于",
};

const EN_LABELS: ProjectUiLabels = {
	mirrorReady: "Mirror ready",
	mirrorReadme: "README only",
	mirrorPending: "Pending",
	mirrorAccelerated: "Edge accelerated",
	refresh: "Refresh status",
	refreshing: "Refreshing...",
	refreshFailed: "Refresh failed",
	updatedPrefix: "Updated",
};

export function getProjectUiLabels(lang = "en"): ProjectUiLabels {
	const normalized = lang.trim().toLowerCase();
	if (normalized.startsWith("zh")) return { ...ZH_CN_LABELS };
	return { ...EN_LABELS };
}

/** Extract GitHub repository name from URL; returns null for non-GitHub or malformed URLs. */
export function repoNameFromRepository(repository?: string): string | null {
	if (!repository) return null;
	try {
		const parsed = new URL(repository);
		if (parsed.hostname.toLowerCase() !== "github.com") return null;
		const name = parsed.pathname
			.replace(/^\/+|\/+$/g, "")
			.split("/")[1]
			?.replace(/\.git$/i, "");
		return name || null;
	} catch {
		return null;
	}
}

/** Validate and normalize a parsed snapshot payload; malformed snapshots yield null. */
export function sanitizeRepoInventory(raw: unknown): RepoInventory | null {
	if (!raw || typeof raw !== "object") return null;
	const candidate = raw as Partial<RepoInventory>;
	if (
		typeof candidate.generatedAt !== "string" ||
		!Array.isArray(candidate.entries)
	) {
		return null;
	}
	const entries = candidate.entries
		.filter(
			(item) =>
				item &&
				typeof item.name === "string" &&
				(item.pages === "ready" ||
					item.pages === "absent" ||
					item.pages === "pending"),
		)
		.map((item) => ({
			...item,
			description: typeof item.description === "string" ? item.description : "",
			language: typeof item.language === "string" ? item.language : null,
			url: typeof item.url === "string" ? item.url : "",
			icon: typeof item.icon === "string" ? item.icon : "",
		}));

	return {
		generatedAt: candidate.generatedAt,
		acceleratedDirs: Array.isArray(candidate.acceleratedDirs)
			? candidate.acceleratedDirs.filter(
					(dir): dir is string => typeof dir === "string",
				)
			: [],
		entries,
	};
}

function ownerOfInventory(inventory: RepoInventory | null): string | null {
	const first = inventory?.entries?.[0]?.url;
	if (!first) return null;
	try {
		return new URL(first).pathname.split("/").filter(Boolean)[0] ?? null;
	} catch {
		return null;
	}
}

function isOwnerRepo(
	repository: string | undefined,
	owner: string | null,
): boolean {
	if (!repository || !owner) return false;
	try {
		const url = new URL(repository);
		const first = url.pathname.split("/").filter(Boolean)[0] ?? "";
		return first.toLowerCase() === owner.toLowerCase();
	} catch {
		return false;
	}
}

function filterProjects(
	items: readonly ProjectItem[],
	disabledKeys?: readonly string[],
): ProjectItem[] {
	const enabled = items.filter((item) => item.enable !== false);
	if (!disabledKeys || disabledKeys.length === 0) return [...enabled];
	const disabled = new Set(disabledKeys);
	return enabled.filter((item) => !disabled.has(item.key));
}

export interface MergeProjectsOptions {
	config?: ProjectsConfigLike;
	items?: readonly ProjectItem[];
	inventory?: RepoInventory | null;
	resolveUrl?: (path: string) => string;
}

/**
 * Join curated editorial project items with the build-time GitHub repository inventory.
 *
 * - When `inventory` is present, curated copy enhances matching public repos and
 *   non-owner external repos are preserved, while owner repos missing from the
 *   inventory (private/deleted/excluded) are omitted.
 * - When `inventory` is null/absent, curated items pass through unchanged.
 */
export function mergeProjectsWithInventory(
	options: MergeProjectsOptions,
): ProjectItem[] {
	const source = options.items ?? options.config?.items ?? [];
	const filtered = filterProjects(source, options.config?.disabledKeys);
	const resolveCoverUrl = options.resolveUrl ?? ((p: string) => p);
	const inventory = options.inventory ?? null;

	if (!inventory) {
		return filtered.map((item) => ({
			...item,
			cover: item.cover
				? item.cover.startsWith("/")
					? resolveCoverUrl(item.cover)
					: item.cover
				: undefined,
		}));
	}

	const copyByRepo = new Map<string, ProjectItem>();
	for (const item of filtered) {
		const name = repoNameFromRepository(item.repository);
		if (name) copyByRepo.set(name, item);
	}

	const cards: ProjectItem[] = inventory.entries.map((entry) => {
		const copy = copyByRepo.get(entry.name);
		return {
			...(copy ?? {
				key: entry.name,
				title: entry.name,
				summary: entry.description ?? "",
				technologies: entry.language ? [entry.language] : [],
			}),
			key: copy?.key ?? entry.name,
			repository: copy?.repository ?? entry.url,
			category: entry.category ?? copy?.category ?? "other",
			year: entry.pushedAt.slice(0, 4),
			cover: copy?.cover
				? copy.cover.startsWith("/")
					? resolveCoverUrl(copy.cover)
					: copy.cover
				: undefined,
			...(entry.siteIcon
				? { icon: entry.siteIcon, isSiteIcon: true }
				: { icon: entry.icon || copy?.icon || undefined }),
			state: {
				pages: entry.pages,
				accelerated: entry.accelerated,
				pushedAt: entry.pushedAt,
			},
		};
	});

	const owner = ownerOfInventory(inventory);
	const inventoryNames = new Set(inventory.entries.map((e) => e.name));
	const external = filtered
		.filter((item) => {
			const name = repoNameFromRepository(item.repository);
			if (!name) return false;
			if (inventoryNames.has(name)) return false;
			return !isOwnerRepo(item.repository, owner);
		})
		.map((item) => ({
			...item,
			cover: item.cover
				? item.cover.startsWith("/")
					? resolveCoverUrl(item.cover)
					: item.cover
				: undefined,
		}));

	return [...cards, ...external];
}

/** Update mirror state fields on existing project cards from a freshly fetched snapshot. */
export function applyLiveInventory(
	items: readonly ProjectItem[],
	liveInventory: RepoInventory,
): ProjectItem[] {
	const byName = new Map(liveInventory.entries.map((entry) => [entry.name, entry]));
	return items.map((item) => {
		const name = repoNameFromRepository(item.repository);
		const found = name ? byName.get(name) : undefined;
		return found
			? {
					...item,
					state: {
						pages: found.pages,
						accelerated: found.accelerated,
						pushedAt: found.pushedAt,
					},
				}
			: item;
	});
}

/** Deterministic UTC timestamp string shared between SSR and client hydration. */
export function formatInventoryTimeUtc(iso: string): string {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;
	const pad = (value: number) => String(value).padStart(2, "0");
	return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
}
