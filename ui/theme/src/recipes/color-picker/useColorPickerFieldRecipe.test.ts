import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useInputRecipe } from "../input";
import { colorPickerSizes } from "./colorPickerLook";
import {
	useColorPickerFieldRecipe,
	useColorPickerRecipe,
	useColorPickerSelectorRecipe,
	useColorPickerThumbRecipe,
	useColorPickerTrackRecipe,
} from "./index";

function render() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useColorPickerFieldRecipe(s);
	useColorPickerSelectorRecipe(s);
	useColorPickerTrackRecipe(s);
	useColorPickerThumbRecipe(s);
	return { s, recipe, css: consumeCSS(s.root, s.options) };
}

/** Every block of one top-level rule, up to its closing brace. */
function blocks(css: string, selector: string): string {
	const found = css.split(`\n${selector} {`).slice(1);
	expect(found.length, selector).toBeGreaterThan(0);
	return found.map((rest) => rest.slice(0, rest.indexOf("\n}"))).join("\n");
}

const FIELD = '.color-picker-field .input[data-slot="field"]';
const PANEL = '.color-picker-field [data-slot="panel"]';
const TRACK = `${PANEL} :is([data-slot="hue"], [data-slot="opacity"])`;

describe("useColorPickerFieldRecipe", () => {
	it("color-picker/one-field has the Input's five sizes, with its height and padding", () => {
		const { s, recipe } = render();
		const field = useInputRecipe(s).variants!.size as Record<string, Record<string, string>>;

		expect(Object.keys(recipe.variants!.size)).toEqual(Object.keys(field));
		for (const [size, { height, padding }] of Object.entries(colorPickerSizes)) {
			const { minHeight, paddingLeft, paddingTop, fontSize } = field[size]!;
			const block = 2 * Number(paddingTop!.slice(1));
			// The line, the padding and the border, which an Input comes out at.
			expect(height, size).toBe(
				`max(${minHeight}, calc(${fontSize} * @line-height.normal + @spacing * ${block} + 2px))`,
			);
			expect(Number.parseFloat(padding), size).toBe(Number(paddingLeft!.slice(1)));
			expect((recipe.variants!.size as typeof field)[size], size).toEqual({ fontSize });
		}
	});

	it("sets each token at zero specificity, so one class wins", () => {
		const { css } = render();
		expect(blocks(css, ":where(.color-picker-field)").match(/--[\w-]+(?=:)/g)).toEqual([
			"--color-picker--height",
			"--color-picker--padding",
			"--color-picker--icon--size",
			"--color-picker--swatch--size",
			"--color-picker--edge--color",
			"--color-picker--hover--background",
			"--color-picker--message--color",
			"--color-picker--message--font-size",
			"--color-picker--message--gap",
			"--color-picker--edge--color",
		]);
		for (const size of Object.keys(colorPickerSizes)) {
			// Its height, and the one it has with a finger, whose text is never below 16px.
			expect(blocks(css, `:where(.color-picker-field.-size-${size})`), size).toMatch(
				/--color-picker--height: max\([^;]+;[^@]*@media \(any-pointer: coarse\) \{\s*--color-picker--height: max\([^;]+, 1rem\)/,
			);
		}
	});

	it("color-picker/target-size gives each track 24px that nothing shares, at every size", () => {
		const { s, css } = render();
		expect(blocks(css, `${TRACK} > input`)).toContain("width: 1.5rem;");
		const rem = (value: unknown) => Number(String(value).slice(1));
		const gaps = useColorPickerRecipe(s).variants!.size as Record<string, { gap: string }>;
		const tracks = useColorPickerTrackRecipe(s).variants!.size as Record<string, { width: string }>;
		for (const [size, { width }] of Object.entries(tracks)) {
			const wider = css
				.split(`\n.color-picker-field.-size-${size} .color-picker {`)[1]
				?.match(/gap: ([\d.]+)rem;/)?.[1];
			const gap = wider ? Number(wider) : rem(gaps[size]!.gap);
			// Between two tracks, the gap holds half of what each target has past its track.
			expect(gap, size).toBeGreaterThanOrEqual(1.5 - rem(width));
		}
		for (const { height, "swatch.size": swatch } of Object.values(colorPickerSizes)) {
			expect(Number.parseFloat(height.slice("max(".length))).toBeGreaterThanOrEqual(1.5);
			expect(Number.parseFloat(swatch)).toBeGreaterThanOrEqual(1.5);
		}
	});

	it("color-picker/coarse-target-size grows the buttons and the swatches to 44px", () => {
		const { css } = render();
		for (const slot of ["eyedropper", "swatch"]) {
			const rule = blocks(css, `${PANEL} [data-slot="${slot}"]`);
			expect(rule, slot).toMatch(
				/@media \(any-pointer: coarse\) \{[^}]*eight: (max\()?2\.75rem[^;]*;/,
			);
		}
		expect(blocks(css, `${FIELD} > [data-slot="toggle"]::after`)).toContain(
			"inset-block: calc(-1 * max(0px, (2.75rem - var(--color-picker--height)) / 2) - 1px);",
		);
		expect(blocks(css, `${FIELD} > [data-slot="control"]`)).toContain(
			"min-height: max(var(--color-picker--height), 2.75rem);",
		);
	});

	it("color-picker/thumb-contrast draws a white ring and a black one, and both twice with focus", () => {
		const { css } = render();
		expect(blocks(css, ".color-picker-thumb")).toContain(
			"box-shadow: 0 0 0 2px #fff, 0 0 0 4px #000;",
		);
		expect(css).toContain(
			"box-shadow: 0 0 0 2px #fff, 0 0 0 4px #000, 0 0 0 6px #fff, 0 0 0 8px #000;",
		);
	});

	it("color-picker/forced-colors gives a finger its room without a border, which it would paint", () => {
		const { css } = render();
		expect(blocks(css, `${FIELD} > [data-slot="control"]`)).toMatch(
			/@media \(any-pointer: coarse\) and \(forced-colors: active\) \{\s*border-block-width: 0;/,
		);
	});

	it("color-picker/forced-colors leaves the colors and the rings alone", () => {
		const { css } = render();
		for (const part of ["selector", "track", "thumb"]) {
			expect(blocks(css, `.color-picker-${part}`), part).toContain("forced-color-adjust: none;");
		}
		expect(css).toMatch(/\[data-slot="swatch"\]::before \{[^}]*forced-color-adjust: none;/);
	});

	it("color-picker/focus-visible gives each part a ring, and the field none", () => {
		const { css } = render();
		expect(blocks(css, FIELD)).toContain("outline: none;");
		expect(css).toMatch(
			/\[data-slot="control"\]:focus-visible, [^{]*\[data-slot="swatch"\]:focus-visible \{[^}]*outline: 2px solid var\(--color--focus\);/,
		);
	});

	it("leaves no token unread in a value", () => {
		const { css } = render();
		const own = css.slice(css.indexOf(":where(.color-picker-field)"));
		expect(own).not.toMatch(/@(?!media|container|layer)[a-z-]+/);
	});
});
