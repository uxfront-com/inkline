import { createUseRecipe } from "@styleframe/theme";

const sizes = ["sm", "md", "lg"] as const;

/** Each size's space, text and icon: `sm` for a Card or a Table, `md` for a panel and `lg` for a page. */
const sizeTokens = {
	sm: {
		padding: "1rem",
		gap: "0.75rem",
		maxWidth: "20rem",
		fontSize: "@font-size.sm",
		headingFontSize: "@font-size.sm",
		mediaSize: "2rem",
	},
	md: {
		padding: "2rem",
		gap: "1rem",
		maxWidth: "28rem",
		fontSize: "@font-size.sm",
		headingFontSize: "@font-size.md",
		mediaSize: "3rem",
	},
	lg: {
		padding: "4rem 1.5rem",
		gap: "1.5rem",
		maxWidth: "36rem",
		fontSize: "@font-size.md",
		headingFontSize: "@font-size.lg",
		mediaSize: "4.5rem",
	},
};

const FORCED_COLORS = "@media (forced-colors: active)";

/** What holds the Table's message, in the row it shows with nothing else in it. */
const TABLE_MESSAGE =
	'.table > [data-slot="scroll"] > [data-slot="table"] > [data-slot="body"] > [data-slot="message"] > td > [data-slot="content"]';
/** How wide an empty state gets in a Table: never wider than a phone's screen. */
const TABLE_MESSAGE_WIDTH = "min(20rem, 75vw)";

/**
 * Empty State recipe: what stands where content would be, and says why there's none. Its one axis is
 * `size` (`sm`, `md`, `lg`). It has no color, border or background: it takes the text color of the
 * page, the Card or the Table it's in, so it's as easy to read there as everything else.
 *
 * The look comes from the standard's six `--empty-state--…` tokens, and a font size. Each is set on
 * `:where(.empty-state)`, and each size's on a `:where()` of its own, at zero specificity, so a single
 * class of yours that sets one wins. The parts are styled by the `data-slot` `IEmptyState` renders:
 * `media`, `content`, with its `heading` and `body`, then `actions`.
 *
 * In a Table's `empty` slot, it's centered in the part of the table people see, however wide the table
 * is.
 */
export const useEmptyStateRecipe = createUseRecipe(
	"empty-state",
	{
		base: {},
		variants: {
			size: {
				sm: {},
				md: {},
				lg: {},
			},
		},
		compoundVariants: sizes.map((size) => ({ match: { size }, className: `-size-${size}` })),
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
			...sizeTokens.md,
			// Softer than the text, and still at least 3:1 against what's behind it.
			mediaColor: "color-mix(in srgb, currentColor 70%, transparent)",
		};
		const tokens = {
			padding: variable("empty-state.padding", defaults.padding, { default: true }),
			gap: variable("empty-state.gap", defaults.gap, { default: true }),
			maxWidth: variable("empty-state.max-width", defaults.maxWidth, { default: true }),
			fontSize: variable("empty-state.font-size", defaults.fontSize, { default: true }),
			headingFontSize: variable("empty-state.heading.font-size", defaults.headingFontSize, {
				default: true,
			}),
			mediaSize: variable("empty-state.media.size", defaults.mediaSize, { default: true }),
			mediaColor: variable("empty-state.media.color", defaults.mediaColor, { default: true }),
		};
		/** Sets tokens on every element `target` matches, at zero specificity. */
		const set = (target: string, values: Partial<Record<keyof typeof tokens, string>>) =>
			selector(`:where(${target})`, ({ variable }) => {
				for (const [name, value] of Object.entries(values)) {
					variable(tokens[name as keyof typeof tokens], value);
				}
			});

		set(".empty-state", defaults);
		// `md` is the default.
		set(".empty-state.-size-sm", sizeTokens.sm);
		set(".empty-state.-size-lg", sizeTokens.lg);

		selector(".empty-state", {
			display: "flex",
			flexDirection: "column",
			alignItems: "center",
			// Only between parts, so one that's left out leaves no gap.
			gap: "@empty-state.gap",
			boxSizing: "border-box",
			// In a grid or a flex row, it gets narrower rather than overflow.
			minWidth: "0",
			margin: "0",
			padding: "@empty-state.padding",
			color: "inherit",
			fontSize: "@empty-state.font-size",
			lineHeight: "@line-height.normal",
			textAlign: "center",
			// Long words, like what people searched for, wrap rather than overflow.
			overflowWrap: "anywhere",
		});
		selector(".empty-state > *", {
			boxSizing: "border-box",
			maxWidth: "min(100%, @empty-state.max-width)",
		});

		selector('.empty-state > [data-slot="media"]', {
			color: "@empty-state.media.color",
			[FORCED_COLORS]: {
				color: "CanvasText",
			},
		});
		// An icon has no size of its own. An image keeps its own, and shrinks to fit. A descendant, since
		// Angular puts a host element around an icon that's a component.
		selector(':where(.empty-state > [data-slot="media"]) svg', {
			display: "block",
			width: "@empty-state.media.size",
			height: "@empty-state.media.size",
		});
		selector(':where(.empty-state > [data-slot="media"]) img', {
			display: "block",
			maxWidth: "100%",
			height: "auto",
		});

		selector('.empty-state > [data-slot="content"] > [data-slot="heading"]', {
			margin: "0",
			color: "inherit",
			fontSize: "@empty-state.heading.font-size",
			fontWeight: "@font-weight.semibold",
			lineHeight: "@line-height.snug",
			// The page moves focus here once the last item goes.
			"&:focus-visible": {
				outline: `2px solid ${focusColor}`,
				outlineOffset: "2px",
			},
			[FORCED_COLORS]: {
				"&:focus-visible": {
					outlineColor: "Highlight",
				},
			},
		});
		selector('.empty-state > [data-slot="content"] > [data-slot="body"]', {
			marginBlockStart: "0.25rem",
		});
		selector('.empty-state > [data-slot="content"] > [data-slot="body"] > :is(p, ul, ol)', {
			marginBlock: "0",
		});
		selector('.empty-state > [data-slot="actions"]', {
			display: "flex",
			flexWrap: "wrap",
			alignItems: "center",
			justifyContent: "center",
			gap: "0.5rem",
		});

		// The Table's message sticks to what people see of the table as it scrolls. Around an empty
		// state, it sticks in the middle: half of what they see, less half of its own width. In a
		// region narrower than that, it stays at the start of its cell. The region isn't a size
		// container, since a parent as wide as what's in it would then shrink the table to nothing.
		selector(`${TABLE_MESSAGE}:has(.empty-state)`, {
			display: "block",
			width: "100%",
			maxWidth: TABLE_MESSAGE_WIDTH,
			insetInlineStart: `calc(50% - ${TABLE_MESSAGE_WIDTH} / 2)`,
		});
	},
);
