import { createUseRecipe } from "@styleframe/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

const sizes = ["sm", "md", "lg"] as const;

/** A dark theme around the data table, as Styleframe's `dark` modifier reads it. */
const DARK = ':is(.dark-theme, [data-theme="dark"])';

/** Under this width, the search goes under the title. The frame is measured, not the screen. */
const NARROW = "@container data-table (max-width: 36rem)";
const FORCED_COLORS = "@media (forced-colors: active)";
const MORE_CONTRAST = "@media (prefers-contrast: more)";
const REDUCED_MOTION = "@media (prefers-reduced-motion: reduce)";

/** The free Table's parts, reached from the data table around it. */
const TABLE = '.data-table .table > [data-slot="scroll"] > [data-slot="table"]';
const MESSAGE = `${TABLE} > [data-slot="body"] > [data-slot="message"]`;

/** What each size sets. The control is as tall as the Input and the small Button of that size. */
const sizeTokens = {
	sm: { "font-size": "@font-size.xs", padding: "0.5rem", "control.height": "2rem" },
	md: { "font-size": "@font-size.sm", padding: "0.75rem", "control.height": "2.5rem" },
	lg: { "font-size": "@font-size.md", padding: "1rem", "control.height": "3rem" },
} satisfies Record<(typeof sizes)[number], Record<string, string>>;

/**
 * Data Table recipe: the frame around a data table, which also lays out every part `IDataTable`
 * puts in it by its `data-slot`: the `toolbar` with its `title`, `count` and `search`, the `bulk` bar
 * with its `selected` count, the free Table and the `footer`.
 *
 * - The toolbar and the bar share one place. The bar covers the title once rows are selected, so the
 *   rows never move, and the search stays where it is.
 * - The toolbar keeps the search's room before a script runs, so nothing moves as it comes in.
 * - The table's caption is hidden from sight, since the title shows it, and still names the table.
 *
 * The look goes through its `--data-table--…` tokens, each set at zero specificity, so one class of
 * yours that sets one wins. The table inside keeps its own `--table--…` tokens.
 */
export const dataTableRecipe = createUseRecipe(
	"data-table",
	{
		base: {},
		variants: { size: { sm: {}, md: {}, lg: {} } },
		compoundVariants: sizes.map((size) => ({ match: { size }, className: `-size-${size}` })),
		defaultVariants: { size: "md" },
	},
	({ selector, variable, keyframes }) => {
		const defaults: Record<string, string> = {
			...sizeTokens.md,
			color: "@color.text",
			"border-color": "@color.gray-200",
			"border-radius": "@border-radius.md",
			"count.color": "@color.text-weak",
			"bulk.background": "color-mix(in srgb, @color.primary 12%, @color.background)",
			"progress.color": "@color.primary",
			// The search is this wide where there's room, and half the toolbar where there isn't.
			"search.width": "20rem",
			// The room a message gets above and below it, so a table with no rows keeps its shape.
			"message.padding-block": "2.5rem",
		};
		const tokens = Object.fromEntries(
			Object.entries(defaults).map(([name, value]) => [
				name,
				variable(`data-table.${name}`, value, { default: true }),
			]),
		);
		/** Sets each token in `values` on `root`, by its name without `data-table.`. */
		const set = (root: string, values: Record<string, string>) =>
			selector(`:where(${root})`, ({ variable }) => {
				for (const [name, value] of Object.entries(values)) {
					const token = tokens[name];
					if (!token) {
						throw new Error(`The Data Table has no ${name} token`);
					}
					variable(token, value);
				}
			});

		set(".data-table", defaults);
		set(`${DARK} .data-table`, { "border-color": "@color.gray-700" });
		set(".data-table.-size-sm", sizeTokens.sm);
		set(".data-table.-size-lg", sizeTokens.lg);
		selector(":where(.data-table)", {
			[MORE_CONTRAST]: {
				"--data-table--border-color": "currentColor",
				"--data-table--count--color": "currentColor",
			},
			[FORCED_COLORS]: {
				"--data-table--border-color": "CanvasText",
				"--data-table--count--color": "CanvasText",
				"--data-table--progress--color": "Highlight",
			},
		});

		keyframes("data-table-spin", {
			to: { transform: "rotate(360deg)" },
		});
		// The line is 40% of the table wide, and these put it past each end.
		keyframes("data-table-progress", {
			from: { backgroundPosition: "-67% 0" },
			to: { backgroundPosition: "167% 0" },
		});

		// One column, and a row each for the toolbar, the table and the footer. The bar of bulk actions
		// goes in the toolbar's row, over its title.
		selector(".data-table", {
			containerName: "data-table",
			containerType: "inline-size",
			display: "grid",
			gridTemplateColumns: "minmax(0, 1fr)",
			boxSizing: "border-box",
			width: "100%",
			border: "1px solid @data-table.border-color",
			borderRadius: "@data-table.border-radius",
			color: "@data-table.color",
			fontSize: "@data-table.font-size",
			lineHeight: "@line-height.normal",
		});

		// The toolbar: the title at the start and the search at the end. It's as tall with no search
		// in it, before a script runs and on Astro.
		selector('.data-table [data-slot="toolbar"]', {
			gridRow: "1",
			gridColumn: "1",
			boxSizing: "border-box",
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			gap: "@data-table.padding",
			minHeight: "calc(@data-table.control.height + 2 * @data-table.padding)",
			padding: "@data-table.padding",
			borderBlockEnd: "1px solid @data-table.border-color",
			[NARROW]: {
				flexDirection: "column",
				alignItems: "stretch",
				justifyContent: "flex-start",
				// Two rows, the room between them, and the line under the toolbar.
				minHeight: "calc(2 * @data-table.control.height + 3 * @data-table.padding + 1px)",
			},
		});
		selector('.data-table [data-slot="toolbar"] > [data-slot="title"]', {
			display: "flex",
			alignItems: "center",
			gap: "0.5rem",
			minWidth: "0",
			minHeight: "@data-table.control.height",
			fontWeight: "@font-weight.semibold",
			// A long name wraps, and only a word that's too long breaks.
			overflowWrap: "break-word",
		});
		selector('.data-table [data-slot="toolbar"] [data-slot="count"]', {
			color: "@data-table.count.color",
			fontWeight: "@font-weight.normal",
			fontVariantNumeric: "tabular-nums",
		});
		// The bar takes the title's place, so the title goes, and keeps its room.
		selector(
			'.data-table:has([data-slot="bulk"]:not([data-empty])) [data-slot="toolbar"] > [data-slot="title"]',
			{ visibility: "hidden" },
		);
		selector('.data-table [data-slot="toolbar"] > [data-slot="search"]', {
			flex: "0 1 @data-table.search.width",
			minWidth: "0",
			// Half the toolbar at most, which is the room the bar of bulk actions leaves it.
			maxWidth: "50%",
			[NARROW]: { flex: "none", maxWidth: "none" },
		});
		// The field fills its place.
		selector('.data-table [data-slot="search"] .input', {
			display: "flex",
			width: "100%",
		});
		selector('.data-table [data-slot="search"] [data-slot="glass"]', {
			display: "block",
			width: "1em",
			height: "1em",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.75",
			strokeLinecap: "round",
			[FORCED_COLORS]: { stroke: "CanvasText" },
		});

		// The bar of bulk actions, over the title. It's no wider than the room beside the search, and
		// scrolls sideways when its actions need more.
		selector('.data-table [data-slot="bulk"]', {
			gridRow: "1",
			gridColumn: "1",
			alignSelf: "start",
			justifySelf: "start",
			boxSizing: "border-box",
			// A column as wide as each part, and the count's takes what's left. A part keeps its width, so
			// the bar scrolls before an action's words are cut, on Angular too, where an action sits in
			// an element of its own.
			display: "grid",
			gridAutoFlow: "column",
			gridTemplateColumns: "minmax(max-content, 1fr)",
			gridAutoColumns: "max-content",
			alignItems: "center",
			gap: "0.5rem",
			maxWidth: "calc(100% - min(@data-table.search.width, 50%) - 3 * @data-table.padding)",
			minHeight: "@data-table.control.height",
			margin: "@data-table.padding",
			paddingInline: "@data-table.padding",
			// A border that only forced colors show, where the background goes.
			border: "1px solid transparent",
			borderRadius: "@data-table.border-radius",
			background: "@data-table.bulk.background",
			overflowX: "auto",
			whiteSpace: "nowrap",
			[NARROW]: {
				justifySelf: "stretch",
				maxWidth: "none",
			},
		});
		selector('.data-table [data-slot="bulk"][data-empty]', { display: "none" });
		selector('.data-table [data-slot="bulk"] > [data-slot="selected"]', {
			paddingInlineEnd: "0.5rem",
			fontWeight: "@font-weight.medium",
			fontVariantNumeric: "tabular-nums",
		});

		// The table, with its caption hidden from sight: the title shows the same words. The caption
		// keeps its place in the table, which it names, so only its text is clipped.
		selector(".data-table .table", {
			gridRow: "2",
			gridColumn: "1",
			position: "relative",
		});
		selector(`${TABLE} > [data-slot="caption"]`, { padding: "0" });
		selector(`${TABLE} > [data-slot="caption"] > span`, {
			position: "absolute",
			width: "1px",
			height: "1px",
			margin: "-1px",
			overflow: "hidden",
			clipPath: "inset(50%)",
			whiteSpace: "nowrap",
		});

		// A message, alone in the table: in the middle, with room around it and its action under it.
		selector(`${MESSAGE} > td`, {
			paddingBlock: "@data-table.message.padding-block",
			textAlign: "center",
		});
		selector(`${MESSAGE} > td > [data-slot="content"]`, {
			position: "static",
			display: "inline-flex",
			flexDirection: "column",
			alignItems: "center",
			gap: "0.75rem",
		});
		selector(`${MESSAGE} [data-slot="no-match"]`, {
			display: "flex",
			flexDirection: "column",
			alignItems: "center",
			gap: "0.75rem",
		});
		// The first rows are on their way: a ring that turns, above the words.
		selector(`${MESSAGE}[data-state="loading"] > td > [data-slot="content"]::before`, {
			content: '""',
			boxSizing: "border-box",
			width: "1.5rem",
			height: "1.5rem",
			border: "2px solid currentColor",
			borderBlockStartColor: "transparent",
			borderRadius: "@border-radius.full",
			animation: "data-table-spin 0.8s linear infinite",
			[REDUCED_MOTION]: { animation: "none" },
			[FORCED_COLORS]: { borderColor: "CanvasText", borderBlockStartColor: "transparent" },
		});
		// New rows are on their way, and the old ones stay: a line that runs along the table's top.
		selector('.data-table .table[data-loading]:has([data-slot="row"])::before', {
			content: '""',
			position: "absolute",
			insetBlockStart: "0",
			insetInlineStart: "0",
			zIndex: "4",
			width: "100%",
			height: "2px",
			backgroundImage: "linear-gradient(@data-table.progress.color, @data-table.progress.color)",
			backgroundSize: "40% 100%",
			backgroundRepeat: "no-repeat",
			animation: "data-table-progress 1.2s @easing.ease-in-out infinite",
			// Still, and all the way across.
			[REDUCED_MOTION]: { backgroundSize: "100% 100%", animation: "none" },
		});

		// The footer: the pages, at the end, and in the middle where the frame is narrow.
		selector('.data-table [data-slot="footer"]', {
			gridRow: "3",
			gridColumn: "1",
			boxSizing: "border-box",
			display: "flex",
			justifyContent: "flex-end",
			minWidth: "0",
			padding: "@data-table.padding",
			borderBlockStart: "1px solid @data-table.border-color",
			[NARROW]: { justifyContent: "center", paddingInline: "0.25rem" },
		});
		// Seven controls a finger can press fit a phone's width with no room between them.
		selector('.data-table [data-slot="footer"] .pagination', {
			[NARROW]: { justifyContent: "center", gap: "0" },
		});
		// Where the frame is narrow, Previous and Next keep their arrows and their names, and their
		// words go from sight, so the pages fit one line.
		selector(
			'.data-table [data-slot="footer"] :is([data-kind="previous"], [data-kind="next"]) [data-slot="label"] > span',
			{
				[NARROW]: {
					position: "absolute",
					width: "1px",
					height: "1px",
					margin: "-1px",
					overflow: "hidden",
					clipPath: "inset(50%)",
					whiteSpace: "nowrap",
				},
			},
		);
	},
)(s);
