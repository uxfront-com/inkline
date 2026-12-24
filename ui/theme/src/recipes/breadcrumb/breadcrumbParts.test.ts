import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useBreadcrumbRecipe } from "./index";

/** The recipe's CSS, with the theme's presets. */
function render(): string {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useBreadcrumbRecipe(s);
	const css = consumeCSS(s.root, s.options);
	return css.slice(css.indexOf("\n.breadcrumb-separator {"));
}

/** Every top-level rule but the utility classes, as its selector and its body. */
function rules(css: string): Array<[selector: string, body: string]> {
	return [...css.matchAll(/^([^\s}@][^\n]*) \{\n([\s\S]*?)^\}/gm)]
		.filter(([, selector]) => !selector!.startsWith("._"))
		.map(([, selector, body]) => [selector!, body!]);
}

describe("useBreadcrumbRecipe's parts", () => {
	it("registers the standard's nine tokens, at zero specificity", () => {
		const [, body] = rules(render()).find(([selector]) => selector === ":where(.breadcrumb)")!;
		expect([...body.matchAll(/--breadcrumb--([\w-]+):/g)].map(([, name]) => name)).toEqual([
			"font-size",
			"line-height",
			"item--height",
			"gap",
			"separator--size",
			"separator--color",
			"trigger--color",
			"current--color",
			"current--font-weight",
		]);
	});

	it("styles nothing in markup of your own, which has no list part inside the root", () => {
		const own = rules(render()).filter(
			([selector]) => selector.includes("breadcrumb") && !selector.startsWith(":where("),
		);
		expect(own.shift()![0]).toBe(".breadcrumb-separator");
		expect(own.length).toBeGreaterThan(10);
		for (const [selector] of own) {
			expect(selector).toContain('.breadcrumb > [data-slot="list"]');
		}
	});

	it("sets only variables on the root itself", () => {
		const root = rules(render()).filter(([selector]) => selector.startsWith(":where("));
		for (const [selector, body] of root) {
			for (const line of body.trim().split("\n")) {
				expect(line.trim(), selector).toMatch(/^--breadcrumb--/);
			}
		}
	});

	it("breadcrumb/target-size and breadcrumb/whole-names set no min-width on a step", () => {
		const step = rules(render()).filter(([selector]) =>
			/\[data-slot="item"\](?: \.link)?$/.test(selector),
		);
		expect(step.length).toBeGreaterThan(0);
		for (const [selector, body] of step) {
			expect(body, selector).not.toContain("min-width");
		}
	});

	it("breadcrumb/mirrors-in-rtl uses no :dir(), which a build can rewrite into languages", () => {
		expect(render()).not.toContain(":dir(");
		expect(render()).toContain("scale: var(--breadcrumb--direction, 1) 1;");
	});

	it("breadcrumb/forced-colors draws the separators, the button and its ring in system colors", () => {
		const forced = rules(render()).filter(([, body]) => body.includes("(forced-colors: active)"));
		expect(
			forced.map(([selector, body]) => [
				/\[data-slot="(\w+)"\][^[]*$/.exec(selector)![1],
				/(\S+: \w+);/.exec(body)![1],
			]),
		).toEqual([
			["separator", "color: CanvasText"],
			["trigger", "color: LinkText"],
			["trigger", "outline-color: Highlight"],
		]);
	});

	it("opens the collapsed steps in line with a rule of its own, which other browsers can drop", () => {
		const inline = rules(render()).filter(([selector]) => selector.includes("::details-content"));
		expect(inline).toHaveLength(1);
		expect(inline[0]![0]).not.toContain(",");
		expect(inline[0]![1]).toContain("display: inline;");
	});

	it("takes the text's color where a project has no primary color", () => {
		const s = styleframe();
		for (const name of [
			"display",
			"flexDirection",
			"flexWrap",
			"alignItems",
			"listStyle",
			"paddingLeft",
			"marginTop",
			"marginBottom",
			"fontSize",
			"gap",
		]) {
			s.utility(name, ({ value }) => ({ [name]: value }));
		}
		useBreadcrumbRecipe(s, { filter: { size: [] } });
		const css = consumeCSS(s.root, s.options);
		expect(css).toContain("--breadcrumb--trigger--color: currentColor;");
		expect(css).toContain("outline: 2px solid currentColor;");
	});
});
