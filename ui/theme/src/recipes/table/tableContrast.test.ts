import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { formatHex, interpolate, wcagContrast } from "culori";

import { useCheckboxFieldRecipe } from "../checkbox";
import { useTableRecipe } from "./useTableRecipe";

type Theme = Record<string, unknown>;

const MIN_TEXT = 4.5;
const MIN_MARK = 3;
const DARK = ':is(.dark-theme, [data-theme="dark"]) ';
const TABLE = '.table > [data-slot="scroll"] > [data-slot="table"]';

/**
 * WCAG 1.4.3 asks for 4.5:1 between text and its background, and 1.4.11 for 3:1 between what marks a
 * control or a state and what it sits on. So this measures the CSS `useTableRecipe` writes, for each
 * color and variant in both themes: the text of the headers, the messages and every kind of row,
 * then the arrow, the checked box and the focus rings. A tint is mixed with the background the table
 * paints, as the browser does.
 */
describe("table contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useTableRecipe(s);
	const checkbox = useCheckboxFieldRecipe(s);
	const css = consumeCSS(s.root, s.options);

	/** The block of the rule at `selector`, or nothing. */
	function block(selector: string): string {
		const start = css.indexOf(`\n${selector} {`);
		return start === -1 ? "" : css.slice(start, css.indexOf("\n}", start));
	}
	/** What `property` is set to in the rule at `selector`, which has to set it. */
	function declared(selector: string, property: string): string {
		const value = new RegExp(`[\\s;]${property}: ([^;]+);`).exec(block(selector))?.[1];
		if (!value) {
			throw new Error(`${selector} sets no ${property}`);
		}
		return value;
	}
	/** The `--table--` tokens the rule at `selector` sets. */
	function setBy(selector: string): Record<string, string> {
		return Object.fromEntries(
			[...block(selector).matchAll(/\n\t(--table--[a-z-]+): ([^;]+);/g)].map(
				([, name = "", value = ""]) => [name, value] as const,
			),
		);
	}

	const cases = (["light", "dark", "neutral"] as const).flatMap((color) =>
		(["line", "outline"] as const).flatMap((variant) =>
			(["light", "dark"] as const).map((theme) => ({
				name: `${color} ${variant} in the ${theme} theme`,
				color,
				variant,
				theme,
			})),
		),
	);

	/** Reads the colors of one table, from its tokens and the theme's. */
	function paint({ color, variant, theme }: (typeof cases)[number]) {
		const values = (theme === "light" ? colorValues : darkModeColorValues) as Theme;
		const tokens: Record<string, string> = {
			...setBy(":where(.table)"),
			...(theme === "dark" && setBy(`:where(${DARK}.table)`)),
			...setBy(`:where(.table.-color-${color})`),
			...setBy(`:where(.table.-variant-${variant})`),
		};
		function themed(name: string): string {
			const own = values[name.replace("color.", "")];
			const value = own ?? s.root.variables.find((v) => v.name === name)?.value;
			if (value === undefined) {
				throw new Error(`Unknown token ${name}`);
			}
			if (typeof value === "object" && value !== null && "name" in value) {
				return themed(String((value as { name: string }).name));
			}
			if (typeof value !== "string") {
				throw new Error(`${name} isn't a color`);
			}
			return value.startsWith("@") ? themed(value.slice(1)) : value;
		}
		/** A CSS color as a hex, where `current` is what `currentColor` means there, over `under`. */
		function color_(value: string, current: string, under: string): string {
			if (value === "currentColor" || value === "inherit") {
				return current;
			}
			if (value === "transparent") {
				return under;
			}
			const mix = /^color-mix\(in srgb, (.+) ([\d.]+)%, transparent\)$/.exec(value);
			if (mix) {
				const top = color_(mix[1]!, current, under);
				return formatHex(interpolate([under, top], "rgb")(Number(mix[2]) / 100));
			}
			const name = /^var\((--[a-z0-9-]+)(?:, transparent)?\)$/.exec(value)?.[1];
			if (!name) {
				return value;
			}
			if (name.startsWith("--table--")) {
				return color_(tokens[name]!, current, under);
			}
			return themed(name.slice(2).replace("--", "."));
		}
		const text = color_(declared(".table", "color"), "", "");
		const plain = color_(tokens["--table--background"]!, text, "");
		const row = `${TABLE} > [data-slot="body"] > [data-slot="row"]`;
		const tint = (selector: string) =>
			color_(declared(selector, "--table--row--background"), text, plain);
		return {
			text,
			rows: {
				plain,
				striped: tint(
					`:where(.table[data-striped]) > ${row.replace(".table > ", "")}:where(:nth-child(even))`,
				),
				hovered: tint(`${row}:hover`),
				selected: tint(`${row}[data-selected]`),
			},
			hoveredHeader: color_("var(--table--row--hover--background)", text, plain),
			message: color_(
				declared(`${TABLE} > [data-slot="body"] > [data-slot="message"]`, "color"),
				text,
				plain,
			),
			error: color_(
				declared(
					`${TABLE} > [data-slot="body"] > [data-slot="message"][data-state="error"]`,
					"color",
				),
				text,
				plain,
			),
			arrow: color_(
				declared(
					`:is(${TABLE} > [data-slot="head"] > tr > [data-slot="column"], ${TABLE} > [data-slot="head"] > tr > [data-slot="column"] > [data-slot="sort"]) > [data-slot="arrow"]`,
					"stroke",
				),
				text,
				plain,
			),
			ring: themed("color.focus"),
			box: themed(
				String((checkbox.base as Record<string, Theme>)["&:checked"]!.backgroundColor).slice(1),
			),
			page: [themed("color.background"), themed("color.surface")],
		};
	}

	it("covers 3 colors × 2 variants × 2 themes", () => {
		expect(Object.keys(recipe.variants!.color)).toEqual(["light", "dark", "neutral"]);
		expect(Object.keys(recipe.variants!.variant)).toEqual(["line", "outline"]);
		expect(cases).toHaveLength(12);
	});

	it.each(cases)("table/contrast gives $name text of at least 4.5:1", (entry) => {
		const { text, rows, hoveredHeader, message, error } = paint(entry);
		// The headers and the caption sit on the table's own background, as a plain row does.
		for (const [name, background] of Object.entries({ ...rows, hoveredHeader })) {
			expect(
				wcagContrast(text, background),
				`${name}: ${text} on ${background}`,
			).toBeGreaterThanOrEqual(MIN_TEXT);
		}
		for (const [name, words] of Object.entries({ message, error })) {
			expect(
				wcagContrast(words, rows.plain),
				`${name}: ${words} on ${rows.plain}`,
			).toBeGreaterThanOrEqual(MIN_TEXT);
		}
	});

	it.each(cases)("table/sort-mark gives $name an arrow of at least 3:1", (entry) => {
		const { arrow, rows, hoveredHeader } = paint(entry);
		const opacity = Number(
			declared(
				`${TABLE} > [data-slot="head"] > tr > [data-slot="column"]:not([aria-sort]) [data-mark]`,
				"stroke-opacity",
			),
		);
		for (const background of [rows.plain, hoveredHeader]) {
			const quiet = formatHex(interpolate([background, arrow], "rgb")(opacity));
			expect(wcagContrast(arrow, background)).toBeGreaterThanOrEqual(MIN_MARK);
			expect(wcagContrast(quiet, background), `quiet on ${background}`).toBeGreaterThanOrEqual(
				MIN_MARK,
			);
		}
	});

	it.each(cases)("table/selected-mark gives $name a checked box of at least 3:1", (entry) => {
		const { box, rows } = paint(entry);
		for (const [name, background] of Object.entries(rows)) {
			expect(
				wcagContrast(box, background),
				`${name}: ${box} on ${background}`,
			).toBeGreaterThanOrEqual(MIN_MARK);
		}
	});

	it.each(cases)("table/focus-visible gives $name rings of at least 3:1", (entry) => {
		const { ring, rows, hoveredHeader, page } = paint(entry);
		// The sort buttons' and the checkboxes' rings sit on the table. The region's, which stands in
		// for the table's own, sits outside it, on the page.
		for (const background of [...Object.values(rows), hoveredHeader, ...page]) {
			expect(wcagContrast(ring, background), `${ring} on ${background}`).toBeGreaterThanOrEqual(
				MIN_MARK,
			);
		}
	});

	it("table/focus-visible draws the region's ring when the table itself has focus", () => {
		const region = '.table > [data-slot="scroll"]';
		const both = `${region}:focus-visible, ${region}:has(> [data-slot="table"]:focus-visible)`;
		expect(declared(both, "outline")).toBe("2px solid var(--color--focus)");
	});
});
