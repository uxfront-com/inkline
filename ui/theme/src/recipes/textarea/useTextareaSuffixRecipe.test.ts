import { styleframe } from "@styleframe/core";

import { useTextareaSuffixRecipe } from "./useTextareaSuffixRecipe";

function createInstance() {
	const s = styleframe();
	for (const name of [
		"display",
		"alignItems",
		"flexShrink",
		"color",
		"whiteSpace",
		"userSelect",
		"fontSize",
		"paddingInlineStart",
		"gap",
	]) {
		s.utility(name, ({ value }) => ({ [name]: value }));
	}
	return s;
}

describe("useTextareaSuffixRecipe", () => {
	it("should create a recipe with correct metadata", () => {
		const s = createInstance();
		const recipe = useTextareaSuffixRecipe(s);

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("textarea-suffix");
	});

	it("should have correct base styles", () => {
		const s = createInstance();
		const recipe = useTextareaSuffixRecipe(s);

		expect(recipe.base).toEqual({
			display: "inline-flex",
			alignItems: "center",
			flexShrink: "0",
			color: "color-mix(in srgb, currentColor 75%, transparent)",
			whiteSpace: "nowrap",
			userSelect: "none",
		});
	});

	describe("variants", () => {
		it("should have size variants", () => {
			const s = createInstance();
			const recipe = useTextareaSuffixRecipe(s);

			expect(Object.keys(recipe.variants!.size)).toEqual(["xs", "sm", "md", "lg", "xl"]);
		});

		it("should follow the field's xs and xl sizes", () => {
			const s = createInstance();
			const recipe = useTextareaSuffixRecipe(s);

			expect(recipe.variants!.size.xs).toEqual({
				fontSize: "@font-size.xs",
				paddingInlineStart: "@0.25",
				gap: "@0.125",
			});
			expect(recipe.variants!.size.xl).toEqual({
				fontSize: "@font-size.md",
				paddingInlineStart: "@0.75",
				gap: "@0.5",
			});
		});

		it("should have correct md size styles", () => {
			const s = createInstance();
			const recipe = useTextareaSuffixRecipe(s);

			expect(recipe.variants!.size.md).toEqual({
				fontSize: "@font-size.sm",
				paddingInlineStart: "@0.5",
				gap: "@0.375",
			});
		});
	});

	it("should have correct default variants", () => {
		const s = createInstance();
		const recipe = useTextareaSuffixRecipe(s);

		expect(recipe.defaultVariants).toEqual({
			size: "md",
		});
	});
});
