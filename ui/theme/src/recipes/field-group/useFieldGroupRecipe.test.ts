import { styleframe } from "@styleframe/core";

import { useFieldGroupRecipe } from "./useFieldGroupRecipe";

function createInstance() {
	const s = styleframe();
	for (const name of [
		"display",
		"verticalAlign",
		"position",
		"flexDirection",
		"width",
		"minWidth",
		"flexBasis",
		"flexGrow",
		"borderTopRightRadius",
		"borderBottomRightRadius",
		"borderRightWidth",
		"borderTopLeftRadius",
		"borderBottomLeftRadius",
		"borderBottomWidth",
	]) {
		s.utility(name, ({ value }) => ({ [name]: value }));
	}
	return s;
}

interface Rule {
	query: string;
	declarations: Record<string, unknown>;
}

describe("useFieldGroupRecipe", () => {
	it("should create a recipe with correct metadata", () => {
		const s = createInstance();
		const recipe = useFieldGroupRecipe(s);

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("field-group");
	});

	it("should have correct base styles", () => {
		const s = createInstance();
		const recipe = useFieldGroupRecipe(s);

		expect(recipe.base).toEqual({
			display: "inline-flex",
			verticalAlign: "middle",
			position: "relative",
		});
	});

	describe("variants", () => {
		it("should have orientation variants", () => {
			const s = createInstance();
			const recipe = useFieldGroupRecipe(s);

			expect(recipe.variants!.orientation).toEqual({
				horizontal: { flexDirection: "row" },
				vertical: { flexDirection: "column" },
				responsive: {},
			});
		});

		it("should have block variants", () => {
			const s = createInstance();
			const recipe = useFieldGroupRecipe(s);

			expect(recipe.variants!.block).toEqual({
				true: { display: "flex", width: "100%" },
				false: {},
			});
		});
	});

	it("should have correct default variants", () => {
		const s = createInstance();
		const recipe = useFieldGroupRecipe(s);

		expect(recipe.defaultVariants).toEqual({
			orientation: "horizontal",
			block: "false",
		});
	});

	describe("compound variants", () => {
		it("should have 4 compound variants total", () => {
			const s = createInstance();
			const recipe = useFieldGroupRecipe(s);

			expect(recipe.compoundVariants).toHaveLength(4);
		});

		it("should have horizontal className compound variant", () => {
			const s = createInstance();
			const recipe = useFieldGroupRecipe(s);

			const horizontal = recipe.compoundVariants!.find(
				(cv) => cv.match.orientation === "horizontal",
			);

			expect(horizontal).toEqual({
				match: { orientation: "horizontal" },
				className: "-horizontal",
			});
		});

		it("should have vertical className compound variant", () => {
			const s = createInstance();
			const recipe = useFieldGroupRecipe(s);

			const vertical = recipe.compoundVariants!.find((cv) => cv.match.orientation === "vertical");

			expect(vertical).toEqual({
				match: { orientation: "vertical" },
				className: "-vertical",
			});
		});

		it("should have block className compound variant", () => {
			const s = createInstance();
			const recipe = useFieldGroupRecipe(s);

			const block = recipe.compoundVariants!.find((cv) => cv.match.block === "true");

			expect(block).toEqual({
				match: { block: "true" },
				className: "-block",
			});
		});
	});

	describe("seam selectors", () => {
		/** What the setup gives a control of a group with these classes, one entry for each rule. */
		function rulesFor(group: string, property: string) {
			const s = createInstance();
			useFieldGroupRecipe(s);
			return s.root.children
				.filter(
					(child): child is typeof child & Rule =>
						child.type === "selector" && (child as Rule).query.startsWith(`.field-group${group} `),
				)
				.filter(({ declarations }) => property in declarations);
		}

		it("flattens horizontal seams and grows fields", () => {
			const [first] = rulesFor(".-horizontal", "borderStartEndRadius");
			expect(first?.declarations).toMatchObject({
				borderStartEndRadius: "0",
				borderEndEndRadius: "0",
			});
			const [next] = rulesFor(".-horizontal", "marginInlineStart");
			expect(next?.declarations).toMatchObject({
				marginInlineStart: "-1px",
				borderStartStartRadius: "0",
				borderEndStartRadius: "0",
			});
			// The controls keep their four borders, and overlap.
			expect(rulesFor(".-horizontal", "borderRightWidth")).toEqual([]);

			const widths = rulesFor(":not(.-vertical)", "flexGrow").map(
				({ declarations }) => declarations,
			);
			expect(widths).toEqual([
				{ flexGrow: "1", minWidth: "0" },
				{ flexGrow: "1", minWidth: "var(--field-group--select--min-width, 6rem)" },
				{ flexGrow: "1", minWidth: "var(--field-group--combobox--min-width, 8.5rem)" },
			]);
		});

		it("flattens vertical seams", () => {
			const [first] = rulesFor(".-vertical", "borderEndStartRadius");
			expect(first?.declarations).toMatchObject({
				borderEndStartRadius: "0",
				borderEndEndRadius: "0",
			});
			const [next] = rulesFor(".-vertical", "marginBlockStart");
			expect(next?.declarations).toMatchObject({
				marginBlockStart: "-1px",
				borderStartStartRadius: "0",
				borderStartEndRadius: "0",
			});
			expect(rulesFor(".-vertical", "borderBottomWidth")).toEqual([]);
		});

		it("equal-fills buttons in block mode", () => {
			const [block, ...rest] = rulesFor(".-block", "flexBasis");
			expect(rest).toEqual([]);
			expect(block?.query).toContain(".button");
			expect(block?.declarations).toEqual({ flexBasis: "0", flexGrow: "1" });
		});
	});

	describe("config overrides", () => {
		it("should allow overriding base styles", () => {
			const s = createInstance();
			const recipe = useFieldGroupRecipe(s, {
				base: { display: "flex" },
			});

			expect(recipe.base!.display).toBe("flex");
			expect(recipe.base!.verticalAlign).toBe("middle");
			expect(recipe.base!.position).toBe("relative");
		});
	});

	describe("filter", () => {
		it("should filter orientation variants", () => {
			const s = createInstance();
			const recipe = useFieldGroupRecipe(s, {
				filter: { orientation: ["horizontal"] },
			});

			expect(Object.keys(recipe.variants!.orientation)).toEqual(["horizontal"]);
		});

		it("should prune compound variants when filtering orientation", () => {
			const s = createInstance();
			const recipe = useFieldGroupRecipe(s, {
				filter: { orientation: ["horizontal"] },
			});

			const orientationCompounds = recipe.compoundVariants!.filter(
				(cv) => cv.match.orientation !== undefined,
			);
			expect(orientationCompounds).toHaveLength(1);
			expect(orientationCompounds[0]!.match.orientation).toBe("horizontal");
		});

		it("should adjust default variants when filtered out", () => {
			const s = createInstance();
			const recipe = useFieldGroupRecipe(s, {
				filter: { orientation: ["vertical"] },
			});

			expect(recipe.defaultVariants?.orientation).toBeUndefined();
			expect(recipe.defaultVariants?.block).toBe("false");
		});
	});
});
