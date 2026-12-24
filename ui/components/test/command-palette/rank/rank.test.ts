import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import { rank, search, tidy } from "../../../src/components/command-palette/rank";
import type { Command } from "../../../src/components/command-palette/types.ts";
import RankCase from "./RankCase.uf.tsx";

const named = (label: string, keywords?: Array<string>): Command => ({
	value: label,
	label,
	keywords,
});
const place = (label: string, text: string, keywords?: Array<string>) =>
	rank(named(label, keywords), text);

/** Sections of commands, by their labels. A label with a `-` in front is disabled. */
const sections = (...groups: Array<Array<string>>) =>
	groups.map((labels) => ({
		rows: labels.map((label) => ({
			option: { ...named(label.replace(/^-/, "")), disabled: label.startsWith("-") },
		})),
	}));
const found = (groups: ReturnType<typeof sections>, text: string) =>
	search(groups, text).map((section) => section.rows.map((row) => row.option.label));

describeTargets("command-palette/rank", () => {
	it("renders the harness the same everywhere", async () => {
		const view = await mountScenario(RankCase, "default");
		await view.expectParity("default");
		expect(view.container.querySelector('[data-testid="commands"]')).not.toBeNull();
	});

	it("command-palette/ranked: 0 is the whole name, whatever its case, accents and spaces", () => {
		expect(place("Export", "export")).toBe(0);
		expect(place("Résumé", " RESUME ")).toBe(0);
		expect(place("New project", "new   project")).toBe(0);
	});

	it("command-palette/ranked: 1 is the start of the name", () => {
		expect(place("Export project", "exp")).toBe(1);
		expect(place("Export project", "export p")).toBe(1);
	});

	it("command-palette/ranked: 2 is the start of each word, in any order", () => {
		expect(place("New project", "proj")).toBe(2);
		expect(place("New project", "proj new")).toBe(2);
		expect(place("Sign-in settings", "in")).toBe(2);
		expect(place("Новый проект", "про")).toBe(2);
	});

	it("command-palette/ranked: 3 is anywhere in the name", () => {
		expect(place("Import list", "port")).toBe(3);
	});

	it("command-palette/ranked: 4 is a keyword, or a word of the name with one of its keywords", () => {
		expect(place("New project", "create", ["create"])).toBe(4);
		expect(place("New project", "reat", ["create"])).toBe(4);
		expect(place("New project", "create proj", ["create"])).toBe(4);
	});

	it("command-palette/ranked and command-palette/forgiving-search: 5 is one typo in a word of four letters or more", () => {
		// Two letters swapped, one wrong, one too many and one left out.
		for (const typo of ["stetings", "settimgs", "setttings", "setings"]) {
			expect(place("Open settings", typo), typo).toBe(5);
		}
		expect(place("New project", "craete", ["create"])).toBe(5);
	});

	it("finds nothing for two typos, a typo in a short word, or a word that isn't there", () => {
		expect(place("Open settings", "stetigns")).toBeUndefined();
		expect(place("New project", "nwe")).toBeUndefined();
		expect(place("New project", "new team")).toBeUndefined();
		expect(place("New project", "!!!!")).toBeUndefined();
	});

	it("puts the best match first, and leaves ones as good as each other in their order", () => {
		expect(found(sections(["Import", "Port scan", "Port", "Support", "A port"]), "port")).toEqual([
			["Port", "Port scan", "A port", "Import", "Support"],
		]);
	});

	it("puts the group with the best command that can run first, and one with none last", () => {
		expect(found(sections(["-Port"], ["Import"], ["Port scan"]), "port")).toEqual([
			["Port scan"],
			["Import"],
			["Port"],
		]);
	});

	it("command-palette/shown-once: a command in two groups shows in the first", () => {
		expect(found(sections(["Archive"], ["New archive", "Archive"], ["Print"]), "arch")).toEqual([
			["Archive"],
			["New archive"],
		]);
	});

	it("reads text without the spaces around it, or more than one between its words", () => {
		expect(tidy("  new \t project ")).toBe("new project");
	});
});
