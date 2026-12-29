import { describe, expect, it } from "vitest";

import type { Release } from "./releases.ts";
import { chooseRelease, compareVersions, hasItem, isVersion } from "./releases.ts";

const RELEASES: Array<Release> = [
	{ version: "1.0.0", uploadedAt: "2026-01-10T00:00:00.000Z", items: ["data-table"] },
	{ version: "1.1.0", uploadedAt: "2026-06-01T00:00:00.000Z", items: ["data-table", "kanban"] },
	// A fix to the old line, uploaded after the new one.
	{ version: "2.0.0", uploadedAt: "2027-03-01T00:00:00.000Z", items: ["data-table", "kanban"] },
	{ version: "1.1.1", uploadedAt: "2027-03-02T00:00:00.000Z", items: ["data-table", "kanban"] },
];
const at = (date: string) => Date.parse(date);
/** Made 13 months before the last upload, so its year ended between 1.1.0 and 2.0.0. */
const PAST = at("2026-02-02T09:30:00.000Z");
const CURRENT = at("2026-12-01T00:00:00.000Z");

describe("chooseRelease", () => {
	it("gives a key in its year the newest version, by version and not by upload", () => {
		expect(chooseRelease(RELEASES, "data-table", undefined, CURRENT)).toEqual({
			kind: "serve",
			version: "2.0.0",
		});
	});

	it("takes 1.10.0 for newer than 1.9.0, and a release for newer than its pre-release", () => {
		const releases = ["1.10.0", "1.9.0", "1.10.1-beta.2"].map((version) => ({
			version,
			uploadedAt: "2026-06-01T00:00:00.000Z",
			items: ["data-table"],
		}));
		expect(chooseRelease(releases, "data-table", undefined, CURRENT)).toEqual({
			kind: "serve",
			version: "1.10.1-beta.2",
		});
		expect(chooseRelease(releases.slice(0, 2), "data-table", undefined, CURRENT)).toEqual({
			kind: "serve",
			version: "1.10.0",
		});
	});

	it.each(["1.0.0", "1.1.0", "1.1.1", "2.0.0"])("gives a key in its year %s", (version) => {
		expect(chooseRelease(RELEASES, "data-table", version, CURRENT)).toEqual({
			kind: "serve",
			version,
		});
	});

	it("gives a key past its year the newest version of that year", () => {
		expect(chooseRelease(RELEASES, "data-table", undefined, PAST)).toEqual({
			kind: "serve",
			version: "1.1.0",
		});
	});

	it("gives a key past its year a version from before it was made", () => {
		expect(chooseRelease(RELEASES, "data-table", "1.0.0", PAST)).toEqual({
			kind: "serve",
			version: "1.0.0",
		});
	});

	it.each(["2.0.0", "1.1.1"])("refuses a key past its year %s, with what it covers", (version) => {
		expect(chooseRelease(RELEASES, "data-table", version, PAST)).toEqual({
			kind: "ended",
			updatesUntil: "2027-02-02",
			newest: "1.1.0",
		});
	});

	it("covers a version uploaded in the year's last millisecond, and not the next", () => {
		const made = at("2026-03-01T00:00:00.000Z");
		expect(chooseRelease(RELEASES, "data-table", "2.0.0", made).kind).toBe("serve");
		expect(chooseRelease(RELEASES, "data-table", "2.0.0", made - 1).kind).toBe("ended");
	});

	it("ends a key made on a leap day on the first of March", () => {
		const choice = chooseRelease(RELEASES, "data-table", "2.0.0", at("2024-02-29T12:00:00.000Z"));
		expect(choice).toEqual({ kind: "ended", updatesUntil: "2025-03-01", newest: undefined });
	});

	it.each([undefined, "1.0.0", "1.1.0", "9.9.9"])(
		"names no version when the item came out after the year, asked for %s",
		(asked) => {
			// 1.0.0 is in the key's year, and has no kanban to install.
			expect(chooseRelease(RELEASES, "kanban", asked, at("2025-02-01T00:00:00.000Z"))).toEqual({
				kind: "ended",
				updatesUntil: "2026-02-01",
				newest: undefined,
			});
		},
	);

	it("names the newest version with the item, and not a newer one without it", () => {
		const releases = [...RELEASES, { ...RELEASES[0], version: "1.2.0", items: ["data-table"] }];
		// 1.2.0 is the newest the key covers, and kanban's newest there is 1.1.0.
		expect(chooseRelease(releases, "kanban", "2.0.0", PAST)).toEqual({
			kind: "ended",
			updatesUntil: "2027-02-02",
			newest: "1.1.0",
		});
	});

	it.each([
		["a version that was never uploaded", "data-table", "1.0.5", CURRENT, "2.0.0"],
		["a version older than the item", "kanban", "1.0.0", CURRENT, "2.0.0"],
		["a later one, past the year", "data-table", "3.0.0", PAST, "1.1.0"],
		["something that's no version", "data-table", "../1.0.0", CURRENT, "2.0.0"],
		["nothing", "data-table", "", CURRENT, "2.0.0"],
	])("says %s isn't there, with the newest that is", (_name, item, version, made, newest) => {
		expect(chooseRelease(RELEASES, item, version, made)).toEqual({
			kind: "unknownVersion",
			newest,
		});
	});
});

describe("hasItem", () => {
	it("finds an item any version has", () => {
		expect(hasItem(RELEASES, "kanban")).toBe(true);
		expect(hasItem(RELEASES, "calendar")).toBe(false);
		expect(hasItem([], "kanban")).toBe(false);
	});
});

describe("versions", () => {
	it("orders them as numbers, with a pre-release before its release", () => {
		const versions = ["1.10.0", "1.2.0", "2.0.0", "2.0.0-rc.2", "2.0.0-beta.11", "2.0.0-rc.10"];
		expect(versions.sort(compareVersions)).toEqual([
			"1.2.0",
			"1.10.0",
			"2.0.0-beta.11",
			"2.0.0-rc.2",
			"2.0.0-rc.10",
			"2.0.0",
		]);
	});

	it.each(["1.2.0", "2.0.0-beta.1", "0.0.0"])("takes %s", (version) => {
		expect(isVersion(version)).toBe(true);
	});

	it.each(["", "1.2", "v1.2.0", "1.2.0-beta", "1.2.0+build", "1.2.0\n", "latest", "../1.2.0"])(
		"refuses %j",
		(version) => {
			expect(isVersion(version)).toBe(false);
		},
	);
});
