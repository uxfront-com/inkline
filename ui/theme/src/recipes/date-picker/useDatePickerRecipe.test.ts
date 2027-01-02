import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { datePickerSizes } from "./datePickerLook";
import { useDatePickerRecipe } from "./index";
import { useDatePickerFieldRecipe } from "./useDatePickerFieldRecipe";

function render() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useDatePickerRecipe(s);
	return { s, recipe, css: consumeCSS(s.root, s.options) };
}

/** Every block of one top-level rule, up to its closing brace. */
function blocks(css: string, selector: string): string {
	const found = css.split(`\n${selector} {`).slice(1);
	expect(found.length, selector).toBeGreaterThan(0);
	return found.map((rest) => rest.slice(0, rest.indexOf("\n}"))).join("\n");
}

const FIELD = '.date-picker .input-date[data-slot="field"]';
const RANGE = '.date-picker[data-range] .input-date[data-slot="field"]';

describe("useDatePickerRecipe", () => {
	it("date-picker/one-field has the field's five sizes, with its height and padding", () => {
		const { s, recipe } = render();
		const field = useDatePickerFieldRecipe(s).variants!.size as Record<
			string,
			Record<string, string>
		>;

		expect(Object.keys(recipe.variants!.size)).toEqual(Object.keys(field));
		for (const [size, { height, padding }] of Object.entries(datePickerSizes)) {
			const { minHeight, paddingLeft, fontSize } = field[size]!;
			expect(height, size).toBe(minHeight);
			expect(Number.parseFloat(padding), size).toBe(Number(paddingLeft!.slice(1)));
			expect((recipe.variants!.size as typeof field)[size], size).toEqual({ fontSize });
		}
	});

	it("sets each token at zero specificity, so one class wins", () => {
		const { css } = render();
		expect(blocks(css, ":where(.date-picker)").match(/--[\w-]+(?=:)/g)).toEqual([
			"--date-picker--height",
			"--date-picker--padding",
			"--date-picker--icon--size",
			"--date-picker--icon--color",
			"--date-picker--toggle--hover--background",
			"--date-picker--message--color",
			"--date-picker--message--font-size",
			"--date-picker--message--gap",
			"--date-picker--icon--color",
		]);
		for (const [size, { height }] of Object.entries(datePickerSizes)) {
			expect(blocks(css, `:where(.date-picker.-size-${size})`)).toContain(
				`--date-picker--height: ${height};`,
			);
		}
	});

	// At `xs` on a touch screen, a line of `normal` made the browser's date field 2px taller.
	it("date-picker/stable-size keeps the browser's date field as tall as the text one", () => {
		const { css } = render();
		const rule = blocks(css, `${FIELD} > [data-slot="control"]::-webkit-datetime-edit`);
		expect(rule).toContain("line-height: 1.25;");
	});

	it("date-picker/target-size makes an input and the button as tall as the field", () => {
		const { css } = render();
		for (const slot of ["control", "toggle"]) {
			const rule = blocks(css, `${FIELD} > [data-slot="${slot}"]`);
			expect(rule, slot).toContain("min-height: var(--date-picker--height);");
			expect(rule, slot).toContain("margin: -1px;");
		}
		expect(Number.parseFloat(datePickerSizes.xs.height) * 16).toBeGreaterThanOrEqual(24);
	});

	it("date-picker/coarse-target-size grows the button's hit area to 44px", () => {
		const { css } = render();
		const rule = blocks(css, `${FIELD} > [data-slot="toggle"]::after`);
		expect(rule).toContain("@media (any-pointer: coarse)");
		expect(rule).toContain(
			"inset: calc(min(0px, (var(--date-picker--height) - 2.75rem) / 2) - 1px);",
		);
	});

	it("date-picker/fits-screen stacks the ends by the room the field has", () => {
		const { css } = render();
		expect(blocks(css, ".date-picker")).toContain("container-type: inline-size;");
		expect(blocks(css, RANGE)).toMatch(
			/@container \(max-width: 24em\) \{\s*grid-template-columns: minmax\(0, 1fr\) auto;/,
		);
	});

	it("date-picker/focus-visible gives each part a ring, and the field none", () => {
		const { css } = render();
		expect(blocks(css, FIELD)).toContain("outline: none;");
		expect(css).toMatch(
			/\[data-slot="control"\]:focus-visible, [^{]*\[data-slot="toggle"\]:focus-visible \{[^}]*outline: 2px solid var\(--color--focus\);/,
		);
	});

	it("date-picker/forced-colors marks a wrong end with a real border", () => {
		const { css } = render();
		expect(blocks(css, `${RANGE} > [data-slot="control"][aria-invalid="true"]`)).toContain(
			"border-block-end: 4px solid var(--color--error);",
		);
	});

	it("leaves no token unread in a value", () => {
		const { css } = render();
		const own = css.slice(css.indexOf(":where(.date-picker)"));
		expect(own).not.toMatch(/@(?!media|container|layer)[a-z-]+/);
	});
});
