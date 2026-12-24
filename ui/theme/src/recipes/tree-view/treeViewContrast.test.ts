import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { formatHex, interpolate, wcagContrast } from "culori";

import { useTreeViewRecipe } from "./useTreeViewRecipe";

type Theme = Record<string, unknown>;

/**
 * WCAG 1.4.3 asks for 4.5:1 between text and its background, and 1.4.11 for 3:1 between what marks a
 * control or a state and what's around it. Each part's color is read from the rule that paints it, and
 * most are a `color-mix()` over whatever is behind the row, so this blends them itself: on the page's
 * background and its surface, in the light and dark themes, with the row at rest, hovered and selected.
 * The guides are decoration, since the indent and `aria-level` say how deep a row is, and a disabled
 * item is exempt.
 */
describe("tree view contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useTreeViewRecipe(s);
	const css = consumeCSS(s.root, s.options);

	/** What `property` is set to in the block that starts with `selector`, before any nested block. */
	function declared(selector: string, property: string): string {
		const start = css.indexOf(`\n${selector} {`);
		expect(start, selector).toBeGreaterThan(-1);
		const block = css.slice(start, css.indexOf("\n}", start));
		const value = new RegExp(`\\s${property}: ([^;]+);`).exec(block)?.[1];
		expect(value, `${property} in ${selector}`).toBeDefined();
		return value!;
	}

	const DARK_TREE = ':where(:is(.dark-theme, [data-theme="dark"]) .tree-view)';

	/** What a `var()` in the tree stands for, in that theme. */
	function lookUp(name: string, dark: boolean, theme: Theme): string {
		if (name.startsWith("--tree-view--")) {
			const start = css.indexOf(`\n${DARK_TREE} {`);
			const own = css.slice(start, css.indexOf("\n}", start));
			return dark && own.includes(`${name}:`)
				? declared(DARK_TREE, name)
				: declared(":where(.tree-view)", name);
		}
		const token = name.slice(2).replace("--", ".");
		return resolve(theme[token.replace("color.", "")] ?? `@${token}`, theme);
	}

	function resolve(value: unknown, theme: Theme): string {
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${(value as { name: string }).name}`, theme);
		}
		const token = String(value);
		if (!token.startsWith("@")) {
			return token;
		}
		const name = token.slice(1);
		const themed = theme[name.replace("color.", "")];
		if (themed !== undefined) {
			return resolve(themed, theme);
		}
		const variable = s.root.variables.find((v) => v.name === name);
		expect(variable, token).toBeDefined();
		return resolve(variable!.value, theme);
	}

	/** The color `value` paints over `under`. */
	function paint(value: string, under: string, dark: boolean, theme: Theme): string {
		const mixed = /^color-mix\(in srgb, (.+) (\d+)%, transparent\)$/.exec(value);
		if (mixed) {
			const color = paint(mixed[1]!, under, dark, theme);
			return formatHex(interpolate([under, color], "rgb")(Number(mixed[2]) / 100));
		}
		const reference = /^var\((--[\w-]+)\)$/.exec(value)?.[1];
		return reference ? paint(lookUp(reference, dark, theme), under, dark, theme) : value;
	}

	const row = '.tree-view [role="treeitem"]';
	const selected = '.tree-view :is([aria-selected="true"], [aria-current="page"])';
	const filled =
		'.tree-view :is([aria-checked="true"], [aria-checked="mixed"]) > [data-slot="check"]';
	const states = {
		"at rest": undefined,
		hovered: "var(--tree-view--item--hover--background)",
		selected: declared(`${selected}, ${selected}:hover`, "background"),
	};

	const cases = [
		{ theme: "light", dark: false, values: colorValues as Theme },
		{ theme: "dark", dark: true, values: darkModeColorValues as Theme },
	].flatMap(({ theme, dark, values }) =>
		(["background", "surface"] as const).flatMap((page) =>
			Object.entries(states).map(([state, tint]) => {
				const under = resolve(values[page], values);
				const behind = tint ? paint(tint, under, dark, values) : under;
				return {
					name: `${state} on the ${theme} ${page}`,
					behind,
					over: (value: string, on = behind) => paint(value, on, dark, values),
				};
			}),
		),
	);

	it("covers both themes, both pages and the three states", () => {
		expect(cases).toHaveLength(12);
		// The hovered row takes the token, so the state above is the one people see.
		expect(css).toMatch(
			/\[role="treeitem"\]:hover \{\s*@media \(hover: hover\) \{\s*background: var\(--tree-view--item--hover--background\);/,
		);
	});

	it.each(cases)("tree-view/contrast gives a name at least 4.5:1 $name", ({ behind, over }) => {
		const color = over(declared(".tree-view", "color"));
		expect(wcagContrast(color, behind), `${color} on ${behind}`).toBeGreaterThanOrEqual(4.5);
	});

	it.each(cases)("tree-view/contrast gives a message at least 4.5:1 $name", ({ behind, over }) => {
		const color = over(declared('.tree-view [data-slot="status"]', "color"));
		expect(wcagContrast(color, behind), `${color} on ${behind}`).toBeGreaterThanOrEqual(4.5);
	});

	it.each(cases)(
		"tree-view/parts-contrast gives the chevron, the box, the mark and the ring at least 3:1 $name",
		({ behind, over }) => {
			// The chevron takes the name's color.
			expect(declared('.tree-view [data-slot="toggle"]::before', "border-color")).toBe(
				"currentColor",
			);
			const parts = {
				chevron: declared(".tree-view", "color"),
				box: declared('.tree-view [data-slot="check"]::before', "border").replace("1px solid ", ""),
				"checked box": declared(`${filled}::before`, "background"),
				mark: declared(`${selected}::before`, "border-inline-start").replace(
					"var(--tree-view--mark--width) solid ",
					"",
				),
				ring: declared(`${row}:focus-visible`, "outline").replace("2px solid ", ""),
			};
			for (const [part, value] of Object.entries(parts)) {
				const color = over(value);
				expect(
					wcagContrast(color, behind),
					`${part}: ${color} on ${behind}`,
				).toBeGreaterThanOrEqual(3);
			}
			const fill = over(parts["checked box"]);
			const check = over(declared(`${filled}::after`, "border-color"), fill);
			expect(wcagContrast(check, fill), `check: ${check} on ${fill}`).toBeGreaterThanOrEqual(3);
		},
	);
});
