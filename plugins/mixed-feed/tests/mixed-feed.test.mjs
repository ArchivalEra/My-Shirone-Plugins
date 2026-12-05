import test from "node:test";
import assert from "node:assert/strict";

import {
	MAX_MOMENT_TILES,
	formatFeedMomentBadge,
	getMomentTileSizes,
	mergeFeed,
	resolveMomentTileLayout,
} from "../dist/index.js";

test("mergeFeed orders unpinned posts and moments descending by published timestamp", () => {
	const posts = [
		{ id: "post-old", data: { published: new Date("2026-09-01T10:00:00Z"), pinned: false } },
		{ id: "post-new", data: { published: new Date("2026-09-10T10:00:00Z"), pinned: false } },
	];
	const moments = [
		{ id: "moment-mid", published: "2026-09-05T10:00:00Z", pinned: false },
	];

	const result = mergeFeed(posts, moments);
	assert.deepEqual(
		result.map((item) => [item.type, item.id]),
		[
			["post", "post-new"],
			["moment", "moment-mid"],
			["post", "post-old"],
		],
	);
});

test("mergeFeed floats pinned posts and pinned moments above all unpinned items", () => {
	const posts = [
		{ id: "post-latest-unpinned", data: { published: "2026-10-01T00:00:00Z", pinned: false } },
		{ id: "post-old-pinned", data: { published: "2026-01-01T00:00:00Z", pinned: true } },
	];
	const moments = [
		{ id: "moment-new-pinned", published: "2026-02-01T00:00:00Z", pinned: true },
	];

	const result = mergeFeed(posts, moments);
	assert.deepEqual(
		result.map((item) => item.id),
		["moment-new-pinned", "post-old-pinned", "post-latest-unpinned"],
	);
});

test("mergeFeed breaks timestamp ties deterministically by id", () => {
	const sameTime = "2026-09-18T12:00:00Z";
	const posts = [{ id: "b-post", data: { published: sameTime } }];
	const moments = [{ id: "a-moment", published: sameTime }];

	const result = mergeFeed(posts, moments);
	assert.deepEqual(
		result.map((item) => item.id),
		["a-moment", "b-post"],
	);
});

test("mergeFeed supports custom accessors", () => {
	const posts = [{ slug: "p1", at: 1700000000000, top: false }];
	const moments = [{ key: "m1", at: 1700000005000, top: true }];

	const result = mergeFeed(posts, moments, {
		getPostId: (p) => p.slug,
		getPostPinned: (p) => p.top,
		getPostPublished: (p) => p.at,
		getMomentId: (m) => m.key,
		getMomentPinned: (m) => m.top,
		getMomentPublished: (m) => m.at,
	});
	assert.deepEqual(
		result.map((item) => item.id),
		["m1", "p1"],
	);
});

test("resolveMomentTileLayout maps image counts to grid variants and tile caps", () => {
	assert.deepEqual(resolveMomentTileLayout(1), {
		variant: "single",
		visibleCount: 1,
		remainder: 0,
	});
	assert.deepEqual(resolveMomentTileLayout(2), {
		variant: "pair",
		visibleCount: 2,
		remainder: 0,
	});
	assert.deepEqual(resolveMomentTileLayout(3), {
		variant: "mosaic",
		visibleCount: 3,
		remainder: 0,
	});
	assert.deepEqual(resolveMomentTileLayout(4), {
		variant: "pair",
		visibleCount: 4,
		remainder: 0,
	});
	assert.deepEqual(resolveMomentTileLayout(9), {
		variant: "trio",
		visibleCount: MAX_MOMENT_TILES,
		remainder: 3,
	});
});

test("getMomentTileSizes distinguishes mosaic hero from secondary tiles", () => {
	assert.match(getMomentTileSizes("single", 0), /480px/);
	assert.match(getMomentTileSizes("mosaic", 0), /320px/);
	assert.match(getMomentTileSizes("mosaic", 1), /160px/);
	assert.match(getMomentTileSizes("trio", 2), /200px/);
});

test("formatFeedMomentBadge appends trimmed category when present", () => {
	assert.equal(formatFeedMomentBadge("说说", "折腾"), "说说 · 折腾");
	assert.equal(formatFeedMomentBadge("Moments", "   "), "Moments");
	assert.equal(formatFeedMomentBadge("Moments"), "Moments");
});
