import { styleframe } from "@styleframe/core";

import { useInputActionsRecipe } from "./useInputActionsRecipe";

function createInstance() {
	const s = styleframe();
	for (const name of [
		"display",
		"alignItems",
		"flexShrink",
		"gap",
		"cursor",
		"paddingInlineStart",
		"marginInlineEnd",
		"marginBlock",
	]) {
		s.utility(name, ({ value }) => ({ [name]: value }));
	}
	s.variable("spacing", "1rem", { default: true });
	return s;
}

describe("useInputActionsRecipe", () => {
	it("should create a recipe with correct metadata", () => {
		const recipe = useInputActionsRecipe(createInstance());

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("input-actions");
	});

	it("should line its buttons up in a row that keeps its width", () => {
		const recipe = useInputActionsRecipe(createInstance());

		expect(recipe.base).toEqual({
			display: "inline-flex",
			alignItems: "center",
			flexShrink: "0",
			gap: "@0.25",
			cursor: "auto",
		});
	});

	it("should have the field's five sizes, md by default", () => {
		const recipe = useInputActionsRecipe(createInstance());

		expect(Object.keys(recipe.variants!.size)).toEqual(["xs", "sm", "md", "lg", "xl"]);
		expect(recipe.defaultVariants).toEqual({ size: "md" });
	});

	it.each([
		["xs", "@0.25", "-0.25", "-0.25"],
		["sm", "@0.375", "-0.3125", "-0.375"],
		["md", "@0.5", "-0.375", "-0.5"],
		["lg", "@0.625", "-0.4375", "-0.625"],
		["xl", "@0.75", "-0.5", "-0.75"],
	] as const)(
		"should give %s a logical gap, and pull it into the field's padding",
		(size, gap, edge, block) => {
			const recipe = useInputActionsRecipe(createInstance());

			expect(recipe.variants!.size[size]).toEqual({
				paddingInlineStart: gap,
				marginInlineEnd: `calc(@spacing * ${edge})`,
				marginBlock: `calc(@spacing * ${block})`,
			});
		},
	);
});
