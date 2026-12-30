import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useAppLayoutRecipe } from "./index";

/** The recipe's CSS, with the theme's presets. */
function render(): string {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useAppLayoutRecipe(s);
	const css = consumeCSS(s.root, s.options);
	return css.slice(css.indexOf("\n:where(.app-layout) {"));
}

/** Every top-level rule about the frame, as its selector and its body. */
function rules(css: string): Array<[selector: string, body: string]> {
	return [...css.matchAll(/^([^\s}@][^\n]*) \{\n([\s\S]*?)^\}/gm)]
		.map(([, selector, body]): [string, string] => [selector!, body!])
		.filter(([selector]) => selector.includes("app-layout"));
}
/** The bodies of the rules of exactly `selector`, as one text. */
const bodyOf = (selector: string) =>
	rules(render())
		.filter(([one]) => one === selector)
		.map(([, body]) => body)
		.join("\n");
/** What a body sets inside the `@media` block for `query`, and what it sets outside every block. */
function inside(body: string, query: string): string {
	const from = body.indexOf(`@media ${query} {`);
	return from < 0 ? "" : body.slice(from, body.indexOf("\n\t}", from));
}
const outside = (body: string) => body.replaceAll(/\t@media [^{]+\{[\s\S]*?\n\t\}\n?/g, "");

const SMALL = "(width < 48rem)";
const TALL = "(height >= 30rem)";
const BESIDE = `(width >= 48rem) and ${TALL}`;
const part = (slot: string) => `.app-layout > [data-slot="${slot}"]`;
const SIDES = ':is([data-slot="sidebar"], [data-slot="aside"])';
const UNDER = '.app-layout:not([data-footer="frame"])[data-scroll="page"]';
const ACROSS = '.app-layout[data-scroll="page"][data-footer="frame"]';
const ONLY = (frame: string) =>
	[
		`${frame} > ${SIDES} > :only-child`,
		`${frame} > [data-slot="sidebar"] > :only-child > nav:only-child`,
		`${frame} > [data-slot="sidebar"] > :only-child > :only-child > nav:only-child`,
	].join(", ");

describe("useAppLayoutRecipe", () => {
	it("should create a recipe with correct metadata", () => {
		const recipe = useAppLayoutRecipe(styleframe());

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("app-layout");
	});

	it("has no axis", () => {
		const recipe = useAppLayoutRecipe(styleframe());

		expect(recipe.variants).toEqual({});
	});

	it("app-layout/tokens registers the standard's tokens, at zero specificity", () => {
		const body = bodyOf(":where(.app-layout)");
		const names = [...body.matchAll(/--app-layout--([\w-]+):/g)].map(([, name]) => name);
		expect(new Set(names)).toEqual(
			new Set([
				"height",
				"header--height",
				"header--z-index",
				"aside--width",
				"aside--border-color",
				"skip-link--background",
				"skip-link--color",
				"focus--color",
			]),
		);
	});

	it("app-layout/tokens sets a token anywhere else only for more contrast", () => {
		for (const [selector, body] of rules(render())) {
			if (selector.startsWith(":where(")) {
				continue;
			}
			expect(outside(body), selector).not.toMatch(/--app-layout--[\w-]+:/);
			for (const [block] of body.matchAll(/\t@media [^{]+\{[\s\S]*?\n\t\}/g)) {
				if (!block.includes("(prefers-contrast: more)")) {
					expect(block, selector).not.toMatch(/--app-layout--[\w-]+:/);
				}
			}
		}
	});

	it("moves nothing, and has no shadow", () => {
		for (const [selector, body] of rules(render())) {
			expect(body, selector).not.toMatch(
				/\b(?:transition|animation|transform|box-shadow|filter)\b/,
			);
		}
	});

	it("app-layout/mirrors names no physical side, but for the screen's own safe areas", () => {
		for (const [selector, body] of rules(render())) {
			expect(body.replaceAll(/env\(safe-area-inset-[a-z]+, 0px\)/g, ""), selector).not.toMatch(
				/(?:^|[\s-])(?:left|right)\b/m,
			);
		}
	});

	it("app-layout/source-order places each part by its name, and reorders none", () => {
		for (const slot of ["header", "sidebar", "main", "aside", "footer"]) {
			expect(bodyOf(part(slot))).toContain(`grid-area: ${slot};`);
		}
		for (const [selector, body] of rules(render())) {
			expect(body, selector).not.toMatch(/\border:|direction: \w*-reverse|\bfloat:/);
		}
		// Every template lists the parts in the order of the code, down each column.
		const order = ["header", "sidebar", "main", "aside", "footer"];
		for (const [, template] of render().matchAll(/grid-template(?:-areas)?: ([^;]+);/g)) {
			const rows = [...template!.matchAll(/"([^"]+)"/g)].map(([, row]) => row!.split(" "));
			for (const column of [0, 1, 2]) {
				const seen = rows.map((row) => row[column] ?? row[0]!).map((name) => order.indexOf(name));
				expect(seen, template).toEqual([...seen].sort((a, b) => a - b));
			}
		}
	});

	it("app-layout/reflow, app-layout/end-panel-below: is one column under 48rem, with the end panel under the content", () => {
		const root = inside(bodyOf(".app-layout"), SMALL);
		expect(root).toContain(
			'grid-template: "header" auto "sidebar" auto "main" 1fr "aside" auto "footer" auto / minmax(0, 1fr);',
		);
		expect(inside(bodyOf(part("aside")), SMALL)).toContain("width: auto;");
		expect(bodyOf(part("main"))).toContain("min-width: 0;");
		expect(bodyOf(part("main"))).toContain("overflow-wrap: break-word;");
	});

	it("app-layout/safe-areas pads each edge of the screen with its safe area", () => {
		expect(outside(bodyOf(".app-layout"))).toContain(
			"padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);",
		);
		expect(bodyOf(part("skip-link"))).toContain(
			"inset-block-start: calc(env(safe-area-inset-top, 0px) + 0.5rem);",
		);
	});

	it("app-layout/page-scrolls gives the frame a fixed height only when the content scrolls", () => {
		expect(outside(bodyOf(".app-layout"))).toContain("min-height: var(--app-layout--height);");
		expect(outside(bodyOf(".app-layout"))).not.toMatch(/\theight:|overflow/);
		const content = bodyOf('.app-layout[data-scroll="content"]');
		expect(inside(content, TALL)).toContain("height: var(--app-layout--height);");
	});

	it("app-layout/short-screen lets nothing stay, and fixes no height, on a short screen", () => {
		for (const [selector, body] of rules(render())) {
			const always = outside(body);
			expect(always, selector).not.toMatch(/position: (?:sticky|fixed)/);
			if (selector.includes("data-scroll")) {
				expect(always, selector).not.toMatch(/\theight:|overflow-y/);
			}
			for (const [block] of body.matchAll(/\t@media [^{]+\{[\s\S]*?\n\t\}/g)) {
				if (/position: sticky|\theight: (?!auto)|overflow-y: auto/.test(block)) {
					expect(block, selector).toContain(TALL);
				}
			}
		}
	});

	it("app-layout/focus-not-covered keeps the header's part over the page, and the skip link over it", () => {
		const header = inside(
			bodyOf(
				'.app-layout[data-scroll="page"] > [data-slot="header"]:has([data-position="sticky"])',
			),
			TALL,
		);
		expect(header).toContain("position: sticky;");
		expect(header).toContain("z-index: var(--app-layout--header--z-index);");
		expect(bodyOf(part("skip-link"))).toContain(
			"z-index: calc(var(--app-layout--header--z-index) + 1);",
		);
	});

	it("app-layout/focus-not-covered ends the page's footer between the side parts, or across the bottom when the app asks", () => {
		expect(inside(bodyOf('.app-layout[data-scroll="page"]'), "(width >= 48rem)")).toContain(
			'grid-template-areas: "header header header" "sidebar main aside" "sidebar footer aside";',
		);
		expect(inside(bodyOf(ACROSS), "(width >= 48rem)")).toContain(
			'grid-template-areas: "header header header" "sidebar main aside" "footer footer footer";',
		);
	});

	it("app-layout/panel-in-reach makes a side part that stays as tall as the room under the header, and lets it scroll", () => {
		const stays = inside(bodyOf(`${UNDER} > ${SIDES}, ${ONLY(ACROSS)}`), BESIDE);
		expect(stays).toContain("position: sticky;");
		expect(stays).toContain("overflow-y: auto;");
		expect(stays).toContain(
			"height: calc(var(--app-layout--height) - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));",
		);
		const HAS = ':has(> [data-slot="header"] [data-position="sticky"])';
		const under = inside(bodyOf(`${UNDER}${HAS} > ${SIDES}, ${ONLY(`${ACROSS}${HAS}`)}`), BESIDE);
		expect(under).toContain(
			"inset-block-start: calc(env(safe-area-inset-top, 0px) + var(--app-layout--header--height));",
		);
		expect(under).toContain(
			"height: calc(var(--app-layout--height) - var(--app-layout--header--height) - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));",
		);
	});

	it("app-layout/panel-in-reach keeps the one element in a side part above a footer across the bottom, no taller than its room", () => {
		const partOf = inside(bodyOf(`${ACROSS} > ${SIDES}:has(> :only-child)`), BESIDE);
		expect(partOf).toContain("height: 0;");
		expect(partOf).toContain("min-height: 100%;");
		const one = inside(bodyOf(ONLY(ACROSS)), BESIDE);
		expect(one).toContain("box-sizing: border-box;");
		expect(one).toContain("flex: 0 1 auto;");
		expect(one).toContain("min-height: 0;");
	});

	it("app-layout/scroller-focusable draws a ring on a main that scrolls, and none after the skip link", () => {
		expect(bodyOf(`${part("skip-link")}:focus-visible, ${part("main")}:focus-visible`)).toContain(
			"outline: 2px solid var(--app-layout--focus--color);",
		);
		expect(bodyOf(`${part("main")}[tabindex="-1"]`)).toContain("outline: none;");
		const scrolls = inside(
			bodyOf(`.app-layout[data-scroll="content"] > :is(${SIDES}, [data-slot="main"])`),
			TALL,
		);
		expect(scrolls).toContain("overflow-y: auto;");
	});

	it("app-layout/edges draws the end panel's line as a border, which forced colors keep", () => {
		const aside = bodyOf(part("aside"));
		expect(outside(aside)).toContain(
			"border-inline-start: 1px solid var(--app-layout--aside--border-color);",
		);
		expect(inside(aside, SMALL)).toContain(
			"border-block-start: 1px solid var(--app-layout--aside--border-color);",
		);
		expect(render()).toMatch(/@media \(forced-colors: active\) \{\n\t\toutline-color: Highlight;/);
	});

	it("app-layout/edges gives the end panel's line the text's own color for people who ask for more contrast", () => {
		expect(inside(bodyOf(".app-layout"), "(prefers-contrast: more)")).toContain(
			"--app-layout--aside--border-color: currentColor;",
		);
	});

	it("app-layout/end-panel-below holds the end panel to two fifths of a small screen where the content scrolls", () => {
		const content = bodyOf('.app-layout[data-scroll="content"]');
		expect(inside(content, `${SMALL} and ${TALL}`)).toContain(
			"grid-template-rows: auto auto minmax(0, 1fr) fit-content(40%) auto;",
		);
	});

	it("shows the skip link only while it has focus or is pressed, and leaves no room for an empty part", () => {
		expect(bodyOf(`${part("skip-link")}:not(:focus, :active)`)).toContain("clip-path: inset(50%);");
		expect(
			bodyOf(`.app-layout > :is([data-slot="header"], ${SIDES}, [data-slot="footer"]):empty`),
		).toContain("display: none;");
	});
});
