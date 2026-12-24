import { styleframe } from "@styleframe/core";
import type { Selector } from "@styleframe/core";
import { useDesignTokensPreset } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { useAlertRecipe } from "./index";

const TYPES = ["info", "success", "warning", "error"] as const;
const VARIANTS = ["outline", "soft", "subtle"] as const;
const DARK = ':is(.dark-theme, [data-theme="dark"])';

/**
 * WCAG 1.4.3 asks for 4.5:1 between the text, its links included, and the alert, and 1.4.11 for 3:1
 * between the alert and its icon. A border that shows has 3:1 too, against the alert and the page.
 * The colors are the ones the recipe sets, resolved as the browser would.
 */
describe("alert contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useAlertRecipe(s);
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

	/** What the alert's rules set for a type, a variant and a theme, the last one winning. */
	function look(type: string, variant: string, dark: boolean) {
		const targets = [".alert", `.alert[data-type="${type}"]`, `.alert.-variant-${variant}`];
		const queries = new Set(
			targets.flatMap((target) => [
				`:where(${target})`,
				...(dark ? [`:where(${DARK} ${target})`] : []),
			]),
		);
		const set = new Map<string, string>();
		const rules = s.root.children.filter(
			(child): child is Selector => child.type === "selector" && queries.has(child.query),
		);
		for (const rule of rules) {
			for (const { name, value } of rule.variables) {
				set.set(name, read(value, dark));
			}
			for (const [name, value] of Object.entries(rule.declarations)) {
				set.set(name, read(value, dark));
			}
		}
		return {
			text: set.get("color")!,
			background: set.get("alert.background")!,
			icon: set.get("alert.icon.color")!,
			border: set.get("alert.border-color")!,
		};
	}

	const cases = TYPES.flatMap((type) =>
		VARIANTS.flatMap((variant) =>
			[false, true].map((dark) => ({ type, variant, theme: dark ? "dark" : "light", dark })),
		),
	);

	it("covers each type, variant and theme, and tells the types apart", () => {
		expect(cases).toHaveLength(24);
		expect(new Set(cases.map((c) => look(c.type, c.variant, c.dark).icon)).size).toBe(8);
	});

	it.each(cases)(
		"alert/contrast holds for a $variant $type in the $theme theme",
		({ type, variant, dark }) => {
			const { text, background, icon, border } = look(type, variant, dark);
			expect(wcagContrast(text, background), "text").toBeGreaterThanOrEqual(4.5);
			expect(wcagContrast(icon, background), "icon").toBeGreaterThanOrEqual(3);
			if (variant === "soft") {
				expect(border).toBe("transparent");
				return;
			}
			expect(wcagContrast(border, background), "border").toBeGreaterThanOrEqual(3);
			expect(
				wcagContrast(border, resolve("@color.background", dark)),
				"border on the page",
			).toBeGreaterThanOrEqual(3);
		},
	);
});
