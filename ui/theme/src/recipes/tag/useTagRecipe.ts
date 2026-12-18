import { createUseRecipe } from "@styleframe/theme";

/** The five sizes, from the Open Components Tag standard. */
const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

/**
 * Each size's minimum height, inline padding and font size, in `rem`, as tall
 * as the Select's tag of the same size in the Open Components standard.
 */
const sizeTokens = {
	xs: { height: "1.125rem", padding: "0.25rem", fontSize: "0.6875rem" },
	sm: { height: "1.25rem", padding: "0.5rem", fontSize: "0.75rem" },
	md: { height: "1.5rem", padding: "0.5rem", fontSize: "0.75rem" },
	lg: { height: "1.75rem", padding: "0.5rem", fontSize: "0.875rem" },
	xl: { height: "2rem", padding: "0.5rem", fontSize: "0.875rem" },
} satisfies Record<(typeof sizes)[number], { height: string; padding: string; fontSize: string }>;

/** The smallest press WCAG 2.5.8 allows, and the height a finger needs on a touch screen. */
const MIN_TARGET = "1.5rem";
const MIN_TOUCH_TARGET = "2.75rem";

/**
 * How far a hit area reaches past the tag, above and below, so it's at least
 * `target` tall: nothing when the tag is taller already.
 */
function hitInset(height: string, target: string): string {
	return `min(0px, (${height} - ${target}) / 2)`;
}

/**
 * Tag recipe: a label for what something is about, which people can remove or
 * follow as a link. It has one axis, `size`, and no color or variant: a color
 * with a meaning is a status, which is the Badge's job.
 *
 * The look comes from the standard's eleven `--tag--…` tokens. Each is set on
 * `:where(.tag)`, and each size's on `:where(.tag.-size-<size>)`, at zero
 * specificity, so a single class of yours that sets one wins. The parts are
 * styled by the `data-slot` `ITag` renders: `leading`, `label` and `remove`.
 *
 * A link in the label, the Tag's own or a router's in its slot, draws its hit
 * area with `::before` and its focus ring with `::after`, both over the whole
 * tag. The remove button sits above them, so it does what it says. Those
 * selectors use `:has()` and pseudo-elements, which are raw CSS rather than
 * registered modifiers, so they're declared in the `setup` callback.
 */
export const useTagRecipe = createUseRecipe(
	"tag",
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
		const tokens = {
			height: variable("tag.height", md.height, { default: true }),
			padding: variable("tag.padding", md.padding, { default: true }),
			gap: variable("tag.gap", "0.25rem", { default: true }),
			radius: variable("tag.radius", "0.25rem", { default: true }),
			fontSize: variable("tag.font-size", md.fontSize, { default: true }),
			background: variable(
				"tag.background",
				"color-mix(in srgb, currentColor 10%, transparent)",
				{ default: true },
			),
			color: variable("tag.color", "@color.text", { default: true }),
			borderColor: variable("tag.border-color", "transparent", { default: true }),
			iconSize: variable("tag.icon.size", "1em", { default: true }),
			// A link tag has a border at 3:1 against the page, so it looks different
			// from a plain one without relying on color.
			linkBorderColor: variable(
				"tag.link.border-color",
				"color-mix(in srgb, currentColor 55%, transparent)",
				{ default: true },
			),
			hoverBackground: variable(
				"tag.hover.background",
				"color-mix(in srgb, currentColor 16%, transparent)",
				{ default: true },
			),
		};

		selector(":where(.tag)", ({ variable }) => {
			variable(tokens.height, md.height);
			variable(tokens.padding, md.padding);
			variable(tokens.gap, "0.25rem");
			variable(tokens.radius, "0.25rem");
			variable(tokens.fontSize, md.fontSize);
			variable(tokens.background, "color-mix(in srgb, currentColor 10%, transparent)");
			variable(tokens.color, "@color.text");
			variable(tokens.borderColor, "transparent");
			variable(tokens.iconSize, "1em");
			variable(tokens.linkBorderColor, "color-mix(in srgb, currentColor 55%, transparent)");
			variable(tokens.hoverBackground, "color-mix(in srgb, currentColor 16%, transparent)");
		});
		// With more contrast, a link's border is drawn in the text color at full strength.
		selector(":where(.tag)", {
			"@media (prefers-contrast: more)": {
				"--tag--link--border-color": "currentColor",
			},
		});
		for (const size of sizes.filter((size) => size !== "md")) {
			selector(`:where(.tag.-size-${size})`, ({ variable }) => {
				variable(tokens.height, sizeTokens[size].height);
				variable(tokens.padding, sizeTokens[size].padding);
				variable(tokens.fontSize, sizeTokens[size].fontSize);
			});
		}

		const height = "@tag.height";
		const radius = "@tag.radius";
		const hoverBackground = "@tag.hover.background";

		selector(".tag", {
			// The containing block of the link's hit area and focus ring.
			position: "relative",
			display: "inline-flex",
			alignItems: "center",
			boxSizing: "border-box",
			maxWidth: "100%",
			// A minimum height in rem, so the tag grows with larger text.
			minHeight: height,
			paddingInline: "@tag.padding",
			// Drawn inside, so a link tag is the same size as a plain one.
			boxShadow: `inset 0 0 0 1px @tag.border-color`,
			borderRadius: radius,
			backgroundColor: "@tag.background",
			color: "@tag.color",
			fontFamily: "inherit",
			fontSize: "@tag.font-size",
			lineHeight: "1.25",
			verticalAlign: "middle",
		});
		// The remove button runs to the end edge, so it takes the end padding's place.
		selector('.tag:has(> [data-slot="remove"])', {
			paddingInlineEnd: "0",
		});

		// Parts
		selector('.tag > [data-slot="leading"]', {
			display: "inline-flex",
			flexShrink: "0",
			alignItems: "center",
			marginInlineEnd: "@tag.gap",
		});
		selector('.tag > [data-slot="leading"] > svg', {
			width: "@tag.icon.size",
			height: "@tag.icon.size",
		});
		// A long label stays on one line and ends in an ellipsis, while its full text stays in the DOM.
		selector('.tag > [data-slot="label"]', {
			minWidth: "0",
			overflow: "hidden",
			textOverflow: "ellipsis",
			whiteSpace: "nowrap",
		});

		// A link in the label: its `::before` is its hit area, at least 24 × 24px,
		// and its `::after` the focus ring, both over the whole tag.
		const link = '.tag > [data-slot="label"] a';
		selector('.tag:has(> [data-slot="label"] a)', ({ variable }) => {
			variable(tokens.borderColor, "@tag.link.border-color");
		});
		selector(link, {
			color: "inherit",
			textDecoration: "none",
			outline: "none",
			"&::before, &::after": {
				content: '""',
				position: "absolute",
				inset: "0",
				borderRadius: radius,
			},
			"&::before": {
				insetBlock: hitInset(height, MIN_TARGET),
				minWidth: MIN_TARGET,
			},
			"&:focus-visible::after": {
				outline: `2px solid ${focusColor}`,
				outlineOffset: "2px",
			},
		});
		selector('.tag > [data-slot="label"] a[href]', {
			cursor: "pointer",
		});

		const remove = '.tag > [data-slot="remove"]';
		selector(remove, {
			position: "relative",
			zIndex: "1",
			display: "inline-flex",
			flexShrink: "0",
			alignItems: "center",
			justifyContent: "center",
			boxSizing: "border-box",
			width: height,
			height,
			margin: "0",
			padding: "0",
			// Transparent, so a link tag's border shows through it, even behind its hover background.
			border: "1px solid transparent",
			borderRadius: "inherit",
			background: "transparent",
			backgroundClip: "padding-box",
			color: "inherit",
			font: "inherit",
			cursor: "pointer",
			// At least 24 × 24px to press, whatever the tag's size, less the 1px of
			// the transparent border it's placed inside.
			"&::before": {
				content: '""',
				position: "absolute",
				inset: `calc(${hitInset(height, MIN_TARGET)} - 1px)`,
			},
			// The ring sits on the tag's own background, where `color.focus` falls
			// under 3:1 in the dark theme, so it takes the text's color.
			"&:focus-visible": {
				outline: "2px solid currentColor",
				outlineOffset: "-2px",
			},
		});
		selector(`${remove} > svg`, {
			width: "0.75em",
			height: "0.75em",
		});

		// Hover, only where there's a pointer that hovers.
		selector('.tag:has(> [data-slot="label"] a[href]:hover)', {
			"@media (hover: hover)": {
				backgroundColor: hoverBackground,
			},
		});
		selector('.tag > [data-slot="label"] a[href]:hover', {
			"@media (hover: hover)": {
				textDecorationLine: "underline",
				textUnderlineOffset: "0.2em",
			},
		});
		selector(`${remove}:hover`, {
			"@media (hover: hover)": {
				backgroundColor: hoverBackground,
			},
		});

		selector(".tag[data-disabled]", {
			opacity: "0.5",
		});
		selector('.tag[data-disabled] > [data-slot="label"] a', {
			cursor: "not-allowed",
		});

		// On touch screens, the remove button and a link reach at least 44px tall.
		selector(`${link}::before`, {
			"@media (any-pointer: coarse)": {
				insetBlock: hitInset(height, MIN_TOUCH_TARGET),
			},
		});
		selector(`${remove}::before`, {
			"@media (any-pointer: coarse)": {
				insetBlock: `calc(${hitInset(height, MIN_TOUCH_TARGET)} - 1px)`,
			},
		});

		// Forced colors mode drops backgrounds and shadows, so every tag gets a real
		// border in a system color, focus is drawn in Highlight and a disabled tag
		// in GrayText.
		selector(".tag", {
			"@media (forced-colors: active)": {
				border: "1px solid CanvasText",
			},
		});
		selector(remove, {
			"@media (forced-colors: active)": {
				border: "0",
			},
		});
		selector('.tag:has(> [data-slot="label"] a[href])', {
			"@media (forced-colors: active)": {
				borderColor: "LinkText",
			},
		});
		selector(`${link}:focus-visible::after, ${remove}:focus-visible`, {
			"@media (forced-colors: active)": {
				outlineColor: "Highlight",
			},
		});
		selector(".tag[data-disabled]", {
			"@media (forced-colors: active)": {
				borderColor: "GrayText",
				color: "GrayText",
				opacity: "1",
			},
		});
	},
);
