import { createUseRecipe } from "@styleframe/theme";

/** The two axes, from the Open Components Link standard. */
const variants = ["inline", "standalone"] as const;
const colors = ["primary", "neutral"] as const;

/**
 * Link recipe: takes people to a page, a section or a file. `inline` sits in a
 * sentence, underlined, and `standalone` in a place that already shows it's a
 * link, like a menu, with at least 24 × 24px to press. `neutral` takes the
 * color of the text around it.
 *
 * The look comes from the standard's eight `--link--…` tokens, set in
 * `:where()` at zero specificity, so a single class of yours that sets one
 * wins. The parts are styled by the `data-slot` `ILink` renders: `leading` and
 * `trailing`. Every state changes the underline or the outline, which take no
 * room, so none of them moves anything.
 *
 * Styleframe's global preset styles a bare `<a>`, and its `a:hover` outranks a
 * single class. It reads `--link--hover--color`, which this sets to the link's
 * own color, and the underline is set again on `.link:hover`.
 *
 * The selectors read attributes and pseudo-classes the modifiers don't cover,
 * so they're declared in the `setup` callback.
 */
export const useLinkRecipe = createUseRecipe(
	"link",
	{
		base: {},
		variants: {
			variant: {
				inline: {},
				standalone: {},
			},
			color: {
				primary: {},
				neutral: {},
			},
		},
		compoundVariants: [
			...variants.map((variant) => ({
				match: { variant },
				className: `-variant-${variant}`,
			})),
			...colors.map((color) => ({
				match: { color },
				className: `-color-${color}`,
			})),
		],
		defaultVariants: {
			variant: "inline",
			color: "primary",
		},
	},
	(s) => {
		const { selector, variable } = s;

		// Projects that replace the default colors may not define these, so each
		// falls back to the primary color.
		const orPrimary = (name: string) =>
			s.root.variables.some((v) => v.name === name) ? `@${name}` : "@color.primary";
		const focusColor = orPrimary("color.focus");
		// The primary color is under 4.5:1 on the dark theme's page. This level is over it.
		const darkColor = orPrimary("color.primary-400");

		const tokens = {
			color: variable("link.color", "@color.primary", { default: true }),
			gap: variable("link.gap", "0.25em", { default: true }),
			iconSize: variable("link.icon.size", "1em", { default: true }),
			height: variable("link.height", "1.5rem", { default: true }),
			thickness: variable("link.underline.thickness", "1px", { default: true }),
			offset: variable("link.underline.offset", "0.2em", { default: true }),
			hoverThickness: variable("link.hover.underline.thickness", "2px", { default: true }),
			currentThickness: variable("link.current.underline.thickness", "3px", { default: true }),
		};

		selector(":where(.link)", ({ variable }) => {
			variable(tokens.color, "@color.primary");
			variable(tokens.gap, "0.25em");
			variable(tokens.iconSize, "1em");
			variable(tokens.height, "1.5rem");
			variable(tokens.thickness, "1px");
			variable(tokens.offset, "0.2em");
			variable(tokens.hoverThickness, "2px");
			variable(tokens.currentThickness, "3px");
		});
		selector(":where(.link)", {
			"--link--hover--color": "@link.color",
		});
		selector(':where(:is(.dark-theme, [data-theme="dark"]) .link)', ({ variable }) => {
			variable(tokens.color, darkColor);
		});
		selector(":where(.link.-color-neutral)", ({ variable }) => {
			variable(tokens.color, "currentColor");
		});
		selector(":where(.link.-variant-standalone)", ({ variable }) => {
			variable(tokens.hoverThickness, "1px");
		});

		// It stays `display: inline`, so it wraps with its sentence, and its outline
		// follows every line. A long address breaks where it has to.
		selector(".link", {
			overflowWrap: "break-word",
			borderRadius: "0.125rem",
			color: "@link.color",
			font: "inherit",
			textDecorationLine: "underline",
			textDecorationThickness: "@link.underline.thickness",
			textUnderlineOffset: "@link.underline.offset",
		});
		// Outside `@media (hover: hover)`, so a tap leaves the underline as it was at rest.
		selector(".link:hover", {
			textDecorationThickness: "@link.underline.thickness",
		});

		// On its own, so it has no sentence to be exempt in: at least 24 × 24px to
		// press. The padding makes up what its line is missing, so a second line
		// keeps the text's own spacing.
		selector(".link.-variant-standalone", {
			display: "inline-block",
			boxSizing: "border-box",
			minWidth: "@link.height",
			maxWidth: "100%",
			paddingBlock: "max(0px, (@link.height - 1lh) / 2)",
			textDecorationLine: "none",
		});

		// Parts
		selector('.link > [data-slot="leading"]', {
			marginInlineEnd: "@link.gap",
		});
		selector('.link > [data-slot="trailing"]', {
			marginInlineStart: "@link.gap",
		});
		selector('.link > [data-slot="leading"] > svg, .link > [data-slot="trailing"] > svg', {
			display: "inline-block",
			width: "@link.icon.size",
			height: "@link.icon.size",
			verticalAlign: "-0.125em",
		});

		// Hover, only where there's a pointer that hovers.
		selector(".link[href]:hover", {
			"@media (hover: hover)": {
				textDecorationLine: "underline",
				textDecorationThickness: "@link.hover.underline.thickness",
			},
		});
		selector(".link:focus-visible", {
			outline: `2px solid ${focusColor}`,
			outlineOffset: "2px",
		});
		// After hover, so the current page keeps the thickest underline under the pointer too.
		selector('.link[aria-current]:not([aria-current="false"], [aria-current=""])', {
			textDecorationLine: "underline",
			textDecorationThickness: "@link.current.underline.thickness",
		});
		// Without an href, it isn't a link, so it doesn't look like one.
		selector(".link:not([href])", {
			color: "inherit",
			textDecorationLine: "none",
		});

		// Forced colors mode keeps underlines, and draws links in LinkText. Focus is drawn in Highlight.
		selector(".link:focus-visible", {
			"@media (forced-colors: active)": {
				outlineColor: "Highlight",
			},
		});
	},
);
