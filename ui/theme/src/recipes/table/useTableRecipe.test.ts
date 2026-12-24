import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useTableRecipe } from "./index";

/** The Open Components Table's tokens, then Inkline's three. */
const TOKENS = [
	"background",
	"border-color",
	"font-size",
	"cell--padding-block",
	"cell--padding-inline",
	"cell--max-width",
	"row--stripe--background",
	"row--hover--background",
	"row--selected--background",
	"message--color",
	"sort--min-height",
	"arrow--size",
	"shadow--color",
	"max-height",
	"color",
	"error--color",
	"border-radius",
];

const REGION = '.table > [data-slot="scroll"]';
const TABLE = `${REGION} > [data-slot="table"]`;

describe("useTableRecipe", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useTableRecipe(s);
	const css = consumeCSS(s.root, s.options);

	/** Every rule in the CSS, as `[selector, body]`, those inside a media query too. */
	const rules = [...css.matchAll(/(?:^|\n)\t*([^\n@{}][^{}]*?) \{\n([^{}]*)\}/g)].map(
		([, selector = "", body = ""]) => [selector.trim(), body] as const,
	);
	/** The rules inside `query`, one string for each time it's there. */
	const inside = (query: string) =>
		css
			.split(`${query} {`)
			.slice(1)
			.map((rest) => rest.slice(0, rest.indexOf("\n}")))
			.join("\n");

	it("creates a recipe with a color, a variant and a size, each with a default", () => {
		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("table");
		expect(Object.keys(recipe.variants!.color)).toEqual(["light", "dark", "neutral"]);
		expect(Object.keys(recipe.variants!.variant)).toEqual(["line", "outline"]);
		expect(Object.keys(recipe.variants!.size)).toEqual(["sm", "md", "lg"]);
		expect(recipe.defaultVariants).toEqual({ color: "neutral", variant: "line", size: "md" });
	});

	it("sets every token at zero specificity, so one class wins over it", () => {
		const setters = rules.filter(([, body]) => /--table--[a-z-]+: /.test(body));
		for (const token of TOKENS) {
			expect(css).toContain(`\t--table--${token}: `);
			for (const [selector, body] of setters) {
				if (body.includes(`--table--${token}: `) && !/^(?:@|:root$)/.test(selector)) {
					expect(selector, token).toMatch(/^:where\(.*\)$/s);
				}
			}
		}
	});

	it("table/native-table: sets display on none of the table's own elements", () => {
		const own = new Set([
			"table",
			"caption",
			"head",
			"body",
			"column",
			"row",
			"check",
			"name",
			"cell",
		]);
		for (const [selector, body] of rules) {
			const last = /\[data-slot="([a-z]+)"\](?:\[[^\]]+\]|:[a-z-]+(?:\([^)]*\))?)*$/.exec(selector);
			if (selector.includes(".table") && last && own.has(last[1]!)) {
				expect(body, selector).not.toMatch(/(?:^|\s)display:/);
			}
		}
	});

	it("table/sticky-short-screens: the header lets go under 30rem, whatever height is set", () => {
		const short = inside("@media (max-height: 30rem)");
		expect(short).toContain("max-height: none");
		expect(short).toContain("inset-block-start: auto");
		// Not through the token, which a class of the page's own would win over.
		expect(short).not.toContain("--table--max-height");
	});

	it("table/coarse-target-size: sort buttons and checkboxes are 44px tall on a touch screen", () => {
		const touch = inside("@media (any-pointer: coarse)");
		expect(touch).toContain("--table--sort--min-height: 2.75rem");
		expect(touch).toMatch(/height: 2\.75rem/);
	});

	it("table/forced-colors: the lines, the messages, the arrow and the rings use system colors", () => {
		const forced = inside("@media (forced-colors: active)");
		expect(forced).toContain("--table--border-color: CanvasText");
		expect(forced).toContain("--table--message--color: CanvasText");
		expect(forced).toContain("--table--error--color: CanvasText");
		expect(forced).toContain("stroke: ButtonText");
		expect(forced).toContain("stroke-opacity: 1");
		expect(forced).toContain("outline-color: Highlight");
	});

	it("table/shows-more: the shadows start a pixel inside, so a table that fits shows no line", () => {
		// At a fraction of a pixel, the browser rounds a shadow and its cover to different edges.
		const shadows = [...css.matchAll(/(left|right) ([^/,]*)\/ 0\.75rem calc\(100% - 2px\)/g)];
		expect(shadows.map(([, side, offset]) => `${side} ${offset}`)).toEqual([
			"left 1px center ",
			"right 1px center ",
		]);
	});

	it("table/follows-direction: names no physical side, but in the shadows, which are symmetric", () => {
		for (const [selector, body] of rules) {
			if (selector.includes(".table")) {
				const declarations = body.replaceAll(/\n\s*background: linear-gradient[^;]+;/g, "");
				expect(declarations, selector).not.toMatch(
					/(?:^|\s)(?:left|right|(?:margin|padding|border)-(?:left|right)|text-align: (?:left|right))\b/,
				);
			}
		}
	});

	it("table/fits-screen: the root holds the table to its parent's width", () => {
		const [, body] = rules.find(([selector]) => selector === ".table")!;
		expect(body).toContain("display: grid");
		expect(body).toContain("grid-template-columns: minmax(0, 1fr)");
		// For a project whose `table` utility sets `display: table` on the root.
		expect(body).toContain("width: 100%");
		expect(body).toContain("table-layout: fixed");
	});

	it("reaches its parts from the root, so a Badge or a Button in a cell keeps its own", () => {
		for (const [selector] of rules) {
			if (selector.includes('[data-slot="label"]') && selector.includes(".table")) {
				expect(selector).toContain(`${TABLE} > [data-slot="head"] > tr > [data-slot="column"]`);
			}
		}
	});
});
