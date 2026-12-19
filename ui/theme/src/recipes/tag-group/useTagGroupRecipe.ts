import { createUseRecipe } from "@styleframe/theme";

/** The five sizes, the Tag's own, from the Open Components Tag Group standard. */
const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

/**
 * Each size's tag height and empty-state font size, in `rem`: the Tag's height
 * and font size at the same size, so the empty state is as tall as a tag.
 */
const sizeTokens = {
	xs: { itemHeight: "1.125rem", emptyFontSize: "0.6875rem" },
	sm: { itemHeight: "1.25rem", emptyFontSize: "0.75rem" },
	md: { itemHeight: "1.5rem", emptyFontSize: "0.75rem" },
	lg: { itemHeight: "1.75rem", emptyFontSize: "0.875rem" },
	xl: { itemHeight: "2rem", emptyFontSize: "0.875rem" },
} satisfies Record<(typeof sizes)[number], { itemHeight: string; emptyFontSize: string }>;

/** The smallest press WCAG 2.5.8 allows, and the height a finger needs on a touch screen. */
const MIN_TARGET = "1.5rem";
const MIN_TOUCH_TARGET = "2.75rem";

/**
 * How far apart rows sit, so a tag's hit area, `target` tall, never covers a
 * tag on the next row: the target less the tag's height, and never less than
 * the gap between tags.
 */
function rowGap(target: string): string {
	return `max(@tag-group.gap, calc(${target} - @tag-group.item.height))`;
}

/**
 * Tag Group recipe: the list a group of Tags sits in. It has one axis, `size`,
 * which only sets the space between rows and the empty state's size: each tag
 * keeps its own recipe, and the group sets none of the Tag's tokens.
 *
 * The look comes from the standard's five `--tag-group--…` tokens. Each is set
 * on `:where(.tag-group)`, and each size's on `:where(.tag-group.-size-<size>)`,
 * at zero specificity, so a single class of yours that sets one wins. The parts
 * are styled by the `data-slot` `ITagGroup` renders: `list`, `item` and `empty`.
 */
export const useTagGroupRecipe = createUseRecipe(
	"tag-group",
	{
		base: {},
		variants: {
			size: {
				xs: {},
				sm: {},
				md: {},
				lg: {},
				xl: {},
			},
		},
		compoundVariants: sizes.map((size) => ({
			match: { size },
			className: `-size-${size}`,
		})),
		defaultVariants: {
			size: "md",
		},
	},
	(s) => {
		const { selector, variable } = s;

		// Projects that replace the default colors may not define `color.focus`,
		// so the ring falls back to the primary color it references.
		const focusColor = s.root.variables.some((v) => v.name === "color.focus")
			? "@color.focus"
			: "@color.primary";

		const md = sizeTokens.md;
		const emptyColor = "color-mix(in srgb, @color.text 75%, transparent)";
		const tokens = {
			gap: variable("tag-group.gap", "0.25rem", { default: true }),
			itemHeight: variable("tag-group.item.height", md.itemHeight, { default: true }),
			rowGap: variable("tag-group.row-gap", rowGap(MIN_TARGET), { default: true }),
			emptyColor: variable("tag-group.empty.color", emptyColor, { default: true }),
			emptyFontSize: variable("tag-group.empty.font-size", md.emptyFontSize, { default: true }),
		};

		selector(":where(.tag-group)", ({ variable }) => {
			variable(tokens.gap, "0.25rem");
			variable(tokens.itemHeight, md.itemHeight);
			variable(tokens.rowGap, rowGap(MIN_TARGET));
			variable(tokens.emptyColor, emptyColor);
			variable(tokens.emptyFontSize, md.emptyFontSize);
		});
		// On touch screens, a tag's hit area reaches 44px tall, so rows sit further apart.
		selector(":where(.tag-group)", {
			"@media (any-pointer: coarse)": {
				"--tag-group--row-gap": rowGap(MIN_TOUCH_TARGET),
			},
		});
		for (const size of sizes.filter((size) => size !== "md")) {
			selector(`:where(.tag-group.-size-${size})`, ({ variable }) => {
				variable(tokens.itemHeight, sizeTokens[size].itemHeight);
				variable(tokens.emptyFontSize, sizeTokens[size].emptyFontSize);
			});
		}

		// Tags wrap onto as many rows as they need, from the start edge, so the
		// group never scrolls sideways and mirrors itself in right-to-left text.
		const list = '.tag-group > [data-slot="list"]';
		selector(list, {
			display: "flex",
			flexWrap: "wrap",
			alignItems: "center",
			gap: "@tag-group.row-gap @tag-group.gap",
			margin: "0",
			padding: "0",
			listStyle: "none",
			outline: "none",
		});
		// An item can shrink, so a long label ends in the Tag's ellipsis rather than overflowing.
		selector('.tag-group [data-slot="item"]', {
			display: "flex",
			minWidth: "0",
			maxWidth: "100%",
			margin: "0",
			padding: "0",
		});

		// As tall as a tag, so nothing below the group moves when the last tag goes.
		const empty = '.tag-group > [data-slot="empty"]';
		selector(empty, {
			display: "flex",
			alignItems: "center",
			boxSizing: "border-box",
			minHeight: "@tag-group.item.height",
			margin: "0",
			color: "@tag-group.empty.color",
			fontSize: "@tag-group.empty.font-size",
			lineHeight: "1.25",
			outline: "none",
		});

		// The list takes focus only when tags are left that can't be removed, and
		// the empty state when none are. Each draws the ring outside itself, on the page.
		selector(`${list}, ${empty}`, {
			"&:focus-visible": {
				outline: `2px solid ${focusColor}`,
				outlineOffset: "2px",
			},
		});

		// Forced colors mode drops the mixed color, so the text and the ring take system colors.
		selector(empty, {
			"@media (forced-colors: active)": {
				color: "CanvasText",
			},
		});
		selector(`${list}:focus-visible, ${empty}:focus-visible`, {
			"@media (forced-colors: active)": {
				outlineColor: "Highlight",
			},
		});
	},
);
