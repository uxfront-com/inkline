import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { describe, expect, it } from "vitest";

import { useCheckboxFieldRecipe } from "../checkbox/useCheckboxFieldRecipe";
import { useCheckboxRecipe } from "../checkbox/useCheckboxRecipe";
import { useRadioGroupRecipe } from "../radio/useRadioGroupRecipe";
import { useFieldRecipe } from "./useFieldRecipe";

type Node = {
	type: string;
	query?: string;
	rule?: string;
	declarations: Record<string, unknown>;
	children: Array<Node>;
};

function createInstance() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	return s;
}

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

function find(s: ReturnType<typeof styleframe>, query: string) {
	const node = (s.root.children as Array<Node>).find(
		(child) => child.type === "selector" && child.query === query,
	);
	expect(node, query).toBeDefined();
	return node!;
}

describe("useFieldRecipe", () => {
	it("creates the field recipe, with a size axis from xs to xl that defaults to md", () => {
		const s = createInstance();
		const recipe = useFieldRecipe(s);

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("field");
		expect(Object.keys(recipe.variants!.size)).toEqual([...sizes]);
		expect(recipe.defaultVariants).toEqual({ size: "md" });
		expect(recipe.compoundVariants).toEqual(
			sizes.map((size) => ({ match: { size }, className: `-size-${size}` })),
		);
	});

	it("stacks its parts in a column, and never overflows a narrow column", () => {
		const s = createInstance();
		const recipe = useFieldRecipe(s);

		expect(recipe.base).toEqual({
			display: "flex",
			flexDirection: "column",
			minWidth: "0",
			color: "@color.text",
		});
	});

	it("field/like-groups gives its parts the Radio Group's gap at each size, and its legend's, hint's and error's text", () => {
		const s = createInstance();
		const field = useFieldRecipe(s);
		const group = useRadioGroupRecipe(s);

		for (const size of sizes) {
			expect(field.variants!.size[size], size).toEqual(group.variants!.size[size]);
		}
		const legend = find(s, ".radio-group > legend").declarations;
		expect(find(s, '.field > [data-slot="label"]').declarations).toEqual({
			fontSize: legend.fontSize,
			fontWeight: legend.fontWeight,
			color: legend.color,
		});
		const pairs = [
			[
				'.field > [data-slot="hint"], .field > [data-slot="error"]',
				'.radio-group > [data-slot="hint"], .radio-group > [data-slot="error"]',
			],
			['.field > [data-slot="hint"]', '.radio-group > [data-slot="hint"]'],
			['.field > [data-slot="error"]', '.radio-group > [data-slot="error"]'],
		];
		for (const [ours, theirs] of pairs) {
			expect(find(s, ours!).declarations, ours).toEqual(find(s, theirs!).declarations);
		}
		const dark = ':is(.dark-theme, [data-theme="dark"]) &';
		const errorIn = (query: string) =>
			find(s, query).children.find((child) => child.query === dark);
		expect(errorIn('.field > [data-slot="error"]')?.declarations).toEqual(
			errorIn('.radio-group > [data-slot="error"]')?.declarations,
		);
	});

	it("field/label-position puts a Switch on its label's row, with the hint and error under both", () => {
		const s = createInstance();
		useFieldRecipe(s);

		expect(find(s, '.field[data-control="switch"]').declarations).toEqual({
			display: "grid",
			gridTemplateColumns: "1fr auto",
			alignItems: "center",
		});
		expect(
			find(
				s,
				'.field[data-control="switch"] > [data-slot="hint"], .field[data-control="switch"] > [data-slot="error"]',
			).declarations,
		).toEqual({ gridColumn: "1 / -1" });
	});

	it.each(sizes)(
		"field/checkbox-indent starts a Checkbox's hint and error where its label does, at %s",
		(size) => {
			const s = createInstance();
			useFieldRecipe(s);
			const box = useCheckboxFieldRecipe(s);
			const checkbox = useCheckboxRecipe(s);

			// The box's width is its size's, and the gap the label's, whose `@<n>` is that many spacings.
			const width = String((box.variants!.size[size] as Record<string, unknown>).width);
			const gap = String((checkbox.variants!.size[size] as Record<string, unknown>).gap).replace(
				/^@/,
				"var(--spacing) * ",
			);
			const css = consumeCSS(s.root, s.options);
			const query = `.field.-size-${size}[data-control="checkbox"] > [data-slot="hint"], .field.-size-${size}[data-control="checkbox"] > [data-slot="error"]`;
			expect(css).toContain(`${query} {\n\tpadding-inline-start: calc(${width} + ${gap});\n}`);
		},
	);

	it("field/resizable sets every size and space in rem or a token", () => {
		const s = createInstance();
		useFieldRecipe(s);
		const css = consumeCSS(s.root, s.options);
		const field = css
			.split("}")
			.filter((rule) => rule.includes(".field"))
			.join("}");
		expect(field).not.toMatch(/\d+px/);
	});

	it("field/mirrors-in-rtl uses logical properties only", () => {
		const s = createInstance();
		useFieldRecipe(s);
		const css = consumeCSS(s.root, s.options);
		const field = css
			.split("}")
			.filter((rule) => rule.includes(".field"))
			.join("}");
		expect(field).not.toMatch(/(padding|margin)-(left|right)|[^-](left|right):/);
	});

	it("field/forced-colors dims a disabled control's label, and keeps it visible in GrayText in forced colors", () => {
		const s = createInstance();
		useFieldRecipe(s);

		const css = consumeCSS(s.root, s.options);
		const rule = css.slice(
			css.indexOf('.field:has([data-slot="control"]:disabled) > [data-slot="label"] {'),
		);
		expect(rule).toMatch(
			/^[^{]+\{\s*opacity: 0\.5;\s*@media \(forced-colors: active\) \{\s*opacity: 1;\s*color: GrayText;\s*\}\s*\}/,
		);
	});

	it("emits valid CSS", () => {
		const s = createInstance();
		useFieldRecipe(s);
		const css = consumeCSS(s.root, s.options);
		expect(css).toContain('.field > [data-slot="label"]');
		expect(css).toContain('.field.-size-md[data-control="checkbox"]');
	});
});
