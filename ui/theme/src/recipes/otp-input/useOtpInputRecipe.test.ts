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
const CELL = '.otp-cell[data-slot="cell"]';
const FORCED_COLORS = "@media (forced-colors: active)";
const BORDER_COLOR = "var(--otp-input--cell--border-color)";
/** The root while its `<input>` matches `state`. */
const rootWhen = (state: string) => `.otp-input:has(${CONTROL}${state})`;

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

	/** What those rules set, in `media` or else outside any media query. The last one wins, as in CSS. */
	const declared = (selector: string, media = "") => {
		const set: Record<string, string> = {};
		let query = "";
		for (const line of rules(selector)
			.split("\n")
			.map((text) => text.trim())) {
			if (line.startsWith("@media")) {
				query = line.slice(0, -" {".length);
			} else if (line === "}") {
				query = "";
			} else if (line && query === media) {
				const colon = line.indexOf(": ");
				set[line.slice(0, colon)] = line.slice(colon + 2, -1);
			}
		}
		return set;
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
		for (const [size, cell, gap, radius] of [
			["sm", "2.5rem", "0.5rem", "sm"],
			["md", "3rem", "0.75rem", "md"],
			["lg", "3.5rem", "1rem", "md"],
		]) {
			expect(declared(`:where(.otp-input.-size-${size})`)).toEqual({
				"--otp-input--cell--width": cell,
				"--otp-input--cell--height": cell,
				"--otp-input--cell--radius": `var(--border-radius--${radius})`,
				"--otp-input--font-size": `var(--font-size--${size})`,
				"--otp-input--gap": gap,
			});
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

	it("otp-input/digits-in-cells lays the field over the row, with a monospace text and no box of its own", () => {
		expect(declared(`.otp-input ${CONTROL}`)).toMatchObject({
			position: "absolute",
			"inset-block": "0",
			left: "0",
			"box-sizing": "border-box",
			margin: "0",
			padding: "0",
			"padding-left": expect.stringMatching(/^calc\(.+ - 1ch\) \/ 2\)$/) as string,
			border: "0",
			"border-radius": "0",
			background: "transparent",
			color: "inherit",
			"font-family": "var(--otp-input--font-family)",
			"font-size": "var(--otp-input--font-size)",
			"font-weight": "var(--font-weight--medium)",
			"font-variant-ligatures": "none",
			"text-align": "left",
			"text-indent": "0",
			"text-transform": "none",
			outline: "none",
		});
		expect(declared(".otp.otp-input")).toMatchObject({
			position: "relative",
			"box-sizing": "border-box",
			"container-type": "inline-size",
			color: "var(--otp-input--color)",
		});
	});

	it("otp-input/digits-in-cells draws each cell with its border, and a ghost one with its underline", () => {
		expect(declared(`.otp-input ${CELL}`)).toMatchObject({
			position: "relative",
			height: "var(--otp-input--cell--height)",
			"border-width": "1px",
			"border-color": BORDER_COLOR,
			"border-radius": "var(--otp-input--cell--radius)",
		});
		expect(declared(`.otp-input.-variant-ghost ${CELL}`)).toEqual({
			"border-color": "transparent",
			"border-bottom-color": BORDER_COLOR,
			"border-bottom-left-radius": "0",
			"border-bottom-right-radius": "0",
		});
	});

	it("otp-input/fits-narrow shrinks the row, its cells and its gaps where there's less room", () => {
		const row = declared(".otp.otp-input");
		expect(row).toMatchObject({ "min-width": "0", "max-width": "100%" });
		expect(row.width).toContain("var(--otp-input--length) * (var(--otp-input--cell--width)");
		expect(row.gap).toBe("min(var(--otp-input--gap), 100% / (var(--otp-input--length) * 3))");
		expect(declared(`.otp-input ${CELL}`)).toMatchObject({
			flex: "1 1 0",
			width: "auto",
			"min-width": "0",
		});
	});

	it("otp-input/left-to-right lays the cells out left to right on every page", () => {
		expect(declared(".otp.otp-input").direction).toBe("ltr");
	});

	it("otp-input/drawn-groups draws a dash as a border, in the middle of the gap after a group", () => {
		expect(declared(".otp-input [data-group-end]::after")).toEqual({
			content: '""',
			position: "absolute",
			top: "calc(50% - 1px)",
			left: expect.stringContaining("calc(100% + 1px + (") as string,
			width: expect.stringContaining("min(var(--otp-input--dash--width), ") as string,
			"border-top": "2px solid var(--otp-input--dash--color)",
		});
		// The smallest size's own gap has no room for a dash.
		expect(declared(":where(.otp-input.-size-sm:has([data-group-end]))")).toEqual({
			"--otp-input--gap": "0.75rem",
		});
	});

	it("draws a read-only code in dashed cells", () => {
		expect(declared(`${rootWhen("[readonly]")} ${CELL}`)).toEqual({ "border-style": "dashed" });
		expect(declared(`.otp-input ${CONTROL}[readonly]`)).toEqual({ cursor: "default" });
	});

	it("otp-input/invalid-state gives an invalid code's cells the error color, ghost ones all around", () => {
		const invalid = rootWhen('[aria-invalid="true"]');
		expect(declared(invalid)).toEqual({ "--otp-input--cell--border-color": "var(--color--error)" });
		expect(declared(`${invalid} ${CELL}`)).toEqual({
			"border-color": BORDER_COLOR,
			"box-shadow": `inset 0 0 0 1px ${BORDER_COLOR}`,
		});
	});

	it("fades a disabled code, and shows that it can't be used", () => {
		expect(declared(rootWhen(":disabled"))).toEqual({ opacity: "0.5" });
		expect(declared(`.otp-input ${CONTROL}:disabled`)).toEqual({ cursor: "not-allowed" });
	});

	it("otp-input/focus-visible rings the row with an outline 2px thick", () => {
		expect(declared(rootWhen(":focus-visible"))).toEqual({
			outline: "2px solid var(--color--focus)",
			"outline-offset": "2px",
		});
		expect(declared(rootWhen(":focus-visible"), FORCED_COLORS)).toEqual({
			"outline-color": "Highlight",
		});
		expect(declared(".otp.otp-input")["border-radius"]).toBe("var(--otp-input--cell--radius)");
	});

	it("otp-input/no-zoom-on-focus and otp-input/target-size give a touch screen 16px text and 44px", () => {
		expect(declared(`.otp-input ${CONTROL}`, "@media (any-pointer: coarse)")).toEqual({
			"inset-block": "min(0px, (var(--otp-input--cell--height) - 2.75rem) / 2)",
			"font-size": "max(var(--otp-input--font-size), 1rem, 16px)",
		});
	});

	it("otp-input/autofill-visible keeps the browser's fill to the characters", () => {
		expect(declared(`.otp-input ${CONTROL}:autofill`)).toEqual({
			"background-clip": "text",
			"-webkit-text-fill-color": "var(--otp-input--color)",
		});
	});

	it("otp-input/forced-colors names the system's colors, disabled or not", () => {
		expect(declared(`.otp-input ${CONTROL}`, FORCED_COLORS)).toEqual({
			color: "CanvasText",
			"forced-color-adjust": "none",
		});
		expect(declared(`.otp-input ${CONTROL}:autofill`, FORCED_COLORS)).toEqual({
			"-webkit-text-fill-color": "CanvasText",
		});
		expect(declared(`.otp-input ${CONTROL}:disabled`, FORCED_COLORS)).toEqual({
			color: "GrayText",
		});
		expect(declared(rootWhen(":disabled"), FORCED_COLORS)).toEqual({
			"--otp-input--cell--border-color": "GrayText",
			opacity: "1",
		});
	});

	it("otp-input/more-contrast draws the borders in the text's color", () => {
		expect(declared(".otp-input", "@media (prefers-contrast: more)")).toEqual({
			"--otp-input--cell--border-color": "currentColor",
		});
	});

	it("uses no child combinator, since Angular puts host elements between the parts", () => {
		expect(css).not.toMatch(/\.otp-input[^{,]*>/);
	});
});
