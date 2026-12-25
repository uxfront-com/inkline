import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useInputRecipe } from "../input";
import { fileUploadSizes } from "./fileUploadLook";
import { useFileUploadRecipe } from "./index";

function render(options?: { focus?: boolean }) {
	const s = styleframe();
	useDesignTokensPreset(s);
	if (options?.focus === false) {
		s.root.variables = s.root.variables.filter(({ name }) => name !== "color.focus");
	}
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const recipe = useFileUploadRecipe(s);
	return { s, recipe, css: consumeCSS(s.root, s.options) };
}

/** Every block of one selector, up to its closing brace. */
function block(css: string, selector: string): string {
	const rules = css.split("\n}").filter((rule) => rule.trimStart().startsWith(`${selector} {`));
	expect(rules.length, selector).toBeGreaterThan(0);
	return rules.join("\n}");
}

const area = '.file-upload > [data-slot="area"]';
const item = '.file-upload > [data-slot="list"] > [data-slot="item"]';
const disabled = '.file-upload:has(> [data-slot="control"]:disabled) > [data-slot="area"]';

describe("useFileUploadRecipe", () => {
	const { s, recipe, css } = render();

	it("has three axes, and no ghost, which would hide where to drop", () => {
		expect(Object.keys(recipe.variants!)).toEqual(["color", "variant", "size"]);
		expect(Object.keys(recipe.variants!.color)).toEqual(["light", "dark", "neutral"]);
		expect(Object.keys(recipe.variants!.variant)).toEqual(["default", "soft"]);
		expect(Object.keys(recipe.variants!.size)).toEqual(["xs", "sm", "md", "lg", "xl"]);
		expect(recipe.defaultVariants).toEqual({ color: "neutral", variant: "default", size: "md" });
	});

	it("takes the Input's text size and corners at each size", () => {
		const input = useInputRecipe(s).variants!.size;
		for (const size of ["xs", "sm", "md", "lg", "xl"] as const) {
			const values = fileUploadSizes[size];
			expect(input[size]).toMatchObject({
				fontSize: values["font-size"],
				borderRadius: values.radius,
			});
		}
	});

	it("sets each token at zero specificity, in rem", () => {
		expect(block(css, ":where(.file-upload)")).toContain("--file-upload--area--height: 5.5rem;");
		expect(block(css, ":where(.file-upload.-size-xs)")).toContain(
			"--file-upload--area--height: 4.25rem;",
		);
		expect(block(css, ":where(.file-upload.-size-xl)")).toContain(
			"--file-upload--area--height: 7rem;",
		);
	});

	it("file-upload/resizable gives the area a least height, so it grows with its text", () => {
		const rules = block(css, `${area}, .file-upload > [data-slot="control"]:not([hidden])`);
		expect(rules).toContain("min-height: var(--file-upload--area--height);");
		expect(rules).not.toMatch(/[^-]height: /);
	});

	it("file-upload/follows-direction uses no left or right", () => {
		const own = css.slice(css.indexOf("\n:where(.file-upload)"));
		expect(own).not.toMatch(/(margin|padding|border|inset)-(left|right)|[^-](left|right):/);
	});

	it("file-upload/drag-look draws a solid edge, over an error's too", () => {
		const dragging = block(
			css,
			'.file-upload[data-dragging][data-dragging][data-dragging] > [data-slot="area"]',
		);
		expect(dragging).toContain("border-style: solid;");
		expect(dragging).toContain("border-color: var(--file-upload--area--dragging--border-color);");
	});

	it("file-upload/drop-words hides the hint with a coarse pointer, and while disabled", () => {
		expect(block(css, `${area} > [data-slot="hint"]`)).toMatch(
			/@media \(pointer: coarse\) \{\s*display: none;/,
		);
		expect(block(css, `${disabled} > [data-slot="hint"]`)).toContain("display: none;");
	});

	it("file-upload/long-names wraps a name, and never cuts it", () => {
		const rules = block(css, `${item} [data-slot="name"]`);
		expect(rules).toContain("overflow-wrap: anywhere;");
		expect(css.slice(css.indexOf("\n:where(.file-upload)"))).not.toMatch(/text-overflow|nowrap/);
	});

	it("file-upload/resizable gives each part of a row a line of its own, as wide as the row lets it", () => {
		expect(block(css, item)).toContain("grid-template-columns: auto minmax(0, 1fr) auto;");
		const column = css.match(/[^}]*\{\s*grid-column: 2;\s*\}/)?.[0] ?? "";
		for (const part of ["name", "size", "progress", "status", "error", "retry"]) {
			expect(column).toContain(`[data-slot="${part}"]`);
		}
	});

	it("file-upload/coarse-target-size makes a row as tall as a finger's hit area", () => {
		expect(block(css, item)).toMatch(/@media \(any-pointer: coarse\) \{\s*min-height: 2\.75rem;/);
	});

	it("file-upload/forced-colors draws each state in a system color", () => {
		expect(block(css, disabled)).toMatch(
			/@media \(forced-colors: active\) \{\s*border-color: GrayText;/,
		);
		expect(
			block(css, '.file-upload[data-dragging][data-dragging][data-dragging] > [data-slot="area"]'),
		).toMatch(/@media \(forced-colors: active\) \{\s*border-color: Highlight;/);
	});

	it("falls back to the primary color without color.focus", () => {
		const { css } = render({ focus: false });
		expect(css).toContain("--file-upload--area--dragging--border-color: var(--color--primary);");
	});
});
