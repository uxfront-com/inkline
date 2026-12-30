import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useInputRecipe } from "../input";
import { useNumberInputRecipe } from "./index";
import { numberInputSizes } from "./numberInputLook";

function render() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useNumberInputRecipe(s);
	return { s, recipe, css: consumeCSS(s.root, s.options) };
}

/** Every block of one top-level rule, up to its closing brace. */
function blocks(css: string, selector: string): string {
	const found = css.split(`\n${selector} {`).slice(1);
	expect(found.length, selector).toBeGreaterThan(0);
	return found.map((rest) => rest.slice(0, rest.indexOf("\n}"))).join("\n");
}

const FIELD = '.number-input .input[data-slot="field"]';
const STEPPER = `${FIELD} > button`;

describe("useNumberInputRecipe", () => {
	it("has the Input's five sizes, with its height and padding", () => {
		const { s, recipe } = render();
		const field = useInputRecipe(s).variants!.size as Record<string, Record<string, string>>;

		expect(Object.keys(recipe.variants!.size)).toEqual(Object.keys(field));
		for (const [size, look] of Object.entries(numberInputSizes)) {
			const { minHeight, paddingLeft, paddingTop } = field[size]!;
			expect(look.height, size).toBe(minHeight);
			expect(Number.parseFloat(look["padding-inline"]), size).toBe(Number(paddingLeft!.slice(1)));
			expect(Number.parseFloat(look["padding-block"]), size).toBe(Number(paddingTop!.slice(1)));
		}
	});

	it("sets each token at zero specificity, so one class wins", () => {
		const { css } = render();
		expect(new Set(blocks(css, ":where(.number-input)").match(/--[\w-]+(?=:)/g))).toEqual(
			new Set([
				"--number-input--height",
				"--number-input--padding-block",
				"--number-input--padding-inline",
				"--number-input--icon--size",
				"--number-input--icon--color",
				"--number-input--stepper--hover--background",
				"--number-input--message--color",
				"--number-input--message--font-size",
				"--number-input--message--gap",
			]),
		);
		for (const [size, { height }] of Object.entries(numberInputSizes)) {
			expect(blocks(css, `:where(.number-input.-size-${size})`)).toContain(
				`--number-input--height: ${height};`,
			);
		}
	});

	it("number-input/target-size makes a button as tall and as wide as the field", () => {
		const { css } = render();
		const rule = blocks(css, STEPPER);
		expect(rule).toContain("width: var(--number-input--height);");
		expect(rule).toContain("margin: -1px;");
		expect(blocks(css, FIELD)).toContain("align-items: stretch;");
		expect(Number.parseFloat(numberInputSizes.xs.height) * 16).toBeGreaterThanOrEqual(24);
	});

	it("number-input/coarse-target-size grows a button's hit area to 44px", () => {
		const { css } = render();
		const rule = blocks(css, `${STEPPER}::after`);
		expect(rule).toContain("@media (any-pointer: coarse)");
		expect(rule).toContain(
			"inset: calc(min(0px, (var(--number-input--height) - 2.75rem) / 2) - 1px);",
		);
	});

	it("number-input/stable-size makes every digit as wide as the next", () => {
		const { css } = render();
		expect(blocks(css, `${FIELD} > [data-slot="control"]`)).toContain(
			"font-variant-numeric: tabular-nums;",
		);
	});

	it("number-input/forced-colors tells a button that can't go further apart", () => {
		const { css } = render();
		expect(blocks(css, `${STEPPER}[aria-disabled="true"]`)).toMatch(
			/@media \(forced-colors: active\) \{\s*color: GrayText;/,
		);
	});

	it("number-input/forced-colors keeps the number's hit area on a touch screen, as padding", () => {
		const { css } = render();
		expect(blocks(css, `${FIELD} > [data-slot="control"]`)).toMatch(
			/@media \(any-pointer: coarse\) and \(forced-colors: active\) \{\s*padding-block: calc\(var\(--number-input--padding-block\) \+ calc\(var\(--spacing\) \* 0\.625\)\);/,
		);
	});

	it("leaves no token unread in a value", () => {
		const { css } = render();
		const own = css.slice(css.indexOf(":where(.number-input)"));
		expect(own).not.toMatch(/@(?!media|container|layer)[a-z-]+/);
	});
});
