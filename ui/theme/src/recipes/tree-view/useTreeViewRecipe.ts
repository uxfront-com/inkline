import { createUseRecipe } from "@styleframe/theme";

/** The three sizes, from the Open Components Tree View. */
const sizes = ["sm", "md", "lg"] as const;

/** Each size's least row height and font size. Every row is at least 24px tall (WCAG 2.5.8). */
const sizeTokens = {
	sm: { minHeight: "1.5rem", fontSize: "@font-size.xs" },
	md: { minHeight: "1.75rem", fontSize: "@font-size.sm" },
	lg: { minHeight: "2.25rem", fontSize: "@font-size.md" },
} satisfies Record<(typeof sizes)[number], { minHeight: string; fontSize: string }>;

/** The height a finger needs on a touch screen. */
const MIN_TOUCH_TARGET = "2.75rem";

/** A dark theme around the tree, as Styleframe's `dark` modifier reads it. */
const DARK = ':is(.dark-theme, [data-theme="dark"])';

/** `color` at that strength, over whatever the tree sits on. */
const tint = (color: string, percent: number) =>
	`color-mix(in srgb, ${color} ${percent}%, transparent)`;

/** The parts with those `data-slot`s. */
const slot = (...names: Array<string>) =>
	names.length === 1
		? `[data-slot="${names[0]}"]`
		: `:is(${names.map((name) => `[data-slot="${name}"]`).join(", ")})`;

/**
 * Tree View recipe: a tree of nested items that people browse and pick from. It has one axis,
 * `size`, which sets the text and the height of a row.
 *
 * It styles every part from the root, by the `data-slot` `ITreeView` renders: each `item` and
 * `status`, then the `guide`, `toggle`, `check`, `icon` and `label` inside. The chevron, the box, its
 * check and the selected mark are drawn with borders here, so their elements are empty and forced
 * colors keep them. Each state is read from the ARIA attribute screen readers report.
 *
 * The look goes through the standard's 16 `--tree-view--…` tokens. Each is set at zero specificity,
 * so a single class of yours that sets one wins.
 */
export const useTreeViewRecipe = createUseRecipe(
	"tree-view",
	{
		base: {},
		variants: {
			size: {
				sm: {},
				md: {},
				lg: {},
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

		// Projects that replace the default colors may not define `color.focus`, so the ring falls
		// back to the primary color it references.
		const focusColor = s.root.variables.some((v) => v.name === "color.focus")
			? "@color.focus"
			: "@color.primary";

		const defaults = {
			"item.min-height": sizeTokens.md.minHeight,
			"font-size": sizeTokens.md.fontSize,
			// How much further in each level starts. Small, so five levels fit a screen 320px wide.
			indent: "1rem",
			gap: "0.25rem",
			"item.radius": "@border-radius.md",
			"item.hover.background": tint("@color.text", 6),
			// Light enough for the mark and the ring to keep 3:1 on it in the dark theme too.
			"item.selected.background": tint("@color.primary", 10),
			"mark.color": "@color.primary",
			"mark.width": "0.1875rem",
			"toggle.size": "1.5rem",
			"guide.color": tint("@color.text", 20),
			"check.border-color": tint("@color.text", 60),
			"check.fill": "@color.primary",
			"check.color": "@color.white",
			"status.color": tint("@color.text", 80),
			duration: "150ms",
		};
		type Token = keyof typeof defaults;
		const entries = Object.entries(defaults) as Array<[Token, string]>;
		const tokens = Object.fromEntries(
			entries.map(([name, value]) => [
				name,
				variable(`tree-view.${name}`, value, { default: true }),
			]),
		) as Record<Token, ReturnType<typeof variable>>;
		/** Sets each token in `values` on `target`. */
		const set = (target: string, values: Partial<Record<Token, string>>) =>
			selector(target, ({ variable }) => {
				for (const [name, value] of Object.entries(values) as Array<[Token, string]>) {
					variable(tokens[name], value);
				}
			});

		set(":where(.tree-view)", defaults);
		// The primary color is close to a dark page's, so more than this takes the ring and a checked
		// box under 3:1.
		set(`:where(${DARK} .tree-view)`, { "item.hover.background": tint("@color.text", 3) });
		for (const size of sizes.filter((size) => size !== "md")) {
			set(`:where(.tree-view.-size-${size})`, {
				"item.min-height": sizeTokens[size].minHeight,
				"font-size": sizeTokens[size].fontSize,
			});
		}
		// After the sizes, since a finger needs the same room at each one.
		selector(":where(.tree-view)", {
			"@media (any-pointer: coarse)": {
				"--tree-view--item--min-height": MIN_TOUCH_TARGET,
			},
		});

		const row = '.tree-view [role="treeitem"]';
		const picked = '.tree-view :is([aria-selected="true"], [aria-current="page"])';
		const filled = `.tree-view :is([aria-checked="true"], [aria-checked="mixed"]) > ${slot("check")}`;
		const dimmed = `.tree-view [aria-disabled="true"] > :not(${slot("guide")}, ${slot("toggle")})`;

		selector(".tree-view", {
			color: "@color.text",
			lineHeight: "1.25",
			fontSize: "@tree-view.font-size",
		});
		selector(row, {
			position: "relative",
			display: "flex",
			alignItems: "flex-start",
			gap: "@tree-view.gap",
			boxSizing: "border-box",
			minHeight: "@tree-view.item.min-height",
			paddingInline: "@tree-view.gap",
			borderRadius: "@tree-view.item.radius",
			color: "inherit",
			textDecoration: "none",
			cursor: "pointer",
			// No delay or double-tap zoom on a tap.
			touchAction: "manipulation",
		});

		// Each part is as tall as a row of one line, so it stays beside the first line of a name that wraps.
		selector(`.tree-view ${slot("toggle", "spacer", "check", "icon")}`, {
			display: "inline-flex",
			flex: "none",
			alignItems: "center",
			justifyContent: "center",
			height: "@tree-view.item.min-height",
		});
		selector(`.tree-view ${slot("toggle", "spacer", "check")}`, {
			width: "@tree-view.toggle.size",
		});
		// A tree with no `icon` slot, or an icon for some items and not for others, leaves no gap.
		selector(`.tree-view ${slot("icon")}:empty`, {
			display: "none",
		});
		selector(`.tree-view ${slot("icon")} svg`, {
			width: "1.25em",
			height: "1.25em",
		});

		// One for each level above, which makes the indent and draws its line under the branch's chevron.
		selector(`.tree-view ${slot("guide")}`, {
			position: "relative",
			flex: "none",
			alignSelf: "stretch",
			width: "@tree-view.indent",
			marginInlineEnd: "calc(-1 * @tree-view.gap)",
		});
		selector(`.tree-view ${slot("guide")}::before`, {
			content: '""',
			position: "absolute",
			insetBlock: "0",
			insetInlineStart: "calc(@tree-view.toggle.size / 2)",
			borderInlineStart: "1px solid @tree-view.guide.color",
		});

		// A name wraps, and one with no spaces breaks anywhere, so it's never cut off.
		selector(`.tree-view ${slot("label")}`, {
			flex: "1",
			minWidth: "0",
			paddingBlock: "calc((@tree-view.item.min-height - 1.25em) / 2)",
			overflowWrap: "anywhere",
		});
		selector(`.tree-view ${slot("status")}`, {
			color: "@tree-view.status.color",
		});
		selector(`.tree-view [data-status="failed"] ${slot("label")}`, {
			textDecoration: "underline",
			textUnderlineOffset: "0.2em",
		});
		selector(`.tree-view ${slot("status")}:not([data-status="failed"])`, {
			cursor: "default",
		});
		// A disabled branch still opens.
		selector('.tree-view [aria-disabled="true"]:not([aria-expanded])', {
			cursor: "not-allowed",
		});

		// The chevron. It points to where the branch's items will start, and down once they're there.
		const chevron = `${slot("toggle")}::before`;
		selector(`.tree-view ${chevron}`, {
			content: '""',
			boxSizing: "border-box",
			width: "0.5em",
			height: "0.5em",
			borderStyle: "solid",
			borderColor: "currentColor",
			borderWidth: "0.125em 0.125em 0 0",
			rotate: "45deg",
			"@media (prefers-reduced-motion: no-preference)": {
				transition: "rotate @tree-view.duration",
			},
		});
		selector(`.tree-view:dir(rtl) ${chevron}`, {
			rotate: "225deg",
		});
		selector(`.tree-view [aria-expanded="true"] > ${chevron}`, {
			rotate: "135deg",
		});

		// The box, and the check or the dash in it.
		selector(`.tree-view ${slot("check")}`, {
			position: "relative",
		});
		selector(`.tree-view ${slot("check")}::before`, {
			content: '""',
			boxSizing: "border-box",
			width: "1rem",
			height: "1rem",
			border: "1px solid @tree-view.check.border-color",
			borderRadius: "@border-radius.sm",
		});
		selector(`${filled}::before`, {
			borderColor: "@tree-view.check.fill",
			background: "@tree-view.check.fill",
		});
		selector(`${filled}::after`, {
			content: '""',
			position: "absolute",
			boxSizing: "border-box",
			borderStyle: "solid",
			borderColor: "@tree-view.check.color",
		});
		selector(`.tree-view [aria-checked="true"] > ${slot("check")}::after`, {
			width: "0.625rem",
			height: "0.375rem",
			borderWidth: "0 0 2px 2px",
			translate: "0 -0.0625rem",
			rotate: "-45deg",
		});
		selector(`.tree-view [aria-checked="mixed"] > ${slot("check")}::after`, {
			width: "0.5rem",
			borderWidth: "2px 0 0",
		});

		selector(`${row}:hover`, {
			"@media (hover: hover)": {
				background: "@tree-view.item.hover.background",
			},
		});
		// A bar as well as a background, so what's picked doesn't rest on color alone.
		selector(`${picked}, ${picked}:hover`, {
			background: "@tree-view.item.selected.background",
		});
		selector(`${picked}::before`, {
			content: '""',
			position: "absolute",
			insetBlock: "0",
			insetInlineStart: "0",
			borderInlineStart: "@tree-view.mark.width solid @tree-view.mark.color",
		});
		// Inside the row, so a panel that scrolls can't cut it off.
		selector(`${row}:focus-visible`, {
			outline: `2px solid ${focusColor}`,
			outlineOffset: "-2px",
		});
		selector(dimmed, {
			opacity: "0.5",
		});

		// Forced colors keep borders and drop backgrounds, so each part takes a system color.
		selector(`${row}, .tree-view ${slot("status")}`, {
			"@media (forced-colors: active)": {
				color: "CanvasText",
			},
		});
		selector(`${picked}::before`, {
			"@media (forced-colors: active)": {
				borderColor: "Highlight",
			},
		});
		selector(`.tree-view ${slot("check")}::before`, {
			"@media (forced-colors: active)": {
				borderColor: "CanvasText",
			},
		});
		selector(`${filled}::before`, {
			"@media (forced-colors: active)": {
				forcedColorAdjust: "none",
				borderColor: "Highlight",
				background: "Highlight",
			},
		});
		selector(`${filled}::after`, {
			"@media (forced-colors: active)": {
				borderColor: "HighlightText",
			},
		});
		selector(`${row}:focus-visible`, {
			"@media (forced-colors: active)": {
				outlineColor: "Highlight",
			},
		});
		selector(dimmed, {
			"@media (forced-colors: active)": {
				color: "GrayText",
				opacity: "1",
			},
		});
	},
);
