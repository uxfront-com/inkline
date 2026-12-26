import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useTimePickerRecipe } from "./index";

function render() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useTimePickerRecipe(s);
	return consumeCSS(s.root, s.options);
}

/** Every block of one top-level rule, up to its closing brace. */
function blocks(css: string, selector: string): string {
	const found = css.split(`\n${selector} {`).slice(1);
	expect(found.length, selector).toBeGreaterThan(0);
	return found.map((rest) => rest.slice(0, rest.indexOf("\n}"))).join("\n");
}

const FIELD = ".time-picker .select.combobox";
const CONTROL = `${FIELD} > [data-slot="control"]`;
const OPTION = `${FIELD} [data-slot="option"]`;
const MESSAGE = '.time-picker > [data-slot="message"]';

describe("useTimePickerRecipe", () => {
	it("sets each token at zero specificity, so one class wins", () => {
		const root = blocks(render(), ":where(.time-picker)").split("@media")[0]!;
		expect(root.match(/--[\w-]+(?=:)/g)).toEqual([
			"--time-picker--message--color",
			"--time-picker--message--font-size",
			"--time-picker--message--gap",
			"--time-picker--option--disabled--color",
		]);
	});

	it("time-picker/taken-look shows a taken time at full strength, not at the Select's half", () => {
		const rule = blocks(render(), `${OPTION}[aria-disabled="true"]`);
		expect(rule).toContain("opacity: 1;");
		expect(rule).toContain("color: var(--time-picker--option--disabled--color);");
	});

	it("time-picker/forced-colors keeps a taken time in the system's own color", () => {
		const rule = blocks(render(), `${OPTION}[aria-disabled="true"]`);
		expect(rule).toMatch(/@media \(forced-colors: active\) \{\s*color: GrayText;/);
	});

	it("time-picker/error-look draws an error in the Field's color, in each theme", () => {
		const rule = blocks(render(), `${MESSAGE}[data-error]`);
		expect(rule).toContain("color: var(--color--error);");
		expect(rule).toContain("color: var(--color--error-400);");
	});

	it("time-picker/stable-size keeps the line's room while it's empty, and the browser's field its height", () => {
		const css = render();
		expect(blocks(css, MESSAGE)).toContain("min-height: 1.5em;");
		expect(blocks(css, `${CONTROL}::-webkit-datetime-edit`)).toContain("line-height: 1.25;");
	});

	it("time-picker/target-size lays the input over the field's border, so it's as tall as the field", () => {
		const rule = blocks(render(), CONTROL);
		expect(rule).toContain("min-height: var(--select--height);");
		expect(rule).toContain("margin-block: -1px;");
	});

	it("time-picker/coarse-target-size grows the button's hit area to 44px each way", () => {
		expect(blocks(render(), `${FIELD} > [data-slot="arrow"]::before`)).toMatch(
			/@media \(any-pointer: coarse\) \{\s*inset: min\(0px, \(var\(--select--arrow--size\) - 2\.75rem\) \/ 2\);/,
		);
	});

	it("time-picker/follows-direction keeps a time's own order, on the page's side", () => {
		const css = render();
		const texts = blocks(css, `${CONTROL}, ${MESSAGE}`);
		expect(texts).toContain("unicode-bidi: plaintext;");
		expect(texts).toContain("text-align: -webkit-match-parent;");
		expect(texts).toContain("text-align: match-parent;");
		expect(blocks(css, ".time-picker")).toContain("text-align: start;");
		expect(blocks(css, `${OPTION} > [data-slot="option-label"]`)).toContain(
			"unicode-bidi: plaintext;",
		);
		// Vite's minifier turns `:dir(rtl)` into a list of languages, which an English time isn't in.
		expect(css).not.toMatch(/\.time-picker[^{]*:dir\(/);
	});

	it("puts a reason under its time when large text leaves it less than 5em", () => {
		const css = render();
		expect(blocks(css, OPTION)).toContain("flex-wrap: wrap;");
		expect(blocks(css, `${OPTION} > [data-slot="reason"]`)).toContain("flex: 1 1 5em;");
	});

	it("draws a read-only field dashed, and leaves its border alone on hover", () => {
		const css = render();
		expect(blocks(css, `${FIELD}:has(> [data-slot="control"][readonly])`)).toContain(
			"border-style: dashed;",
		);
		// The 3 colors × 3 variants, in each theme.
		expect(css.match(/:hover:has\(> \[data-slot="control"\]\[readonly\]/g)).toHaveLength(18);
	});
});
