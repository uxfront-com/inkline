import { createUseRecipe } from "@styleframe/theme";

const sizes = ["sm", "md", "lg"] as const;

/** Each size's space, text and icon: `sm` for a Sidebar or a Popover, `lg` when the list is the page. */
const sizeTokens = {
	sm: { padding: "0.5rem", gap: "0.5rem", fontSize: "@font-size.xs", mediaSize: "1.75rem" },
	md: { padding: "0.75rem", gap: "0.75rem", fontSize: "@font-size.sm", mediaSize: "2.5rem" },
	lg: { padding: "1rem", gap: "1rem", fontSize: "@font-size.md", mediaSize: "3rem" },
};

/** The text's color at some strength, so a list is as easy to read in a Card as on the page. */
const textAt = (strength: number) => `color-mix(in srgb, currentColor ${strength}%, transparent)`;
/**
 * A color with some of the text's in it. The primary color alone is under 3:1 on a hovered or pressed
 * row in the dark theme and on a dark Card. With the text's, it gets lighter there, and darker on light.
 */
const towardsText = (color: string) => `color-mix(in srgb, ${color} 80%, currentColor)`;

const HOVER = "@media (hover: hover)";
const MORE_CONTRAST = "@media (prefers-contrast: more)";
const FORCED_COLORS = "@media (forced-colors: active)";

const ROW = '.list > [data-slot="item"]';
const CONTENT = `${ROW} > [data-slot="content"]`;
const LABEL = `${CONTENT} > [data-slot="label"]`;
/** The label's link or button, the List's own or one in `labelContent`. Angular wraps one that's a component. */
const PRESS = `${LABEL} :is(a[href], button)`;
/** A row whose link or button is in this state. */
const rowWith = (state: string) =>
	`${ROW}:has(> [data-slot="content"] > [data-slot="label"] :is(a[href], button:enabled)${state})`;
/** Everything else people can press. */
const CONTROL = ":is(a[href], button, input, select, textarea, summary, label, [tabindex])";

/**
 * List recipe: rows of things of one kind, like members or messages. Its axes are `size` (`sm`, `md`,
 * `lg`) and `divided`, which draws a line between rows. It has no color, border or background, and takes
 * the text color of the page or the Card it's in.
 *
 * The look comes from the standard's `--list--…` tokens. Each is set on `:where(.list)`, and each
 * size's on a `:where()` of its own, at zero specificity, so a single class of yours that sets one wins.
 * The parts are styled by the `data-slot` `IList` renders: `item`, with its `media`, its `content`, which
 * holds the `label` and the `description`, then its `meta` and its `actions`. The row with
 * `data-current` has the bar.
 *
 * A link or a button in the label stretches over its row, so only a row with one has hover, pressed and
 * focus styles. Any other control in the row sits above it.
 */
export const useListRecipe = createUseRecipe(
	"list",
	{
		base: {},
		variants: {
			size: {
				sm: {},
				md: {},
				lg: {},
			},
			divided: {
				true: {},
				false: {},
			},
		},
		compoundVariants: [
			...sizes.map((size) => ({ match: { size }, className: `-size-${size}` })),
			{ match: { divided: "true" as const }, className: "-divided" },
		],
		defaultVariants: {
			size: "md",
			divided: "false",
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
			...sizeTokens.md,
			radius: "@border-radius.md",
			mutedColor: textAt(85),
			// Decoration, since the space already tells the rows apart, so it doesn't need 3:1.
			dividerColor: textAt(15),
			currentColor: towardsText("@color.primary"),
		};
		const tokens = {
			padding: variable("list.padding", defaults.padding, { default: true }),
			gap: variable("list.gap", defaults.gap, { default: true }),
			fontSize: variable("list.font-size", defaults.fontSize, { default: true }),
			radius: variable("list.radius", defaults.radius, { default: true }),
			mediaSize: variable("list.media.size", defaults.mediaSize, { default: true }),
			mutedColor: variable("list.muted-color", defaults.mutedColor, { default: true }),
			dividerColor: variable("list.divider.color", defaults.dividerColor, { default: true }),
			currentColor: variable("list.current.color", defaults.currentColor, { default: true }),
		};
		/** Sets tokens on every element `target` matches, at zero specificity. */
		const set = (target: string, values: Partial<Record<keyof typeof tokens, string>>) =>
			selector(`:where(${target})`, ({ variable }) => {
				for (const [name, value] of Object.entries(values)) {
					variable(tokens[name as keyof typeof tokens], value);
				}
			});

		set(".list", defaults);
		// `md` is the default.
		set(".list.-size-sm", sizeTokens.sm);
		set(".list.-size-lg", sizeTokens.lg);
		// A tint with round corners would leave a gap at each end of a line.
		set(".list.-divided", { radius: "0" });
		// With more contrast, the quieter text and the lines are drawn at full strength.
		selector(":where(.list)", {
			[MORE_CONTRAST]: {
				"--list--muted-color": "currentColor",
				"--list--divider--color": "currentColor",
			},
		});

		selector(".list", {
			// Keeps the actions' `z-index` in the list, so they can't cover a sticky header.
			isolation: "isolate",
			boxSizing: "border-box",
			// In a grid or a flex row, it gets narrower rather than overflow.
			minWidth: "0",
			margin: "0",
			padding: "0",
			color: "inherit",
			fontSize: "@list.font-size",
			lineHeight: "@line-height.normal",
			listStyle: "none",
		});

		selector(ROW, {
			// The containing block of the stretched link.
			position: "relative",
			display: "flex",
			alignItems: "center",
			// Only between parts, so one that's left out leaves no gap.
			gap: "@list.gap",
			margin: "0",
			padding: "@list.padding",
			borderRadius: "@list.radius",
		});
		// A border of the row, so nothing extra lands in the list.
		selector('.list.-divided > [data-slot="item"] + [data-slot="item"]', {
			borderBlockStart: "1px solid @list.divider.color",
		});

		// The text gets the space the others leave, and wraps in it, however long a word is.
		selector(CONTENT, {
			flex: "1 1 0",
			minWidth: "0",
			overflowWrap: "anywhere",
		});
		selector(LABEL, {
			fontWeight: "@font-weight.medium",
		});
		selector(`${CONTENT} > [data-slot="description"]`, {
			color: "@list.muted-color",
		});
		selector(`${ROW} > [data-slot="media"]`, {
			flex: "none",
		});
		// An Avatar has sizes of its own. An icon or an image of the page's has the list's.
		selector(`${ROW} > [data-slot="media"] > :is(svg, img)`, {
			display: "block",
			width: "@list.media.size",
			height: "@list.media.size",
			objectFit: "cover",
		});
		// As wide as its words, up to a share of the row, so a long one wraps and leaves the label space.
		selector(`${ROW} > [data-slot="meta"]`, {
			flex: "none",
			maxWidth: "40%",
			color: "@list.muted-color",
			fontSize: "0.875em",
			overflowWrap: "anywhere",
		});
		selector(`${ROW} > [data-slot="actions"]`, {
			display: "flex",
			flex: "none",
			gap: "0.25rem",
		});

		// The label's link or button stretches over the row with a pseudo-element, so pressing anywhere
		// on the row presses it, while its name stays the label.
		selector(PRESS, {
			padding: "0",
			border: "0",
			background: "none",
			color: "inherit",
			font: "inherit",
			textAlign: "start",
			textDecoration: "none",
			outline: "none",
			"&::after": {
				content: '""',
				position: "absolute",
				inset: "0",
				borderRadius: "@list.radius",
			},
			// Around the row and inside its edge, so the next row can't cover it.
			"&:focus-visible::after": {
				outline: `2px solid ${towardsText(focusColor)}`,
				outlineOffset: "-2px",
			},
			[FORCED_COLORS]: {
				"&:focus-visible::after": {
					outlineColor: "Highlight",
				},
				// Forced colors drop the tint.
				"&:hover": {
					textDecoration: "underline",
				},
			},
		});
		selector(`${LABEL} button:enabled`, {
			cursor: "pointer",
		});

		// Everything else people can press sits above the stretched link, so it does only its own job.
		// `:where()` keeps this at zero specificity, so a control's own recipe still positions it.
		selector(
			`:where(${ROW} > [data-slot="actions"], ${ROW} > :is([data-slot="media"], [data-slot="meta"]) ${CONTROL}, ${CONTENT} > [data-slot="description"] ${CONTROL})`,
			{
				position: "relative",
				zIndex: "1",
			},
		);

		// The states read the label's link or button, so the pointer over an action leaves the row as it is.
		selector(rowWith(":hover"), {
			[HOVER]: {
				background: textAt(5),
			},
		});
		selector(rowWith(":active"), {
			background: textAt(10),
		});

		// A border, on the current row alone. With forced colors, a transparent one on the other rows
		// would show too, and a background would be gone.
		selector(`${ROW}[data-current]::before`, {
			content: '""',
			position: "absolute",
			insetBlock: "0",
			insetInlineStart: "0",
			borderInlineStart: "3px solid @list.current.color",
			[FORCED_COLORS]: {
				borderInlineStartColor: "Highlight",
			},
		});
	},
);
