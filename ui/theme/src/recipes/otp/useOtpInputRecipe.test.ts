import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useOtpInputRecipe } from "./index";

function render() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useOtpInputRecipe(s);
	return { recipe, css: consumeCSS(s.root, s.options) };
}

const CONTROL = '[data-slot="control"]';

describe("useOtpInputRecipe", () => {
	const { recipe, css } = render();

	/** The declarations of every top-level rule with this selector, with their media queries. */
	const rules = (selector: string) => {
		const found = css
			.split(`\n${selector} {`)
			.slice(1)
			.map((rest) => rest.slice(0, rest.indexOf("\n}")));
		expect(found.length, selector).toBeGreaterThan(0);
		return found.join("\n");
	};

	it("otp-input/shared-vocabulary has the Input's colors and variants, neutral, default and md by default", () => {
		expect(recipe.name).toBe("otp-input");
		expect(
			Object.fromEntries(
				Object.entries(recipe.variants!).map(([axis, values]) => [axis, Object.keys(values)]),
			),
		).toEqual({
			color: ["light", "dark", "neutral"],
			variant: ["default", "soft", "ghost"],
			size: ["sm", "md", "lg"],
		});
		expect(recipe.defaultVariants).toEqual({ color: "neutral", variant: "default", size: "md" });
	});

	it("otp-input/tokens sets each token at zero specificity", () => {
		const block = rules(":where(.otp-input)");
		for (const token of [
			"color",
			"font-size",
			"font-family",
			"gap",
			"cell--width",
			"cell--height",
			"cell--radius",
			"cell--border-color",
			"dash--width",
			"dash--color",
		]) {
			expect(block).toContain(`--otp-input--${token}:`);
		}
	});

	it("otp-input/resizable sizes the cells and their gaps in rem", () => {
		for (const [size, cell, gap] of [
			["sm", "2.5rem", "0.5rem"],
			["md", "3rem", "0.75rem"],
			["lg", "3.5rem", "1rem"],
		]) {
			const block = rules(`:where(.otp-input.-size-${size})`);
			expect(block).toContain(`--otp-input--cell--width: ${cell};`);
			expect(block).toContain(`--otp-input--cell--height: ${cell};`);
			expect(block).toContain(`--otp-input--gap: ${gap};`);
		}
	});

	it("knows each length a code can have", () => {
		for (const length of [4, 5, 6, 7, 8, 9, 10]) {
			expect(rules(`.otp-input[data-length="${length}"]`)).toContain(
				`--otp-input--length: ${length};`,
			);
		}
	});

	it("otp-input/digits-in-cells keeps its spacing over people's own, in a field wider than the row", () => {
		const block = rules(`.otp-input ${CONTROL}`);
		expect(block).toMatch(/letter-spacing: [^;]+ !important;/);
		expect(block).toMatch(/word-spacing: [^;]+ !important;/);
		expect(block).toContain("width: calc(100% + (100cqi");
		expect(rules(".otp.otp-input")).toContain("overflow-x: clip;");
	});

	it("otp-input/focus-visible rings the row with an outline 2px thick", () => {
		const block = rules(`.otp-input:has(${CONTROL}:focus-visible)`);
		expect(block).toContain("outline: 2px solid var(--color--focus);");
		expect(block).toContain("outline-color: Highlight;");
	});

	it("otp-input/no-zoom-on-focus and otp-input/target-size give a touch screen 16px text and 44px", () => {
		const block = rules(`.otp-input ${CONTROL}`);
		const touch = block.slice(block.indexOf("@media (any-pointer: coarse)"));
		expect(touch).toContain("16px)");
		expect(touch).toContain("2.75rem");
	});

	it("otp-input/stable-size draws the invalid border's second pixel inside", () => {
		expect(
			rules(`.otp-input:has(${CONTROL}[aria-invalid="true"]) .otp-cell[data-slot="cell"]`),
		).toContain("box-shadow: inset 0 0 0 1px");
	});

	it("otp-input/autofill-visible keeps the browser's fill to the characters", () => {
		expect(rules(`.otp-input ${CONTROL}:autofill`)).toContain("background-clip: text;");
	});

	it("otp-input/forced-colors names the system's colors, and otp-input/more-contrast the text's", () => {
		expect(rules(`.otp-input ${CONTROL}`)).toContain("forced-color-adjust: none;");
		expect(rules(`.otp-input ${CONTROL}:disabled`)).toContain("color: GrayText;");
		const contrast = rules(".otp-input");
		expect(contrast).toContain("@media (prefers-contrast: more)");
		expect(contrast).toContain("--otp-input--cell--border-color: currentColor;");
	});

	it("uses no child combinator, since Angular puts host elements between the parts", () => {
		expect(css).not.toMatch(/\.otp-input[^{,]*>/);
	});
});
