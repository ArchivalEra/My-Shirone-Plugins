import test from "node:test";
import assert from "node:assert/strict";

import {
	applyLiveInventory,
	formatInventoryTimeUtc,
	getProjectUiLabels,
	mergeProjectsWithInventory,
	repoNameFromRepository,
	sanitizeRepoInventory,
} from "../dist/index.js";

test("repoNameFromRepository extracts GitHub repository name and rejects others", () => {
	assert.equal(
		repoNameFromRepository("https://github.com/ArchivalEra/Shirone-personalized.git"),
		"Shirone-personalized",
	);
	assert.equal(
		repoNameFromRepository("https://github.com/LyraVoid/Shirone/"),
		"Shirone",
	);
	assert.equal(repoNameFromRepository("https://gitlab.com/org/repo"), null);
	assert.equal(repoNameFromRepository("not a url"), null);
	assert.equal(repoNameFromRepository(undefined), null);
});

test("mergeProjectsWithInventory joins inventory, prefers siteIcon, drops missing owner repos, keeps external", () => {
	const items = [
		{
			key: "shirone-site",
			title: "Blog Repo",
			summary: "Editorial summary",
			category: "other",
			phase: "shipped",
			technologies: ["Astro"],
			icon: "material-symbols:book",
			repository: "https://github.com/ArchivalEra/Shirone-personalized",
		},
		{
			key: "private-or-excluded",
			title: "Private Repo",
			summary: "Should be omitted",
			category: "tool",
			technologies: [],
			repository: "https://github.com/ArchivalEra/secret-repo",
		},
		{
			key: "upstream-shirone",
			title: "Upstream Shirone",
			summary: "External reference",
			category: "theme",
			technologies: ["Astro"],
			repository: "https://github.com/LyraVoid/Shirone",
		},
	];

	const inventory = sanitizeRepoInventory({
		generatedAt: "2026-12-05T07:00:00.000Z",
		acceleratedDirs: ["demo"],
		entries: [
			{
				name: "Shirone-personalized",
				pages: "ready",
				accelerated: true,
				pushedAt: "2026-12-01T12:00:00Z",
				status: "built",
				description: "Raw description",
				language: "TypeScript",
				url: "https://github.com/ArchivalEra/Shirone-personalized",
				icon: "data:image/svg+xml;base64,repo",
				siteIcon: "data:image/png;base64,site",
				category: "site",
			},
			{
				name: "auto-tool",
				pages: "absent",
				accelerated: false,
				pushedAt: "2025-11-10T08:00:00Z",
				status: null,
				description: "Machine tool",
				language: "Python",
				url: "https://github.com/ArchivalEra/auto-tool",
				icon: "",
				category: "tool",
			},
		],
	});

	assert.ok(inventory);
	const merged = mergeProjectsWithInventory({ items, inventory });

	assert.equal(merged.length, 3);
	assert.equal(merged[0].title, "Blog Repo");
	assert.equal(merged[0].category, "site");
	assert.equal(merged[0].year, "2026");
	assert.equal(merged[0].icon, "data:image/png;base64,site");
	assert.equal(merged[0].isSiteIcon, true);
	assert.deepEqual(merged[0].state, {
		pages: "ready",
		accelerated: true,
		pushedAt: "2026-12-01T12:00:00Z",
	});

	assert.equal(merged[1].key, "auto-tool");
	assert.deepEqual(merged[1].technologies, ["Python"]);
	assert.equal(merged[2].key, "upstream-shirone");
});

test("mergeProjectsWithInventory falls back cleanly when inventory is null", () => {
	const items = [
		{
			key: "a",
			title: "A",
			summary: "S",
			category: "app",
			technologies: [],
			cover: "/cover.png",
		},
	];
	const merged = mergeProjectsWithInventory({
		items,
		inventory: null,
		resolveUrl: (p) => `/MangoMesa${p}`,
	});
	assert.equal(merged[0].cover, "/MangoMesa/cover.png");
});

test("applyLiveInventory updates state without mutating unrelated cards", () => {
	const cards = [
		{
			key: "demo",
			title: "Demo",
			summary: "",
			category: "tool",
			technologies: [],
			repository: "https://github.com/ArchivalEra/demo",
			state: { pages: "pending", accelerated: false, pushedAt: "2026-01-01T00:00:00Z" },
		},
	];
	const updated = applyLiveInventory(cards, {
		generatedAt: "2026-12-05T07:30:00Z",
		acceleratedDirs: ["demo"],
		entries: [
			{
				name: "demo",
				pages: "ready",
				accelerated: true,
				pushedAt: "2026-12-05T07:00:00Z",
				status: "built",
				description: "",
				language: null,
				url: "https://github.com/ArchivalEra/demo",
				icon: "",
			},
		],
	});
	assert.equal(updated[0].state?.pages, "ready");
	assert.equal(updated[0].state?.accelerated, true);
});

test("formatInventoryTimeUtc formats UTC stably and labels resolve by locale", () => {
	assert.equal(formatInventoryTimeUtc("2026-12-05T07:09:00Z"), "2026-12-05 07:09 UTC");
	assert.equal(getProjectUiLabels("zh_CN").mirrorReady, "镜像可用");
	assert.equal(getProjectUiLabels("en").mirrorReady, "Mirror ready");
});
