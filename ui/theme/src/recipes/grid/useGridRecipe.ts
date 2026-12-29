import { createUseRecipe } from "@styleframe/theme";

/** The most columns each limit allows. */
const limits = { 2: "2", 3: "3", 4: "4" } as const;
/** Two boxes, with the narrower one first or last, in the code and on the screen. */
const asides = ["aside-start", "aside-end"] as const;
const columns = ["fit", "2", "3", "4", ...asides] as const;

/** The smallest a column gets. In `rem`, so larger text gives fewer columns. */
const columnWidths = { sm: "10rem", md: "16rem", lg: "22rem" } as const;

/** The space between items. The zero has a unit, since `calc()` refuses one without. */
const gaps = {
	none: "0px",
	sm: "@spacing.sm",
	md: "@spacing.md",
	lg: "@spacing.lg",
} as const;

/** The wide box's smallest share of the row. With less, the narrow one goes below it. */
const MAIN_SHARE = "60%";
/** Takes nearly all the room the narrow box, which grows by 1, leaves. */
const MAIN_GROW = 999;

const DEFAULT_SIZE = "md";

/** As many columns as fit, each at least `width`, or as wide as the row when that's narrower. */
const fill = (width: string) => `repeat(auto-fill, minmax(min(100%, ${width}), 1fr))`;

/**
 * Grid recipe: items in columns that follow the room around the grid, not the screen, with no query and
 * no script. It goes on any element, draws no color, and shows items in the order the code has them.
 *
 * - `columns`: as many as `fit`, at most `2`, `3` or `4`, or a main box beside a narrower one, which
 *   comes first with `aside-start` and last with `aside-end`.
 * - `columnWidth`: the smallest a column gets, and how wide the narrower box starts.
 * - `gap`: the space between items.
 *
 * Each value is a `--layout-grid--…` token, set at zero specificity, so a single class of yours that
 * sets one wins. Each grid sets its own, so a grid in a grid takes nothing from the one around it.
 */
export const useGridRecipe = createUseRecipe(
	"layout-grid",
	{
		base: {},
		variants: {
			columns: {
				fit: {},
				"2": {},
				"3": {},
				"4": {},
				"aside-start": {},
				"aside-end": {},
			},
			columnWidth: {
				sm: {},
				md: {},
				lg: {},
			},
			gap: {
				none: {},
				sm: {},
				md: {},
				lg: {},
			},
		},
		compoundVariants: [
			...columns.map((value) => ({
				match: { columns: value },
				className: `-columns-${value}`,
			})),
			...(["sm", "md", "lg"] as const).map((value) => ({
				match: { columnWidth: value },
				className: `-column-width-${value}`,
			})),
			...(["none", "sm", "md", "lg"] as const).map((value) => ({
				match: { gap: value },
				className: `-gap-${value}`,
			})),
		],
		defaultVariants: {
			columns: "fit",
			columnWidth: DEFAULT_SIZE,
			gap: DEFAULT_SIZE,
		},
	},
	({ selector, variable }) => {
		const columnWidth = variable("layout-grid.column-width", columnWidths[DEFAULT_SIZE], {
			default: true,
		});
		const gap = variable("layout-grid.gap", gaps[DEFAULT_SIZE], { default: true });
		const limit = variable("layout-grid.columns", limits[2], { default: true });

		selector(":where(.layout-grid)", ({ variable }) => {
			variable(columnWidth, columnWidths[DEFAULT_SIZE]);
			variable(gap, gaps[DEFAULT_SIZE]);
		});
		for (const [size, value] of Object.entries(columnWidths)) {
			if (size !== DEFAULT_SIZE) {
				selector(`:where(.layout-grid.-column-width-${size})`, ({ variable }) => {
					variable(columnWidth, value);
				});
			}
		}
		for (const [size, value] of Object.entries(gaps)) {
			if (size !== DEFAULT_SIZE) {
				selector(`:where(.layout-grid.-gap-${size})`, ({ variable }) => {
					variable(gap, value);
				});
			}
		}

		selector(".layout-grid", {
			display: "grid",
			gridTemplateColumns: fill("@layout-grid.column-width"),
			gap: "@layout-grid.gap",
			// A list has all three of its own.
			margin: "0",
			padding: "0",
			listStyle: "none",
		});
		for (const [count, value] of Object.entries(limits)) {
			selector(`:where(.layout-grid.-columns-${count})`, ({ variable }) => {
				variable(limit, value);
			});
		}
		// A column is never narrower than an equal share of the row, so no more than the limit fit.
		selector(".layout-grid:is(.-columns-2, .-columns-3, .-columns-4)", {
			gridTemplateColumns: fill(
				"max(@layout-grid.column-width, (100% - (@layout-grid.columns - 1) * @layout-grid.gap) / @layout-grid.columns)",
			),
		});

		// What's inside can always shrink: a long word wraps, and what scrolls scrolls on its own. At
		// zero specificity, so an item that sets one of these keeps it, like a Container's width.
		selector(":where(.layout-grid > *)", {
			minWidth: "0",
			maxWidth: "100%",
			overflowWrap: "anywhere",
			"@media print": {
				breakInside: "avoid",
			},
		});
		// Also a picture inside an item. One with a size of its own, like an Avatar's, keeps it.
		selector(":where(.layout-grid img)", {
			maxWidth: "100%",
			height: "auto",
		});

		for (const aside of asides) {
			const [narrow, wide] =
				aside === "aside-start" ? ["first-child", "last-child"] : ["last-child", "first-child"];
			const grid = `.layout-grid.-columns-${aside}`;
			// They wrap once the wide box would get less than its share.
			selector(grid, {
				display: "flex",
				flexWrap: "wrap",
			});
			selector(`${grid} > :${narrow}`, {
				flex: "1 1 @layout-grid.column-width",
			});
			selector(`${grid} > :${wide}`, {
				flex: `${MAIN_GROW} 1 0`,
				minWidth: MAIN_SHARE,
			});
			// Either box can be longer than a page, so it has to split somewhere.
			selector(`${grid} > *`, {
				"@media print": {
					breakInside: "auto",
				},
			});
		}
	},
);
