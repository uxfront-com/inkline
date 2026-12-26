import { createUseRecipe } from "@styleframe/theme";

/** The smallest press WCAG 2.5.8 allows. */
const MIN_TARGET = "1.5rem";

/** Each size's separator, from the Open Components Breadcrumb standard. The root's own class sets the text. */
const separatorSizes = { sm: "0.875rem", md: "1rem", lg: "1.125rem" } as const;

/**
 * Breadcrumb container recipe for navigation hierarchies.
 * Renders a horizontal list with size-controlled gap and typography.
 *
 * It also styles the parts `IBreadcrumb` renders inside it, by their
 * `data-slot`: `list`, `item`, `separator`, `more` and `trigger`. Each step is
 * a `standalone` Link, which keeps its own recipe but for the current page.
 * Their look comes from `--breadcrumb--…` tokens, set in `:where()` at zero
 * specificity, so a single class of yours that sets one wins. Markup of your
 * own with no `data-slot="list"` straight inside gets none of it.
 */
export const useBreadcrumbRecipe = createUseRecipe(
	"breadcrumb",
	{
		base: {
			display: "flex",
			flexDirection: "row",
			flexWrap: "wrap",
			alignItems: "center",
			listStyle: "none",
			paddingLeft: "0",
			marginTop: "0",
			marginBottom: "0",
		},
		variants: {
			size: {
				sm: {
					fontSize: "@font-size.xs",
					gap: "@0.5",
				},
				md: {
					fontSize: "@font-size.sm",
					gap: "@0.75",
				},
				lg: {
					fontSize: "@font-size.md",
					gap: "@1",
				},
			},
		},
		defaultVariants: {
			size: "md",
		},
	},
	(s) => {
		const { selector, variable } = s;

		selector(".breadcrumb-separator", {
			display: "flex",
			alignItems: "center",
			opacity: "0.6",
			userSelect: "none",
			pointerEvents: "none",
		});

		// Projects that replace the default colors may not define all of these, so each falls back to
		// the primary color, as the Link's recipe does, and then to the text's.
		const color = (name: string) => {
			const found = [name, "color.primary"].find((known) =>
				s.root.variables.some((v) => v.name === known),
			);
			return found ? `@${found}` : "currentColor";
		};
		const primaryColor = color("color.primary");
		const focusColor = color("color.focus");
		// The primary color is under 4.5:1 on the dark theme's page. This level is over it.
		const darkColor = color("color.primary-400");

		const separatorColor = "color-mix(in srgb, currentColor 60%, transparent)";
		const tokens = {
			fontSize: variable("breadcrumb.font-size", "1em", { default: true }),
			lineHeight: variable("breadcrumb.line-height", "1.5", { default: true }),
			itemHeight: variable("breadcrumb.item.height", MIN_TARGET, { default: true }),
			gap: variable("breadcrumb.gap", "0.25rem", { default: true }),
			separatorSize: variable("breadcrumb.separator.size", separatorSizes.md, { default: true }),
			separatorColor: variable("breadcrumb.separator.color", separatorColor, { default: true }),
			triggerColor: variable("breadcrumb.trigger.color", primaryColor, { default: true }),
			currentColor: variable("breadcrumb.current.color", "currentColor", { default: true }),
			currentWeight: variable("breadcrumb.current.font-weight", "600", { default: true }),
		};

		selector(":where(.breadcrumb)", ({ variable }) => {
			variable(tokens.fontSize, "1em");
			variable(tokens.lineHeight, "1.5");
			variable(tokens.itemHeight, MIN_TARGET);
			variable(tokens.gap, "0.25rem");
			variable(tokens.separatorSize, separatorSizes.md);
			variable(tokens.separatorColor, separatorColor);
			variable(tokens.triggerColor, primaryColor);
			variable(tokens.currentColor, "currentColor");
			variable(tokens.currentWeight, "600");
		});
		selector(':where(:is(.dark-theme, [data-theme="dark"]) .breadcrumb)', ({ variable }) => {
			variable(tokens.triggerColor, darkColor);
		});
		selector(':where(.breadcrumb[data-color="neutral"])', ({ variable }) => {
			variable(tokens.triggerColor, "currentColor");
		});
		for (const size of ["sm", "lg"] as const) {
			selector(`:where(.breadcrumb[data-size="${size}"])`, ({ variable }) => {
				variable(tokens.separatorSize, separatorSizes[size]);
			});
		}

		// One component renders all of these, so each is a child of the one before. What people put
		// in a step, like a menu with an `item` part of its own, stays as it is.
		const list = '.breadcrumb > [data-slot="list"]';
		const more = `${list} > [data-slot="item"] > [data-slot="more"]`;
		const trigger = `${more} > [data-slot="trigger"]`;
		const lists = `:is(${list}, ${more} > [data-slot="list"])`;
		const item = `${lists} > [data-slot="item"]`;
		const separator = `${item} > [data-slot="separator"]`;

		// The steps are boxes in a line of text, so the trail wraps between them, and the collapsed
		// ones can join the same line once they're open.
		selector(lists, {
			margin: "0",
			padding: "0",
			listStyle: "none",
		});
		// It can be narrower than its longest word, which then breaks.
		selector(list, {
			minWidth: "0",
			fontSize: "@breadcrumb.font-size",
			lineHeight: "@breadcrumb.line-height",
		});
		// A long name wraps beside its separator. The Link's own least width lets it shrink that
		// far, and keeps a short name 24px wide, so nothing here sets another.
		selector(item, {
			display: "inline-flex",
			alignItems: "flex-start",
			maxWidth: "100%",
			margin: "0",
			padding: "0",
			verticalAlign: "top",
		});

		// Which way the trail runs: `1` to the right, `-1` to the left. It inherits from the closest
		// `dir`. `:dir()` won't do: a build can turn it into a list of `:lang()`s, which `dir` alone
		// doesn't match.
		selector('[dir="ltr"]', { "--breadcrumb--direction": "1" });
		selector('[dir="rtl"]', { "--breadcrumb--direction": "-1" });

		// As tall as a step's first line, and mirrored in right-to-left, whatever is in it.
		selector(separator, {
			display: "inline-flex",
			flex: "none",
			alignItems: "center",
			justifyContent: "center",
			minWidth: "@breadcrumb.separator.size",
			height: "max(@breadcrumb.item.height, 1lh)",
			marginInline: "@breadcrumb.gap",
			color: "@breadcrumb.separator.color",
			verticalAlign: "top",
			scale: "var(--breadcrumb--direction, 1) 1",
			userSelect: "none",
		});
		selector(`${separator} > svg`, {
			width: "@breadcrumb.separator.size",
			height: "@breadcrumb.separator.size",
		});

		// The collapsed steps. Their separator stays on the same line as the button.
		selector(`${item}:has(> [data-slot="more"])`, {
			display: "inline",
			whiteSpace: "nowrap",
		});
		// Closed, it's a box as small as its button, since what it hides is still a block that
		// would break the line.
		selector(more, {
			display: "inline-block",
			verticalAlign: "top",
			whiteSpace: "normal",
		});
		// Open, everything around the steps is inline, so they go on in the same line.
		selector(`${more}[open], ${more} > [data-slot="list"]`, {
			display: "inline",
		});
		// On its own, since a browser that doesn't know `::details-content` drops the whole rule.
		// It then shows the steps on a line of their own.
		selector(`${more}[open]::details-content`, {
			display: "inline",
		});

		selector(trigger, {
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			boxSizing: "border-box",
			minWidth: MIN_TARGET,
			height: "max(@breadcrumb.item.height, 1lh)",
			borderRadius: "0.125rem",
			color: "@breadcrumb.trigger.color",
			verticalAlign: "top",
			listStyle: "none",
			cursor: "pointer",
		});
		selector(`${trigger}::-webkit-details-marker`, {
			display: "none",
		});
		// Only where there's a pointer that hovers, like the Link's underline.
		selector(`${trigger}:hover`, {
			"@media (hover: hover)": {
				textDecorationLine: "underline",
				textUnderlineOffset: "0.2em",
			},
		});
		selector(`${trigger}:focus-visible`, {
			outline: `2px solid ${focusColor}`,
			outlineOffset: "2px",
		});

		// The steps are another component's root, and Angular puts a host element around it, so
		// these reach any descendant. They outrank the Link's own rules, so they hold whichever
		// stylesheet loads first.
		selector(`${item} .link`, {
			"--link--height": "@breadcrumb.item.height",
			// The Link's padding is half of what its line is missing, which a browser can round down.
			minHeight: "@breadcrumb.item.height",
		});
		// The current page: heavier, in the color of the text around it, and with no underline until
		// hover. It's the last step, so its heavier text moves nothing after it.
		const current = `${item} [aria-current="page"]`;
		selector(current, {
			color: "@breadcrumb.current.color",
			fontWeight: "@breadcrumb.current.font-weight",
			textDecorationLine: "none",
		});
		selector(`${current}:hover`, {
			"@media (hover: hover)": {
				textDecorationLine: "underline",
				textDecorationThickness: "1px",
			},
		});

		// Forced colors mode drops the mixed color, so the parts that aren't links take system colors.
		selector(separator, {
			"@media (forced-colors: active)": {
				color: "CanvasText",
			},
		});
		selector(trigger, {
			"@media (forced-colors: active)": {
				color: "LinkText",
			},
		});
		selector(`${trigger}:focus-visible`, {
			"@media (forced-colors: active)": {
				outlineColor: "Highlight",
			},
		});
	},
);
