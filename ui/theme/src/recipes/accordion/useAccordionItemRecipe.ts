import { createUseRecipe } from "@styleframe/theme";

/**
 * What each size sets on a section's header and body: the trigger and the body
 * recipes' own sizes, in `@spacing`, so markup of your own lines up with
 * `IAccordion`.
 */
const sizeTokens = {
	sm: {
		"padding-inline": "calc(@spacing * 0.75)",
		"trigger.min-height": "2.25rem",
		"trigger.padding-block": "calc(@spacing * 0.5)",
		"trigger.gap": "calc(@spacing * 0.5)",
		"trigger.font-size": "@font-size.sm",
		"body.padding-block": "calc(@spacing * 0.25) calc(@spacing * 0.5)",
		"body.font-size": "@font-size.sm",
	},
	md: {
		"padding-inline": "calc(@spacing * 1)",
		"trigger.min-height": "2.75rem",
		"trigger.padding-block": "calc(@spacing * 0.75)",
		"trigger.gap": "calc(@spacing * 0.75)",
		"trigger.font-size": "@font-size.md",
		"body.padding-block": "calc(@spacing * 0.5) calc(@spacing * 0.75)",
		"body.font-size": "@font-size.sm",
	},
	lg: {
		"padding-inline": "calc(@spacing * 1.25)",
		"trigger.min-height": "2.75rem",
		"trigger.padding-block": "calc(@spacing * 1)",
		"trigger.gap": "calc(@spacing * 1)",
		"trigger.font-size": "@font-size.lg",
		"body.padding-block": "calc(@spacing * 0.75) calc(@spacing * 1)",
		"body.font-size": "@font-size.md",
	},
};

/** The dividers and the header's tints on a light surface and on a dark one. */
const lightTokens = {
	"border-color": "@color.gray-200",
	"trigger.hover.background": "@color.gray-100",
	"trigger.active.background": "@color.gray-150",
};
const darkTokens = {
	"border-color": "@color.gray-700",
	"trigger.hover.background": "@color.gray-800",
	"trigger.active.background": "@color.gray-750",
};

/**
 * The design tokens the parts' styles read. A selector fails on a token that
 * isn't defined, where a class doesn't.
 */
const PART_TOKENS = [
	"spacing",
	"color.gray-100",
	"color.gray-150",
	"color.gray-200",
	"color.gray-700",
	"color.gray-750",
	"color.gray-800",
	"color.primary",
	"duration.normal",
	"easing.ease-in-out",
	"easing.ease-out-cubic",
	"font-size.lg",
	"font-size.md",
	"font-size.sm",
	"font-weight.medium",
	"line-height.normal",
];

/** The height a finger needs. */
const MIN_TOUCH_TARGET = "2.75rem";

/** A dark theme around the Accordion, as Styleframe's `dark` modifier reads it. */
const DARK = ':is(.dark-theme, [data-theme="dark"])';

/** The Accordion, and a section that isn't in one. Each holds the tokens its sections read. */
const ROOTS = ".accordion, .accordion-item:not(.accordion .accordion-item)";

/** A section's `<details>`, as `IAccordionItem` renders it. */
const ITEM = "details.accordion-item";
const TRIGGER = `${ITEM} > [data-slot="trigger"]`;
const CONTENT = `${ITEM} > [data-slot="content"]`;

/**
 * The last section, which has no divider. Angular wraps each component in host
 * elements, where every section is a last child, so this leaves out a section
 * with a wrapper that isn't the last one in the Accordion.
 */
const LAST = ".accordion-item:last-child:not(.accordion :not(:last-child) .accordion-item)";

/**
 * Accordion item recipe.
 * A single disclosure section (header trigger + collapsible content).
 * Renders a bottom divider that is suppressed on the last item via setup.
 *
 * Divider color tracks the `color` axis (shared across both variants).
 *
 * On a `<details>`, it also styles the parts inside it by their `data-slot`, as
 * `IAccordionItem` renders them: the `trigger` with its `heading` and `icon`, then
 * the `content` with its `body`. Their look goes through `--accordion--` tokens,
 * set at zero specificity on the Accordion from its `data-color` and `data-size`,
 * so one class of yours that sets one restyles every section. For markup of your
 * own without those attributes, there are the trigger, content and body recipes.
 *
 * The parts read the state from `[open]`, which the browser keeps right with no
 * script. `::details-content`, `:has()` and the media queries are raw CSS rather
 * than registered modifiers, so they're declared via the `setup` callback.
 */
export const useAccordionItemRecipe = createUseRecipe(
	"accordion-item",
	{
		base: {
			borderBottomWidth: "@border-width.thin",
			borderBottomStyle: "@border-style.solid",
			borderBottomColor: "transparent",
		},
		variants: {
			color: {
				light: {},
				dark: {},
				neutral: {},
			},
			variant: {
				solid: {},
				ghost: {},
			},
			size: {
				sm: {},
				md: {},
				lg: {},
			},
		},
		compoundVariants: [
			{
				match: { color: "light" as const },
				css: {
					borderBottomColor: "@color.gray-200",
					"&:dark": {
						borderBottomColor: "@color.gray-200",
					},
				},
			},
			{
				match: { color: "dark" as const },
				css: {
					borderBottomColor: "@color.gray-700",
					"&:dark": {
						borderBottomColor: "@color.gray-700",
					},
				},
			},
			{
				match: { color: "neutral" as const },
				css: {
					borderBottomColor: "@color.gray-200",
					"&:dark": {
						borderBottomColor: "@color.gray-700",
					},
				},
			},
		],
		defaultVariants: {
			color: "neutral",
			variant: "solid",
			size: "md",
		},
	},
	(s) => {
		const { selector, variable } = s;

		// The last item closes the stack — no trailing divider.
		selector(LAST, {
			borderBottomColor: "transparent",
		});

		// A project with tokens of its own may not define them all. It keeps the
		// item's classes for its own markup, and has no parts to style.
		const defined = new Set(s.root.variables.map(({ name }) => name));
		if (!PART_TOKENS.every((name) => defined.has(name))) {
			return;
		}

		// Projects that replace the default colors may not define `color.focus`,
		// so the ring falls back to the primary color it references.
		const focusColor = defined.has("color.focus") ? "@color.focus" : "@color.primary";

		const defaults = {
			...lightTokens,
			...sizeTokens.md,
			"icon.size": "1rem",
			duration: "@duration.normal",
		};
		for (const [name, value] of Object.entries(defaults)) {
			variable(`accordion.${name}`, value, { default: true });
		}
		/** Sets each token in `values` on `target`, by its name without `accordion.`. */
		const set = (target: string, values: Partial<typeof defaults>) =>
			selector(`:where(${target})`, ({ variable }) => {
				for (const [name, value] of Object.entries(values)) {
					variable(`accordion.${name}`, value);
				}
			});

		set(ROOTS, defaults);
		set(`${DARK} :is(${ROOTS})`, darkTokens);
		set('.accordion[data-color="light"]', lightTokens);
		set('.accordion[data-color="dark"]', darkTokens);
		set('.accordion[data-size="sm"]', sizeTokens.sm);
		set('.accordion[data-size="lg"]', sizeTokens.lg);

		// The dividers. The class is repeated to win over the color compounds'
		// border classes, which are more specific in the dark theme.
		selector(`${ITEM}.accordion-item`, {
			borderBottomColor: "@accordion.border-color",
			lineHeight: "@line-height.normal",
			// Decoration at rest, and at full strength for people who ask for more contrast.
			"@media (prefers-contrast: more)": {
				borderBottomColor: "currentColor",
			},
		});
		// No width either, since forced colors mode draws a transparent border.
		selector(`details${LAST}`, {
			borderBottomWidth: "0",
		});

		// The header. All of it is the control, and it grows with its heading.
		selector(TRIGGER, {
			display: "flex",
			alignItems: "center",
			gap: "@accordion.trigger.gap",
			boxSizing: "border-box",
			minHeight: "@accordion.trigger.min-height",
			paddingBlock: "@accordion.trigger.padding-block",
			paddingInline: "@accordion.padding-inline",
			fontSize: "@accordion.trigger.font-size",
			fontWeight: "@font-weight.medium",
			textAlign: "start",
			cursor: "pointer",
			// The browser's own marker, which the icon replaces.
			listStyle: "none",
			transitionProperty: "background-color",
			transitionTimingFunction: "@easing.ease-in-out",
			transitionDuration: "150ms",
			"&::-webkit-details-marker": {
				display: "none",
			},
			"@media (pointer: coarse)": {
				minHeight: `max(@accordion.trigger.min-height, ${MIN_TOUCH_TARGET})`,
			},
			"@media (hover: hover)": {
				"&:hover": {
					background: "@accordion.trigger.hover.background",
				},
			},
			"&:active": {
				background: "@accordion.trigger.active.background",
			},
			// Inside the header, so neither the Accordion's edge nor a section covers it.
			"&:focus-visible": {
				outlineWidth: "2px",
				outlineStyle: "solid",
				outlineColor: focusColor,
				outlineOffset: "-2px",
				"@media (forced-colors: active)": {
					outlineColor: "Highlight",
				},
			},
		});
		selector(`${TRIGGER} > [data-slot="heading"]`, {
			flexGrow: "1",
			// Long words wrap rather than push the icon out.
			minWidth: "0",
			margin: "0",
			color: "inherit",
			fontFamily: "inherit",
			fontSize: "inherit",
			fontWeight: "inherit",
			lineHeight: "inherit",
			overflowWrap: "break-word",
		});

		// The icon points down while the section is closed, and up while it's open.
		selector(`${TRIGGER} > [data-slot="icon"]`, {
			flexShrink: "0",
			width: "@accordion.icon.size",
			height: "@accordion.icon.size",
			"@media (prefers-reduced-motion: no-preference)": {
				transition: "rotate @accordion.duration @easing.ease-in-out",
			},
		});
		selector(`${ITEM}[open] > [data-slot="trigger"] > [data-slot="icon"]`, {
			rotate: "180deg",
		});

		// Clips the body while the height moves. The padding is on the body, so
		// the row closes to nothing.
		selector(CONTENT, {
			minHeight: "0",
			overflow: "hidden",
		});
		selector(`${CONTENT} > [data-slot="body"]`, {
			paddingBlock: "@accordion.body.padding-block",
			paddingInline: "@accordion.padding-inline",
			fontSize: "@accordion.body.font-size",
			overflowWrap: "break-word",
		});
		// The padding is the space around what the body holds, with no margin added to it.
		selector(`${CONTENT} > [data-slot="body"] > :first-child`, {
			marginBlockStart: "0",
		});
		selector(`${CONTENT} > [data-slot="body"] > :last-child`, {
			marginBlockEnd: "0",
		});

		// The height, on the box the browser wraps the content in. Its one row goes
		// from nothing to as tall as the content. The browser keeps a closed section
		// from focus and from screen readers. One without `::details-content` leaves
		// this out, and opens and closes with no animation.
		selector(`${ITEM}::details-content`, {
			display: "grid",
			gridTemplateRows: "0fr",
			// On paper nobody can open a section, so they all print.
			"@media print": {
				gridTemplateRows: "1fr",
				contentVisibility: "visible",
			},
		});
		selector(`${ITEM}[open]::details-content`, {
			gridTemplateRows: "1fr",
		});
		// Not with a `name`: the section closing above would keep moving the header
		// people pressed. The global reset for reduced motion never reaches this box,
		// since `*` matches no pseudo-element.
		const motion = "@media screen and (prefers-reduced-motion: no-preference)";
		selector(`${ITEM}:not([name], [open])::details-content`, {
			[motion]: {
				// `content-visibility` too, so the content stays until it has closed.
				transition:
					"grid-template-rows @accordion.duration @easing.ease-out-cubic, content-visibility @accordion.duration allow-discrete",
			},
		});
		// It grows for a press, when the header has the pointer or the focus. A link
		// into it and find in page open it at once, since the browser scrolls to the
		// content right away, and it would still be moving.
		selector(
			`${ITEM}[open]:not([name]):has(> [data-slot="trigger"]:is(:hover, :focus))::details-content`,
			{
				[motion]: {
					transition: "grid-template-rows @accordion.duration @easing.ease-out-cubic",
				},
			},
		);
	},
);
