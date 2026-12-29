import { styleframe } from "@styleframe/core";
import type { Selector } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { useStepperRecipe } from "./useStepperRecipe";

type Slot = Record<string, unknown>;

const COLORS = ["primary", "neutral"] as const;
const STATES = ["done", "current", "not yet", "optional", "failed", "current and failed"] as const;
const THEMES = [
	{ theme: "light", values: colorValues as Slot },
	{ theme: "dark", values: darkModeColorValues as Slot },
] as const;
const TEXT = 4.5;
const GRAPHIC = 3;

/**
 * WCAG 1.4.3 asks for 4.5:1 between text and what's behind it, and 1.4.11 for 3:1 around a mark that
 * shows a state and around a focus ring. This reads each color from the rules that paint it, in both
 * themes, on the page's background and its surface. The line between two marks is decoration, since
 * the marks and the words say what's done.
 */
describe("stepper contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useStepperRecipe(s);
	const selectors = s.root.children.filter((child): child is Selector => child.type === "selector");
	const rules = (query: string) => selectors.filter((rule) => rule.query === query);

	/** The token of the Stepper's own in a color and a theme, from the last rule that sets it. */
	function own(name: string, color: string, theme: string) {
		const queries = new Set([
			":where(.stepper)",
			...(theme === "dark" ? [':where(:is(.dark-theme, [data-theme="dark"]) .stepper)'] : []),
			`:where(.stepper.-color-${color})`,
		]);
		const set = selectors
			.filter(({ query }) => queries.has(query))
			.flatMap((rule) => rule.variables)
			.filter((variable) => variable.name === name);
		expect(set, name).not.toHaveLength(0);
		return set.at(-1)!.value;
	}

	function resolve(value: unknown, color: string, theme: string, values: Slot): string {
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${String(value.name)}`, color, theme, values);
		}
		const text = Array.isArray(value) ? value.join("") : String(value);
		if (!text.startsWith("@")) {
			return text;
		}
		const name = text.slice(1);
		if (name.startsWith("stepper.")) {
			return resolve(own(name, color, theme), color, theme, values);
		}
		const themed = name.startsWith("color.") ? values[name.slice("color.".length)] : undefined;
		const found = themed ?? s.root.variables.find((variable) => variable.name === name)?.value;
		if (found === undefined) {
			throw new Error(`Unknown token ${text}`);
		}
		return resolve(found, color, theme, values);
	}

	const steps = '.stepper > [data-slot="list"] > ';
	const part = (state: string, slot: string) =>
		`${steps}${state} > [data-slot="control"] > [data-slot="content"] > [data-slot="${slot}"]`;
	/** The rules that paint a mark or a note in each state, the last of which wins. */
	const queries: Record<(typeof STATES)[number], Array<string>> = {
		done: ['[data-slot="step"]', '[data-status="done"]'],
		current: ['[data-slot="step"]', "[data-current][data-status]"],
		"not yet": ['[data-slot="step"]'],
		optional: ['[data-slot="step"]', '[data-optional][data-status="todo"]'],
		failed: ['[data-slot="step"]', '[data-status="error"]'],
		"current and failed": [
			'[data-slot="step"]',
			'[data-status="error"]',
			"[data-current][data-status]",
			'[data-current][data-status="error"]',
		],
	};
	/** What the rules declare for a property of a part in a state, or `undefined`. */
	const declared = (state: (typeof STATES)[number], slot: string, property: string) =>
		queries[state]
			.flatMap((query) => rules(part(query, slot)))
			.map((rule) => (rule.declarations as Slot)[property])
			.filter((value) => value !== undefined)
			.at(-1);

	const cases = THEMES.flatMap(({ theme, values }) =>
		COLORS.flatMap((color) =>
			STATES.flatMap((state) =>
				(["background", "surface"] as const).map((page) => ({ theme, values, color, state, page })),
			),
		),
	);

	it("covers both colors and every state, in both themes", () => {
		expect(cases).toHaveLength(48);
	});

	it.each(cases)(
		"stepper/contrast and stepper/mark-contrast hold for a $color step that's $state on the $theme $page",
		({ theme, values, color, state, page }) => {
			const behind = resolve(`@color.${page}`, color, theme, values);
			const paint = (value: unknown) => resolve(value, color, theme, values);
			const text = paint(rules(".stepper")[0]!.declarations.color);
			const orText = (value: unknown) => {
				const painted = value === undefined ? "inherit" : paint(value);
				return painted === "inherit" ? text : painted;
			};
			const fill = declared(state, "marker", "background");
			const filled = fill === undefined || paint(fill) === "transparent" ? behind : paint(fill);

			expect(wcagContrast(text, behind), "name").toBeGreaterThanOrEqual(TEXT);
			expect(
				wcagContrast(orText(declared(state, "note", "color")), behind),
				"note",
			).toBeGreaterThanOrEqual(TEXT);
			expect(
				wcagContrast(orText(declared(state, "marker", "color")), filled),
				"number or icon",
			).toBeGreaterThanOrEqual(TEXT);
			expect(
				wcagContrast(paint(declared(state, "marker", "borderColor")), behind),
				"mark",
			).toBeGreaterThanOrEqual(GRAPHIC);
		},
	);

	it.each(cases)(
		"stepper/focus-visible gives the ring 3:1 for a $color step that's $state on the $theme $page",
		({ theme, values, color, page }) => {
			const behind = resolve(`@color.${page}`, color, theme, values);
			const ring = resolve("@color.focus", color, theme, values);
			expect(wcagContrast(ring, behind)).toBeGreaterThanOrEqual(GRAPHIC);
		},
	);

	it("stepper/focus-visible draws both rings in the focus color", () => {
		const rings = selectors.filter(
			({ query, declarations }) =>
				query.includes(":focus-visible") && JSON.stringify(declarations).includes("2px solid"),
		);
		expect(rings).toHaveLength(2);
		for (const ring of rings) {
			expect(JSON.stringify(ring.declarations.outline)).toContain("color.focus");
		}
	});
});
