import { styleframe } from "@styleframe/core";
import type { Selector } from "@styleframe/core";
import { useDesignTokensPreset } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { useAlertRecipe } from "../alert/index";
import { useFormRecipe } from "./index";

const DARK = ':is(.dark-theme, [data-theme="dark"])';

/**
 * The Form page asks for 4.5:1 for every word the Form adds, links included (`form/contrast`, WCAG
 * 1.4.3), and 3:1 for the summary's icon and for the focus rings of the summary and its links
 * (`form/mark-contrast` and `form/focus-visible`, WCAG 1.4.11). The summary is a `subtle` error Alert,
 * so its colors are read from the Alert's recipe, as the browser would resolve them.
 */
describe("form contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useAlertRecipe(s);
	useFormRecipe(s);
	const darkTheme = s.root.themes.find((theme) => theme.name === "dark");

	function resolve(token: string, dark: boolean): string {
		if (!token.startsWith("@")) {
			return token;
		}
		const name = token.slice(1);
		const variable =
			(dark && darkTheme?.variables.find((v) => v.name === name)) ||
			s.root.variables.find((v) => v.name === name);
		if (!variable) {
			throw new Error(`Unknown token ${token}`);
		}
		return read(variable.value, dark);
	}
	function read(value: unknown, dark: boolean): string {
		return typeof value === "object" && value !== null && "name" in value
			? resolve(`@${String(value.name)}`, dark)
			: resolve(String(value), dark);
	}

	const rules = (query: string) =>
		s.root.children.filter(
			(child): child is Selector => child.type === "selector" && child.query === query,
		);

	/** What the Alert's rules set for the summary in a theme, the last one winning. */
	function summary(dark: boolean) {
		const queries = [".alert", '.alert[data-type="error"]'].flatMap((target) => [
			`:where(${target})`,
			...(dark ? [`:where(${DARK} ${target})`] : []),
		]);
		const set = new Map<string, string>();
		for (const query of queries) {
			for (const rule of rules(query)) {
				for (const { name, value } of rule.variables) {
					set.set(name, read(value, dark));
				}
				for (const [name, value] of Object.entries(rule.declarations)) {
					set.set(name, read(value, dark));
				}
			}
		}
		return {
			text: set.get("color")!,
			background: set.get("alert.background")!,
			icon: set.get("alert.icon.color")!,
		};
	}

	const themes = [
		{ theme: "light", dark: false },
		{ theme: "dark", dark: true },
	];
	const pages = (dark: boolean) => [
		resolve("@color.background", dark),
		resolve("@color.surface", dark),
	];

	it.each(themes)("form/contrast holds for the summary's words, on $theme", ({ dark }) => {
		const { text, background } = summary(dark);
		expect(wcagContrast(text, background)).toBeGreaterThanOrEqual(4.5);
		// The heading and the links take the summary's own color.
		const content = '.alert > [data-slot="content"] >';
		for (const query of [
			`${content} [data-slot="heading"]`,
			`${content} [data-slot="body"] a:not([class])`,
		]) {
			expect(rules(query)[0]?.declarations.color, query).toBe("inherit");
		}
	});

	it.each(themes)("form/contrast holds for the status message, on $theme", ({ dark }) => {
		const color = read(rules('.form > [data-slot="status"]')[0]?.declarations.color, dark);
		for (const page of pages(dark)) {
			expect(wcagContrast(color, page), page).toBeGreaterThanOrEqual(4.5);
		}
	});

	it.each(themes)("form/mark-contrast holds for the summary's icon, on $theme", ({ dark }) => {
		const { icon, background } = summary(dark);
		expect(wcagContrast(icon, background)).toBeGreaterThanOrEqual(3);
	});

	it.each(themes)("form/focus-visible holds for the summary's ring, on $theme", ({ dark }) => {
		// A link's ring is the text's color, which `form/contrast` covers.
		const ring = resolve("@color.focus", dark);
		for (const page of pages(dark)) {
			expect(wcagContrast(ring, page), page).toBeGreaterThanOrEqual(3);
		}
	});
});
