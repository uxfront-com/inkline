import { createUseRecipe } from "@styleframe/theme";

const variants = ["outline", "soft", "subtle"] as const;

/** Each size's text, the space inside it, the gap between its parts and its icon's size. */
const sizeTokens = {
	sm: { fontSize: "@font-size.xs", padding: "0.5rem", gap: "0.5rem", iconSize: "1rem" },
	md: { fontSize: "@font-size.sm", padding: "0.75rem", gap: "0.5rem", iconSize: "1.25rem" },
	lg: { fontSize: "@font-size.md", padding: "1rem", gap: "0.75rem", iconSize: "1.5rem" },
};
const sizes = ["sm", "md", "lg"] as const;

/** The Toast's four types. `info` is the look of an alert with no `data-type`. */
const types = ["info", "success", "warning", "error"] as const;

/**
 * A type's tint, border and icon, in the light theme and the dark one. The text keeps the page's own
 * color, so it's as easy to read in every type. `alertContrast.test.ts` checks each on each variant.
 */
const typeColors = (type: (typeof types)[number]) => ({
	light: {
		background: `@color.${type}-100`,
		borderColor: `@color.${type}-550`,
		iconColor: `@color.${type}-700`,
	},
	dark: {
		background: `@color.${type}-800`,
		borderColor: `@color.${type}-400`,
		iconColor: `@color.${type}-300`,
	},
});

/** A dark theme around the alert, as Styleframe's `dark` modifier reads it. */
const DARK = ':is(.dark-theme, [data-theme="dark"])';
const FORCED_COLORS = "@media (forced-colors: active)";

/** The height of the first line of text, which the icon and the close button are centered on. */
const FIRST_LINE = "@alert.font-size * @line-height.normal";

/**
 * The alert's own close button, and not that of a Dialog or a Popover inside it, which is in the
 * `content` or the `actions`. Angular puts host elements around the button, the only children of the
 * alert with no `data-slot`.
 */
const CLOSE_BUTTON = '.alert > [data-slot="close"], .alert > :not([data-slot]) [data-slot="close"]';

/**
 * Alert recipe: something people need to know or fix, right on the page. Its axes are `variant`
 * (`outline`, `soft`, `subtle`) and `size` (`sm`, `md`, `lg`). It has no color axis: the color comes
 * from the type, which `IAlert` puts on the root as `data-type`, so the two never disagree.
 *
 * The look comes from the standard's `--alert--…` tokens, and a font size. Each is set on
 * `:where(.alert)`, and each type's, variant's and size's on a `:where()` of its own, at zero
 * specificity, so a single class of yours that sets one wins. The parts are styled by the `data-slot`
 * `IAlert` renders: `icon`, `content`, with its `type`, `heading` and `body`, then `actions` and
 * `close`.
 *
 * With more contrast, the border is drawn in the text color, and in forced colors mode the border and
 * the icon take the system's text color, for `soft` too, whose border doesn't show otherwise.
 */
export const useAlertRecipe = createUseRecipe(
	"alert",
	{
		base: {},
		variants: {
			variant: {
				outline: {},
				soft: {},
				subtle: {},
			},
			size: {
				sm: {},
				md: {},
				lg: {},
			},
		},
		compoundVariants: [
			...variants.map((variant) => ({ match: { variant }, className: `-variant-${variant}` })),
			...sizes.map((size) => ({ match: { size }, className: `-size-${size}` })),
		],
		defaultVariants: {
			variant: "subtle",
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

		const defaults = { ...sizeTokens.md, ...typeColors("info").light, radius: "@border-radius.md" };
		const tokens = {
			fontSize: variable("alert.font-size", defaults.fontSize, { default: true }),
			padding: variable("alert.padding", defaults.padding, { default: true }),
			gap: variable("alert.gap", defaults.gap, { default: true }),
			radius: variable("alert.radius", defaults.radius, { default: true }),
			iconSize: variable("alert.icon.size", defaults.iconSize, { default: true }),
			iconColor: variable("alert.icon.color", defaults.iconColor, { default: true }),
			background: variable("alert.background", defaults.background, { default: true }),
			borderColor: variable("alert.border-color", defaults.borderColor, { default: true }),
		};
		/** Sets tokens on every element `target` matches, at zero specificity. */
		const set = (target: string, values: Partial<Record<keyof typeof tokens, string>>) =>
			selector(`:where(${target})`, ({ variable }) => {
				for (const [name, value] of Object.entries(values)) {
					variable(tokens[name as keyof typeof tokens], value);
				}
			});

		// None of these is more specific than another, so the order decides: the types, then what a
		// variant changes of them.
		set(".alert", defaults);
		set(`${DARK} .alert`, typeColors("info").dark);
		for (const type of types) {
			set(`.alert[data-type="${type}"]`, typeColors(type).light);
			set(`${DARK} .alert[data-type="${type}"]`, typeColors(type).dark);
		}
		set(".alert.-variant-outline", { background: "@color.white" });
		set(`${DARK} .alert.-variant-outline`, { background: "@color.gray-900" });
		set(".alert.-variant-soft", { borderColor: "transparent" });
		// `md` is the default.
		set(".alert.-size-sm", sizeTokens.sm);
		set(".alert.-size-lg", sizeTokens.lg);
		// With more contrast, the border is drawn in the text color at full strength.
		selector(":where(.alert)", {
			"@media (prefers-contrast: more)": {
				"--alert--border-color": "currentColor",
			},
		});

		selector(":where(.alert)", { color: "@color.text" });
		selector(`:where(${DARK} .alert)`, { color: "@color.white" });

		selector(".alert", {
			// Holds the type's hidden word, which is taken out of the flow.
			position: "relative",
			// The icon, the text, and the close button at the end of the first row, with the actions
			// under the text. The parts carry the gaps, so a column with nothing in it takes no room.
			display: "grid",
			gridTemplateColumns: "auto minmax(0, 1fr) auto",
			alignItems: "start",
			boxSizing: "border-box",
			// In a grid or a flex row, it gets narrower rather than overflow.
			minWidth: "0",
			margin: "0",
			padding: "@alert.padding",
			borderWidth: "@border-width.thin",
			borderStyle: "@border-style.solid",
			borderColor: "@alert.border-color",
			borderRadius: "@alert.radius",
			background: "@alert.background",
			fontSize: "@alert.font-size",
			lineHeight: "@line-height.normal",
			// Long words, like a file name, wrap rather than overflow the alert.
			overflowWrap: "anywhere",
			// Only an app that moves focus to it, like to an error summary, shows this.
			"&:focus-visible": {
				outline: `2px solid ${focusColor}`,
				outlineOffset: "2px",
			},
			// Forced colors drop the background, so the border sets the alert apart, in every variant.
			[FORCED_COLORS]: {
				borderColor: "CanvasText",
			},
		});

		selector('.alert > [data-slot="icon"]', {
			width: "@alert.icon.size",
			height: "@alert.icon.size",
			marginInlineEnd: "@alert.gap",
			marginBlock: `calc((${FIRST_LINE} - @alert.icon.size) / 2)`,
			color: "@alert.icon.color",
			[FORCED_COLORS]: {
				color: "CanvasText",
			},
		});

		selector('.alert > [data-slot="content"]', {
			gridColumn: "2",
		});
		// Said, not shown: the icon shows the type.
		selector('.alert > [data-slot="content"] > [data-slot="type"]', {
			position: "absolute",
			width: "1px",
			height: "1px",
			margin: "-1px",
			overflow: "hidden",
			clipPath: "inset(50%)",
			whiteSpace: "nowrap",
		});
		selector('.alert > [data-slot="content"] > [data-slot="heading"]', {
			margin: "0",
			color: "inherit",
			fontSize: "inherit",
			fontWeight: "@font-weight.semibold",
			lineHeight: "inherit",
		});
		selector('.alert > [data-slot="content"] > [data-slot="body"] > :is(p, ul, ol)', {
			marginBlock: "0",
		});
		// A link in the text takes its color, which holds on every tint, and an underline to tell it
		// apart. One with a class, like a Button's, keeps its own look.
		selector('.alert > [data-slot="content"] > [data-slot="body"] a:not([class])', {
			color: "inherit",
			textDecoration: "underline",
			textUnderlineOffset: "0.2em",
			"&:focus-visible": {
				outline: "2px solid currentColor",
				outlineOffset: "2px",
			},
		});

		selector('.alert > [data-slot="actions"]', {
			gridRow: "2",
			gridColumn: "2 / -1",
			display: "flex",
			flexWrap: "wrap",
			alignItems: "center",
			gap: "0.5rem",
			marginBlockStart: "@alert.gap",
		});
		selector(CLOSE_BUTTON, {
			gridRow: "1",
			gridColumn: "3",
			// Its height grows with its text, so its middle goes on the line, and its negative margin
			// keeps it from making the row taller.
			marginBlockStart: `calc(${FIRST_LINE} / 2)`,
			marginBlockEnd: "-3rem",
			translate: "0 -50%",
			marginInlineStart: "@alert.gap",
		});
	},
);
