import { createUseRecipe } from "@styleframe/theme";

const colors = ["light", "dark", "neutral"] as const;
const variants = ["ghost", "link"] as const;
const sizes = ["sm", "md", "lg"] as const;

/** The least height and the padding of a link in each size, and its icon. The padding is `useNavItemRecipe`'s. */
const sizeTokens = {
	sm: { itemHeight: "1.75rem", itemPadding: "0.5rem", iconSize: "0.875rem" },
	md: { itemHeight: "2.25rem", itemPadding: "0.75rem", iconSize: "1rem" },
	lg: { itemHeight: "2.75rem", itemPadding: "1rem", iconSize: "1.125rem" },
} as const;

/** The widths `collapse` names, under which the list folds behind the Menu button. */
const collapseWidths = { sm: "640px", md: "768px", lg: "1024px" } as const;

const HOVER = "@media (hover: hover)";
const FORCED_COLORS = "@media (forced-colors: active)";
/** The space an open panel keeps on both sides of the screen. `layer.ts` keeps the same. */
const SCREEN_EDGES = "2rem";

/** Some of the text's own color, for where the theme has no gray. */
const mixed = (strength: number) => `color-mix(in srgb, currentColor ${strength}%, transparent)`;

/**
 * Navigation Menu recipe: a site's main links and sections, in a row that folds behind a button on a
 * small screen. Its axes are `useNavItemRecipe`'s: `color` (`light`, `dark`, `neutral`), `variant`
 * (`ghost`, `link`) and `size` (`sm`, `md`, `lg`).
 *
 * It goes on the root, and styles the parts `INavigationMenu` renders inside by their `data-slot`:
 * `toggle`, `list`, `item`, `trigger`, `panel`, `group`, `group-label`, `links` and `description`. The
 * width the list folds at is the root's `data-collapse`. Their look comes from the standard's
 * `--navigation-menu--…` tokens, set in `:where()` at zero specificity, so a single class of yours that
 * sets one wins.
 *
 * The list and each panel are popovers. Until a script places one and sets `data-side`, and on Astro,
 * the CSS here hangs it from its button.
 */
export const useNavigationMenuRecipe = createUseRecipe(
	"navigation-menu",
	{
		base: {},
		variants: {
			color: { light: {}, dark: {}, neutral: {} },
			variant: { ghost: {}, link: {} },
			size: { sm: {}, md: {}, lg: {} },
		},
		compoundVariants: [
			...colors.map((color) => ({ match: { color }, className: `-color-${color}` })),
			...variants.map((variant) => ({ match: { variant }, className: `-variant-${variant}` })),
			...sizes.map((size) => ({ match: { size }, className: `-size-${size}` })),
		],
		defaultVariants: {
			color: "neutral",
			variant: "ghost",
			size: "md",
		},
	},
	(s) => {
		const { selector, variable } = s;

		// Projects that replace the default tokens may not define all of these, so each has another value
		// to fall back to.
		const defined = (name: string) => s.root.variables.some((v) => v.name === name);
		const theme = (name: string, fallback: string) => (defined(name) ? `@${name}` : fallback);
		const primaryColor = theme("color.primary", "currentColor");
		const focusColor = theme("color.focus", primaryColor);

		/** On a light background. */
		const onLight = {
			hoverBackground: theme("color.gray-100", mixed(8)),
			activeBackground: theme("color.gray-200", mixed(14)),
			currentColor: primaryColor,
			panelBackground: theme("color.white", "Canvas"),
			panelBorderColor: theme("color.gray-200", mixed(20)),
		};
		/** On a dark one, where the primary color is too dark for the line. */
		const onDark = {
			color: theme("color.gray-200", "currentColor"),
			hoverBackground: theme("color.gray-800", mixed(8)),
			activeBackground: theme("color.gray-750", mixed(14)),
			currentColor: theme("color.primary-400", primaryColor),
			panelBackground: theme("color.gray-900", "Canvas"),
			panelBorderColor: theme("color.gray-700", mixed(20)),
		};
		const defaults = {
			...sizeTokens.md,
			...onLight,
			fontSize: theme("font-size.sm", "0.875rem"),
			color: theme("color.text", "currentColor"),
			lineHeight: theme("line-height.normal", "1.5"),
			gap: "0.25rem",
			itemRadius: theme("border-radius.md", "0.375rem"),
			currentThickness: "3px",
			panelOffset: "0.25rem",
			panelPadding: "0.5rem",
			panelRadius: theme("border-radius.md", "0.375rem"),
			panelBoxShadow: theme("box-shadow.md", "0 0.25rem 1rem rgb(0 0 0 / 0.15)"),
			groupWidth: "13rem",
			groupGap: "1rem",
			descriptionColor: mixed(75),
		};
		type Token = keyof typeof defaults;
		const names: Record<Token, string> = {
			fontSize: "font-size",
			lineHeight: "line-height",
			color: "color",
			gap: "gap",
			itemHeight: "item.height",
			itemPadding: "item.padding",
			itemRadius: "item.radius",
			iconSize: "icon.size",
			hoverBackground: "hover.background",
			activeBackground: "active.background",
			currentColor: "current.color",
			currentThickness: "current.thickness",
			panelOffset: "panel.offset",
			panelPadding: "panel.padding",
			panelRadius: "panel.radius",
			panelBackground: "panel.background",
			panelBorderColor: "panel.border-color",
			panelBoxShadow: "panel.box-shadow",
			groupWidth: "group.width",
			groupGap: "group.gap",
			descriptionColor: "description.color",
		};
		const tokens = Object.fromEntries(
			Object.entries(names).map(([token, name]) => [
				token,
				variable(`navigation-menu.${name}`, defaults[token as Token], { default: true }),
			]),
		) as Record<Token, ReturnType<typeof variable>>;
		/** Sets tokens on every element `target` matches, at zero specificity. */
		const set = (target: string, values: Partial<Record<Token, string>>) =>
			selector(`:where(${target})`, ({ variable }) => {
				for (const [token, value] of Object.entries(values)) {
					variable(tokens[token as Token], value);
				}
			});

		const root = ".navigation-menu";
		// `neutral` and `md` are the defaults, and `neutral` follows the theme.
		set(root, defaults);
		set(`:is(.dark-theme, [data-theme="dark"]) ${root}`, onDark);
		set(`${root}.-color-light`, { ...onLight, color: theme("color.gray-900", "currentColor") });
		set(`${root}.-color-dark`, onDark);
		// These are for one background in every theme, so the scrollbars follow it too.
		selector(`${root}.-color-light`, { colorScheme: "light" });
		selector(`${root}.-color-dark`, { colorScheme: "dark" });
		// An underline shows what's under the pointer, with no background.
		set(`${root}.-variant-link`, {
			hoverBackground: "transparent",
			activeBackground: "transparent",
		});
		set(`${root}.-size-sm`, { ...sizeTokens.sm, fontSize: theme("font-size.xs", "0.75rem") });
		set(`${root}.-size-lg`, { ...sizeTokens.lg, fontSize: theme("font-size.md", "1rem") });

		const toggle = `${root} > [data-slot="toggle"]`;
		const list = `${root} > [data-slot="list"]`;
		const openList = `${list}:popover-open`;
		const trigger = `${list} > [data-slot="item"] > [data-slot="trigger"]`;
		const panel = `${list} > [data-slot="item"] > [data-slot="panel"]`;
		const group = `${panel} > [data-slot="group"]`;
		// The Menu button and the links are other components' roots, or the app's own, and Angular puts
		// a host element around each, so these reach any descendant.
		const button = `${root} :is([data-slot="toggle"] button, [data-slot="trigger"])`;
		const link = `${list} li a`;
		const pressable = [button, link];
		const each = (state: string) => pressable.map((target) => `${target}${state}`).join(", ");

		selector(root, {
			color: "@navigation-menu.color",
			fontSize: "@navigation-menu.font-size",
			lineHeight: "@navigation-menu.line-height",
		});

		// The lists, with nothing of the browser's own look for a popover.
		selector(`${list}, ${group} > [data-slot="links"]`, {
			margin: "0",
			padding: "0",
			listStyle: "none",
		});
		// In the page. A popover that isn't open is an element like any other once it has a display.
		selector(list, {
			position: "static",
			display: "flex",
			flexWrap: "wrap",
			gap: "@navigation-menu.gap",
			width: "auto",
			height: "auto",
			border: "0",
			overflow: "visible",
			background: "none",
			color: "inherit",
		});
		selector(`${list} li`, {
			minWidth: "0",
			maxWidth: "100%",
		});

		// The buttons and the links, a router's too. None has a fixed height, so a long name wraps.
		selector(each(""), {
			position: "relative",
			boxSizing: "border-box",
			display: "flex",
			alignItems: "center",
			gap: "0.25rem",
			minWidth: "@navigation-menu.item.height",
			minHeight: "@navigation-menu.item.height",
			maxWidth: "100%",
			margin: "0",
			padding: "0.25rem @navigation-menu.item.padding",
			border: "0",
			borderRadius: "@navigation-menu.item.radius",
			background: "none",
			color: "inherit",
			font: "inherit",
			textAlign: "start",
			textDecorationLine: "none",
			overflowWrap: "anywhere",
			cursor: "pointer",
		});
		selector(toggle, {
			display: "none",
		});
		selector(`${toggle} button`, {
			justifyContent: "center",
			padding: "0",
		});
		selector(`${trigger} > svg`, {
			flex: "none",
			width: "@navigation-menu.icon.size",
			height: "@navigation-menu.icon.size",
			"@media (prefers-reduced-motion: no-preference)": {
				transition: `rotate 150ms ${theme("easing.ease-out", "ease-out")}`,
			},
		});
		// The Menu button's icon is the Hamburger Menu's, which moves whatever people ask for.
		selector(
			`${toggle} .hamburger-menu-inner, ${toggle} .hamburger-menu-inner::before, ${toggle} .hamburger-menu-inner::after`,
			{
				"@media (prefers-reduced-motion: reduce)": {
					transition: "none !important",
				},
			},
		);

		selector(panel, {
			boxSizing: "border-box",
			flexWrap: "wrap",
			gap: "@navigation-menu.group.gap",
			border: "0",
			color: "inherit",
		});
		selector(group, {
			boxSizing: "border-box",
			width: "@navigation-menu.group.width",
			maxWidth: "100%",
		});
		const groupLabel = `${group} > [data-slot="group-label"]`;
		const description = `${group} [data-slot="description"]`;
		selector(`${groupLabel}, ${description}`, {
			margin: "0",
			paddingInline: "@navigation-menu.item.padding",
			color: "@navigation-menu.description.color",
			overflowWrap: "anywhere",
		});
		selector(groupLabel, {
			paddingBlock: "0.375rem",
			fontWeight: theme("font-weight.semibold", "600"),
		});
		selector(description, {
			paddingBlockEnd: "0.375rem",
		});

		// What's open floats over the page, under its button: a section, and the folded list.
		selector(`${panel}:popover-open, ${openList}`, {
			position: "fixed",
			display: "flex",
			boxSizing: "border-box",
			width: "max-content",
			maxWidth: `calc(100vw - ${SCREEN_EDGES})`,
			// Its own, and not the screen's, or a script couldn't measure it before it places it.
			height: "fit-content",
			maxHeight: `calc(100dvh - ${SCREEN_EDGES})`,
			marginBlock: "@navigation-menu.panel.offset",
			padding: "@navigation-menu.panel.padding",
			border: "1px solid @navigation-menu.panel.border-color",
			borderRadius: "@navigation-menu.panel.radius",
			overflow: "auto",
			overscrollBehavior: "contain",
			background: "@navigation-menu.panel.background",
			boxShadow: "@navigation-menu.panel.box-shadow",
		});
		selector(openList, {
			flexFlow: "column",
			width: `min(24rem, 100vw - ${SCREEN_EDGES})`,
		});
		selector(`${openList} > [data-slot="item"] > [data-slot="trigger"]`, {
			justifyContent: "space-between",
			width: "100%",
		});
		// In the folded list, a section opens in place, under its button.
		const inPlace = `${openList} > [data-slot="item"] > [aria-expanded="true"] + [data-slot="panel"]:not(:popover-open)`;
		selector(inPlace, {
			position: "static",
			display: "flex",
			flexFlow: "column",
			width: "auto",
			height: "auto",
			margin: "0",
			paddingBlock: "0.25rem",
			paddingInline: "@navigation-menu.item.padding 0",
			overflow: "visible",
			background: "none",
		});
		selector(`${inPlace} > [data-slot="group"]`, {
			width: "auto",
		});

		// Until a script places it, and on Astro, CSS hangs it from the button that opened it, above or
		// below, where there's more room. It's no taller than that, and scrolls, in every place the
		// browser tries. If only the last one were, people would lose what they had scrolled to whenever
		// the browser tried them all again, as it does in the middle of a press on a link inside. A
		// browser without `position-area` shows it in the middle of the screen instead.
		const unplaced = ":popover-open:not([data-side])";
		selector(`${panel}${unplaced}, ${list}${unplaced}`, {
			"@supports (position-area: bottom)": {
				inset: "auto",
				marginInline: "0",
				maxHeight: "calc(100% - 1rem)",
				positionArea: "self-block-end span-self-inline-end",
				positionTryOrder: "most-block-size",
				positionTryFallbacks: "flip-block, flip-inline, flip-block flip-inline",
			},
		});

		// States. None of them takes any room, so nothing moves. Hover is only for a pointer that can,
		// so nothing looks stuck after a tap.
		selector(each(":hover"), {
			opacity: "1",
			textDecorationLine: "none",
			[HOVER]: {
				background: "@navigation-menu.hover.background",
			},
		});
		const linkVariant = pressable
			.map((target) => target.replace(root, `${root}.-variant-link`))
			.map((target) => `${target}:hover`)
			.join(", ");
		selector(linkVariant, {
			[HOVER]: {
				textDecorationLine: "underline",
				textUnderlineOffset: "0.25em",
			},
		});
		selector(each(":active"), {
			background: "@navigation-menu.active.background",
		});
		selector(each(":focus-visible"), {
			outline: `2px solid ${focusColor}`,
			outlineOffset: "2px",
		});
		// They only have focus after a press on their text, which needs no ring.
		selector(`${root} [popover]:focus-visible`, {
			outline: "none",
		});
		selector(`${trigger}[aria-expanded="true"] > svg`, {
			rotate: "180deg",
		});
		// Without a script, only the panel says it's open.
		selector(`${trigger}:has(+ [data-slot="panel"]:popover-open) > svg`, {
			rotate: "180deg",
		});

		// The current page and its section: a line under a name in the row, and beside one in a list. It's
		// a border, which forced colors keep.
		const mark = '[aria-current]:not([aria-current="false"])::after';
		const line = "@navigation-menu.current.thickness solid @navigation-menu.current.color";
		selector(`${list} ${mark}`, {
			content: '""',
			position: "absolute",
			insetInline: "@navigation-menu.item.padding",
			insetBlockEnd: "0",
			borderBlockEnd: line,
		});
		selector(`${list} [data-slot="links"] ${mark}, ${openList} [data-slot="item"] ${mark}`, {
			insetBlock: "0.375rem",
			insetInline: "0 auto",
			borderBlockEnd: "0",
			borderInlineStart: line,
		});

		// Where the list folds.
		for (const [name, width] of Object.entries(collapseWidths)) {
			const under = `@media (width < ${width})`;
			const folding = `${root}[data-collapse="${name}"]`;
			selector(`${folding} > [data-slot="toggle"]`, {
				[under]: { display: "block" },
			});
			selector(`${folding} > [data-slot="list"]:not(:popover-open)`, {
				[under]: { display: "none" },
			});
		}

		// Without a script, nothing closes what focus has left, and it could cover what has focus now, so
		// it's hidden until focus is back. `:focus-within` can't see focus inside an open popover, and
		// `:has(:focus)` can.
		const elsewhere = ":root:has(:focus-visible)";
		selector(
			`${elsewhere} ${list} > [data-slot="item"]:not(:has(:focus)) > [data-slot="panel"]${unplaced}, ${elsewhere} ${root}:not(:has(:focus)) > [data-slot="list"]${unplaced}`,
			{ display: "none" },
		);

		selector(root, {
			"@media (prefers-contrast: more)": {
				"--navigation-menu--panel--border-color": "currentColor",
				"--navigation-menu--description--color": "currentColor",
			},
		});
		// Forced colors drop the shadow and every background, so the edge takes a system color, and an
		// underline shows what's under the pointer.
		selector(`${root} [popover]:popover-open`, {
			[FORCED_COLORS]: { borderColor: "CanvasText" },
		});
		selector(each(":hover"), {
			[FORCED_COLORS]: { textDecorationLine: "underline" },
		});
		selector(each(":focus-visible"), {
			[FORCED_COLORS]: { outlineColor: "Highlight" },
		});
	},
);
