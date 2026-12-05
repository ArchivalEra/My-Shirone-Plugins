import type {
	FeedItem,
	MergeFeedOptions,
	MomentTileLayout,
	MomentTileVariant,
} from "./types.js";

export type {
	FeedItem,
	MergeFeedOptions,
	MomentAuthor,
	MomentFeedItem,
	MomentTileLayout,
	MomentTileVariant,
	PostFeedItem,
} from "./types.js";

export const MAX_MOMENT_TILES = 6;

function toValidDate(value: unknown): Date {
	if (value instanceof Date) {
		return Number.isNaN(value.getTime()) ? new Date(0) : value;
	}
	if (typeof value === "string" || typeof value === "number") {
		const parsed = new Date(value);
		return Number.isNaN(parsed.getTime()) ? new Date(0) : parsed;
	}
	return new Date(0);
}

function defaultPostId(post: unknown): string {
	return String((post as { id?: unknown })?.id ?? "");
}

function defaultPostPinned(post: unknown): boolean {
	return Boolean((post as { data?: { pinned?: unknown }; pinned?: unknown })?.data?.pinned ?? (post as { pinned?: unknown })?.pinned);
}

function defaultPostPublished(post: unknown): Date {
	const rec = post as { data?: { published?: unknown }; published?: unknown };
	return toValidDate(rec?.data?.published ?? rec?.published);
}

function defaultMomentId(moment: unknown): string {
	return String((moment as { id?: unknown })?.id ?? "");
}

function defaultMomentPinned(moment: unknown): boolean {
	return Boolean((moment as { pinned?: unknown })?.pinned);
}

function defaultMomentPublished(moment: unknown): Date {
	return toValidDate((moment as { published?: unknown })?.published);
}

/**
 * Merge blog posts and micro-moments into a single sorted timeline feed.
 *
 * Ordering rules:
 * 1. Pinned entries (posts or moments) always precede unpinned entries.
 * 2. Within the same pin bucket, entries sort by `published` descending.
 * 3. Identical timestamps break ties deterministically by `id` ascending.
 */
export function mergeFeed<TPost, TMoment>(
	posts: readonly TPost[],
	moments: readonly TMoment[],
	options: MergeFeedOptions<TPost, TMoment> = {},
): FeedItem<TPost, TMoment>[] {
	const getPostId = options.getPostId ?? defaultPostId;
	const getPostPinned = options.getPostPinned ?? defaultPostPinned;
	const getPostPublished = options.getPostPublished ?? defaultPostPublished;
	const getMomentId = options.getMomentId ?? defaultMomentId;
	const getMomentPinned = options.getMomentPinned ?? defaultMomentPinned;
	const getMomentPublished = options.getMomentPublished ?? defaultMomentPublished;

	const feed: FeedItem<TPost, TMoment>[] = [
		...posts.map((post) => ({
			type: "post" as const,
			id: getPostId(post),
			pinned: getPostPinned(post),
			published: toValidDate(getPostPublished(post)),
			data: post,
		})),
		...moments.map((moment) => ({
			type: "moment" as const,
			id: getMomentId(moment),
			pinned: getMomentPinned(moment),
			published: toValidDate(getMomentPublished(moment)),
			data: moment,
		})),
	];

	feed.sort((a, b) => {
		if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
		const timeDiff = b.published.getTime() - a.published.getTime();
		if (timeDiff !== 0) return timeDiff;
		return a.id.localeCompare(b.id);
	});

	return feed;
}

/** Derive responsive gallery variant and capped tile count for feed moments. */
export function resolveMomentTileLayout(imageCount: number): MomentTileLayout {
	const safeCount = Number.isFinite(imageCount) && imageCount > 0 ? Math.floor(imageCount) : 0;
	const variant: MomentTileVariant =
		safeCount === 1
			? "single"
			: safeCount === 3
				? "mosaic"
				: safeCount <= 4
					? "pair"
					: "trio";
	const visibleCount = Math.min(safeCount, MAX_MOMENT_TILES);
	const remainder = Math.max(0, safeCount - MAX_MOMENT_TILES);
	return { variant, visibleCount, remainder };
}

/** Responsive `sizes` attribute matching each gallery variant. */
export function getMomentTileSizes(
	variant: MomentTileVariant,
	index: number,
): string {
	if (variant === "single") {
		return "(max-width: 639px) calc(100vw - 6.25rem), 480px";
	}
	if (variant === "pair") {
		return "(max-width: 639px) calc((100vw - 6.75rem) / 2), 240px";
	}
	if (variant === "mosaic" && index === 0) {
		return "(max-width: 639px) calc((100vw - 6.75rem) * 0.66), 320px";
	}
	if (variant === "mosaic") {
		return "(max-width: 639px) calc((100vw - 6.75rem) * 0.33), 160px";
	}
	return "(max-width: 639px) calc((100vw - 7.25rem) / 3), 200px";
}

/** Format author badge text (`Moments` or `Moments · Category`). */
export function formatFeedMomentBadge(
	momentsLabel: string,
	category?: string,
): string {
	const trimmed = typeof category === "string" ? category.trim() : "";
	return trimmed ? `${momentsLabel} · ${trimmed}` : momentsLabel;
}
