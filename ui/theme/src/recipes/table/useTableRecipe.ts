import { createUseRecipe } from "@styleframe/theme";

const colors = ["light", "dark", "neutral"] as const;
const variants = ["line", "outline"] as const;
const sizes = ["sm", "md", "lg"] as const;

/** A dark theme around the table, as Styleframe's `dark` modifier reads it. */
const DARK = ':is(.dark-theme, [data-theme="dark"])';

/** The height a finger needs on a touch screen. */
const MIN_TOUCH_TARGET = "2.75rem";

/** How far a checkbox's hit area reaches past the box, toward the row's name. */
const CHECK_REACH = "0.25rem";

/** Under this much height, a header that sticks would leave room for a row or two. */
const SHORT_SCREEN = "@media (max-height: 30rem)";
const TOUCH = "@media (any-pointer: coarse)";
const FORCED_COLORS = "@media (forced-colors: active)";
const MORE_CONTRAST = "@media (prefers-contrast: more)";

/** The text color at `strength` percent, over whatever is behind it. */
const tint = (strength: number) => `color-mix(in srgb, currentColor ${strength}%, transparent)`;

/** `part` in a table whose root has `attribute`. */
const on = (attribute: string, part: string) =>
	part.replaceAll(".table >", `.table[${attribute}] >`);

/** What each size sets. The text is the Checkbox's at the same size, so a row's box sits on its first line. */
const sizeTokens = {
	sm: {
		"font-size": "@font-size.xs",
		"cell.padding-block": "0.25rem",
		"cell.padding-inline": "0.5rem",
	},
	md: {
		"font-size": "@font-size.sm",
		"cell.padding-block": "0.625rem",
		"cell.padding-inline": "0.75rem",
	},
	lg: {
		"font-size": "@font-size.md",
		"cell.padding-block": "0.875rem",
		"cell.padding-inline": "1rem",
	},
} satisfies Record<(typeof sizes)[number], Record<string, string>>;

const onLight = {
	background: "@color.white",
	color: "@color.gray-900",
	"border-color": "@color.gray-200",
	"error.color": "@color.error-600",
};
const onDark = {
	background: "@color.gray-900",
	color: "@color.gray-100",
	"border-color": "@color.gray-700",
	"error.color": "@color.error-300",
};
/** `neutral` is the page's own colors, so a sticky cell matches what's around the table. */
const page = { background: "@color.background", color: "@color.text" };

/**
 * Table recipe: the root around a table, which also styles every part inside it by the `data-slot`
 * `ITable` renders: the `scroll` region, the `table`, its `caption`, `head` and `body`, each
 * `column` with its `sort` button, `label` and `arrow`, then each `row` with its `check`, `name` and
 * `cell`, and the `message` with its `content`.
 *
 * - `line` has lines between the rows, and `outline` a border around the table too.
 * - `data-striped`, `data-sticky-header` and `data-sticky-column` on the root turn on the rest.
 *
 * The look goes through the Open Components Table's 14 `--table--…` tokens, and three more:
 * `--table--color`, `--table--error--color` and `--table--border-radius`. Each is set at zero
 * specificity, so one class of yours that sets one wins. Set `--table--background` to what's behind
 * the table, since sticky cells are painted with it.
 *
 * Each part is reached from its own table, never by its `data-slot` alone, since a Badge or a Button
 * in a cell has a `label` too. Nothing sets `display` on the table's own elements, which can cost
 * them their roles.
 */
export const useTableRecipe = createUseRecipe(
	"table",
	{
		base: {},
		variants: {
			color: { light: {}, dark: {}, neutral: {} },
			variant: { line: {}, outline: {} },
			size: { sm: {}, md: {}, lg: {} },
		},
		compoundVariants: [
			...colors.map((color) => ({ match: { color }, className: `-color-${color}` })),
			...variants.map((variant) => ({ match: { variant }, className: `-variant-${variant}` })),
			...sizes.map((size) => ({ match: { size }, className: `-size-${size}` })),
		],
		defaultVariants: {
			color: "neutral",
			variant: "line",
			size: "md",
		},
	},
	(s) => {
		const { selector, variable } = s;

		// Projects that replace the default colors may not define `color.focus`, so the ring falls
		// back to the primary color it references.
		const focusColor = s.root.variables.some((v) => v.name === "color.focus")
			? "@color.focus"
			: "@color.primary";
		const ring = `2px solid ${focusColor}`;

		const defaults: Record<string, string> = {
			...onLight,
			...page,
			...sizeTokens.md,
			"border-radius": "0rem",
			// Text wraps at this width, and no cell is wider than a phone's screen (WCAG 1.4.10).
			"cell.max-width": "min(20rem, 75vw)",
			"row.stripe.background": tint(4),
			"row.hover.background": tint(7),
			"row.selected.background": "color-mix(in srgb, @color.primary 12%, transparent)",
			"message.color": tint(75),
			// The shortest a sort button gets, whatever the size (WCAG 2.5.8).
			"sort.min-height": "1.5rem",
			"arrow.size": "1rem",
			"shadow.color": tint(28),
			// The region's height, which a sticky header needs, since it sticks inside the region.
			"max-height": "none",
		};
		const tokens = Object.fromEntries(
			Object.entries(defaults).map(([name, value]) => [
				name,
				variable(`table.${name}`, value, { default: true }),
			]),
		);
		/** Sets each token in `values` on `target`, by its name without `table.`. */
		const set = (target: string, values: Record<string, string>) =>
			selector(`:where(${target})`, ({ variable }) => {
				for (const [name, value] of Object.entries(values)) {
					const token = tokens[name];
					if (!token) {
						throw new Error(`The Table has no ${name} token`);
					}
					variable(token, value);
				}
			});

		set(".table", defaults);
		set(`${DARK} .table`, { ...onDark, ...page });
		set(".table.-color-light", onLight);
		set(".table.-color-dark", onDark);
		set(".table.-size-sm", sizeTokens.sm);
		set(".table.-size-lg", sizeTokens.lg);
		set(".table.-variant-outline", { "border-radius": "@border-radius.md" });
		set(".table[data-sticky-header]", { "max-height": "80vh" });
		selector(":where(.table)", {
			[TOUCH]: { "--table--sort--min-height": MIN_TOUCH_TARGET },
			[MORE_CONTRAST]: {
				"--table--border-color": "currentColor",
				"--table--message--color": "currentColor",
			},
			[FORCED_COLORS]: {
				"--table--border-color": "CanvasText",
				"--table--message--color": "CanvasText",
				"--table--error--color": "CanvasText",
			},
		});

		const region = '.table > [data-slot="scroll"]';
		const table = `${region} > [data-slot="table"]`;
		const caption = `${table} > [data-slot="caption"]`;
		const headCell = `${table} > [data-slot="head"] > tr > *`;
		const bodyCell = `${table} > [data-slot="body"] > tr > *`;
		const column = `${table} > [data-slot="head"] > tr > [data-slot="column"]`;
		const row = `${table} > [data-slot="body"] > [data-slot="row"]`;
		const message = `${table} > [data-slot="body"] > [data-slot="message"]`;
		const sort = `${column} > [data-slot="sort"]`;
		const label = `:is(${column}, ${sort}) > [data-slot="label"]`;
		const arrow = `:is(${column}, ${sort}) > [data-slot="arrow"]`;
		const check = `${table} > * > tr > [data-slot="check"]`;

		// One column that can be narrower than the table in it. In a flex or grid parent, the table's
		// full width would otherwise make the page scroll sideways.
		selector(".table", {
			display: "grid",
			gridTemplateColumns: "minmax(0, 1fr)",
			// Tailwind CSS has a `table` utility, which turns this root into a table box. These two keep
			// it as narrow as its parent then too.
			width: "100%",
			tableLayout: "fixed",
			color: "@table.color",
			fontSize: "@table.font-size",
			lineHeight: "@line-height.normal",
		});

		// The region. A shadow shows on the side there's more to see: two shadows stay at its edges,
		// and two covers move with the table, over each shadow once people reach that end. The shadows
		// start 1px inside every edge, so none shows past its cover at a size with a fraction. They're
		// the same on both sides, so they need no mirroring.
		selector(region, {
			position: "relative",
			boxSizing: "border-box",
			overflow: "auto",
			maxHeight: "@table.max-height",
			borderRadius: "@table.border-radius",
			background: [
				"linear-gradient(to right, @table.background 40%, transparent) left / 2rem 100% no-repeat local",
				"linear-gradient(to left, @table.background 40%, transparent) right / 2rem 100% no-repeat local",
				"linear-gradient(to right, @table.shadow.color, transparent) left 1px center / 0.75rem calc(100% - 2px) no-repeat scroll",
				"linear-gradient(to left, @table.shadow.color, transparent) right 1px center / 0.75rem calc(100% - 2px) no-repeat scroll",
				"@table.background",
			].join(", "),
		});
		selector('.table.-variant-outline > [data-slot="scroll"]', {
			border: "1px solid @table.border-color",
		});
		// What the header and the names cover, so the browser scrolls a focused control clear of them.
		// It's the size of a one-line header and the widest name, until the script measures them.
		selector(on("data-sticky-header", region), {
			scrollPaddingBlockStart: `calc(@table.font-size * @line-height.normal + 2 * @table.cell.padding-block + 1px)`,
		});
		selector(on("data-sticky-column", region), {
			scrollPaddingInlineStart: "@table.cell.max-width",
		});
		// The table takes focus when the control people were on has gone. The region would cut off a
		// ring around it, so the region draws that one too.
		selector(`${region}:focus-visible, ${region}:has(> [data-slot="table"]:focus-visible)`, {
			outline: ring,
			outlineOffset: "2px",
			[FORCED_COLORS]: { outlineColor: "Highlight" },
		});

		selector(table, {
			width: "100%",
			margin: "0",
			border: "0",
			// Collapsed borders don't move with a sticky cell.
			borderCollapse: "separate",
			borderSpacing: "0",
			fontSize: "inherit",
			outline: "none",
		});
		selector(caption, {
			paddingBlock: "0 @table.cell.padding-block",
			paddingInline: "@table.cell.padding-inline",
			color: "inherit",
			fontWeight: "@font-weight.semibold",
			textAlign: "start",
		});
		// Room above it where the table's own color or border shows its edge.
		selector(
			caption.replace(
				".table >",
				":is(.table.-variant-outline, .table.-color-light, .table.-color-dark) >",
			),
			{
				paddingBlock: "@table.cell.padding-block",
			},
		);
		// The caption and a message stay in view as a wide table scrolls, and wrap on a narrow screen.
		selector(`${caption} > span, ${message} > td > [data-slot="content"]`, {
			position: "sticky",
			insetInlineStart: "@table.cell.padding-inline",
			display: "inline-block",
			maxWidth: "min(40rem, 75vw)",
		});

		selector(`${headCell}, ${bodyCell}`, {
			boxSizing: "border-box",
			paddingBlock: "@table.cell.padding-block",
			paddingInline: "@table.cell.padding-inline",
			border: "0",
			borderBlockEnd: "1px solid @table.border-color",
			fontWeight: "inherit",
			textAlign: "start",
			verticalAlign: "top",
		});
		selector(`${table} > [data-slot="body"] > tr:last-child > *`, {
			borderBlockEnd: "0",
		});
		const texts = ':is([data-slot="column"], [data-slot="name"], [data-slot="cell"])';
		selector(`${table} > * > tr > ${texts}`, {
			maxWidth: "@table.cell.max-width",
			// A word that's too long breaks, and only then.
			overflowWrap: "break-word",
		});
		selector(`${table} > * > tr > ${texts}[data-align="end"]`, {
			fontVariantNumeric: "tabular-nums",
			textAlign: "end",
		});
		selector(`${row} > [data-slot="name"]`, {
			fontWeight: "@font-weight.medium",
		});

		// Headers. The button fills its cell, so all of it can be pressed.
		selector(column, {
			// A label that's hidden from sight stays in its header.
			position: "relative",
			fontWeight: "@font-weight.semibold",
			verticalAlign: "bottom",
		});
		selector(`${column}:has(> [data-slot="sort"])`, {
			padding: "0",
		});
		selector(sort, {
			boxSizing: "border-box",
			display: "flex",
			alignItems: "center",
			gap: "0.25rem",
			width: "100%",
			minHeight: "@table.sort.min-height",
			margin: "0",
			paddingBlock: "@table.cell.padding-block",
			paddingInline: "@table.cell.padding-inline",
			border: "0",
			background: "none",
			color: "inherit",
			font: "inherit",
			textAlign: "inherit",
			cursor: "pointer",
			"@media (hover: hover)": {
				"&:hover": { background: "@table.row.hover.background" },
			},
			// Inside its edge, since the region would cut off a ring outside it.
			"&:focus-visible": {
				outline: ring,
				outlineOffset: "-2px",
				[FORCED_COLORS]: { outlineColor: "Highlight" },
			},
		});
		selector(label, {
			minWidth: "0",
		});
		// Hidden from sight, but not with `display: none`, which would take it from screen readers too.
		selector(`${label}[data-hidden]`, {
			position: "absolute",
			width: "1px",
			height: "1px",
			margin: "-1px",
			overflow: "hidden",
			clipPath: "inset(50%)",
			whiteSpace: "nowrap",
		});
		// The arrow goes before a label that's aligned to the end, so the label lines up with the numbers.
		selector(`${column}[data-align="end"] > [data-slot="sort"]`, {
			flexDirection: "row-reverse",
		});
		selector(arrow, {
			flexShrink: "0",
			width: "@table.arrow.size",
			height: "@table.arrow.size",
			verticalAlign: "middle",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.75",
			strokeLinecap: "round",
			strokeLinejoin: "round",
			[FORCED_COLORS]: { stroke: "ButtonText" },
		});
		// Both ways, quieter, on a column that isn't sorted. One way, at full strength, on the one that is.
		selector(`${column}:not([aria-sort]) [data-mark]`, {
			strokeOpacity: "0.6",
			[MORE_CONTRAST]: { strokeOpacity: "1" },
			[FORCED_COLORS]: { strokeOpacity: "1" },
		});
		selector(
			`${column}[aria-sort="ascending"] [data-mark="down"], ${column}[aria-sort="descending"] [data-mark="up"]`,
			{ display: "none" },
		);

		// Rows. The tints are see-through, so the shadow at the region's edge still shows. The stripe is
		// as specific as a plain row, so the hovered and the selected tints win over it.
		selector(row, {
			// A link in the cell that names the row can stretch over all of it.
			position: "relative",
			backgroundColor: "var(--table--row--background, transparent)",
		});
		selector(
			`:where(.table[data-striped]) ${row.replace(".table > ", "> ")}:where(:nth-child(even))`,
			{
				"--table--row--background": "@table.row.stripe.background",
			},
		);
		selector(`${row}:hover`, {
			"@media (hover: hover)": {
				"--table--row--background": "@table.row.hover.background",
			},
		});
		selector(`${row}[data-selected]`, {
			"--table--row--background": "@table.row.selected.background",
		});
		selector(message, { color: "@table.message.color" });
		selector(`${message}[data-state="error"]`, { color: "@table.error.color" });

		// The checkbox's own box, with no room for the text it doesn't have. The Checkbox pads its
		// label to 24px, and the margin takes that back, so its box sits on the row's first line.
		selector(check, {
			width: "1px",
			paddingInlineEnd: CHECK_REACH,
			lineHeight: "0",
			verticalAlign: "bottom",
		});
		selector(`${row} > [data-slot="check"]`, { verticalAlign: "top" });
		selector(`${check} .checkbox`, {
			marginBlock: "min(0px, calc((@table.font-size * @line-height.normal - 1.5rem) / 2))",
			verticalAlign: "top",
		});
		// On a touch screen, a row with a box is at least 44px tall, with its text in the middle, and so
		// is the box's hit area. It goes from the start of its cell to the end, so two never overlap.
		const lineOfText = "@table.font-size * @line-height.normal";
		selector(`${row}:has(> [data-slot="check"]) > *, ${check}`, {
			[TOUCH]: {
				paddingBlock: `max(@table.cell.padding-block, calc((${MIN_TOUCH_TARGET} - ${lineOfText}) / 2))`,
			},
		});
		// The rest of its 24px hit area is on the start side, since the next cell covers what leaves this one.
		selector(`${check} .checkbox::before`, {
			insetInline: `auto -${CHECK_REACH}`,
			[TOUCH]: {
				top: `calc(50% - ${MIN_TOUCH_TARGET} / 2)`,
				insetInline: `calc(-1 * @table.cell.padding-inline) -${CHECK_REACH}`,
				width: "auto",
				height: MIN_TOUCH_TARGET,
			},
		});

		// Sticky cells. The row's tint is drawn again, over the background that hides what's under them.
		selector(on("data-sticky-header", headCell), {
			position: "sticky",
			insetBlockStart: "0",
			zIndex: "2",
			backgroundColor: "@table.background",
		});
		const firstColumn = `${column}:nth-child(1 of [data-slot="column"])`;
		selector(
			`${on("data-sticky-column", firstColumn)}, ${on("data-sticky-column", row)} > [data-slot="name"]`,
			{
				position: "sticky",
				insetInlineStart: "0",
				zIndex: "1",
				borderInlineEnd: "1px solid @table.border-color",
				backgroundColor: "@table.background",
				backgroundImage:
					"linear-gradient(var(--table--row--background, transparent), var(--table--row--background, transparent))",
			},
		);
		selector(on("data-sticky-column][data-sticky-header", firstColumn), {
			zIndex: "3",
		});
		// On a short screen, or at a high zoom, the header lets go. The region drops its limit here, and
		// not through the token, since a class of yours that sets the token would win, and leave the
		// rows in a box with no headers.
		selector(on("data-sticky-header", region), {
			[SHORT_SCREEN]: { maxHeight: "none" },
		});
		selector(on("data-sticky-header", headCell), {
			[SHORT_SCREEN]: { insetBlockStart: "auto" },
		});
	},
);
