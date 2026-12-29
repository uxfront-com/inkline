import { createUseRecipe } from "@styleframe/theme";

const colors = ["light", "dark", "neutral"] as const;

/** Where the search folds behind its button. */
const NARROW = "@media (width < 640px)";
/**
 * Where a bar has room to stay. On a short screen, like a phone on its side or a laptop at 200% zoom, it
 * would take the room people read in, so it scrolls away there.
 */
const TALL = "@media (height >= 30rem)";
const HOVER = "@media (hover: hover)";
const FORCED_COLORS = "@media (forced-colors: active)";
/** How tall a bar that stays is, and some room under it. Two rows, until the script measures the bar. */
const BAR_HEIGHT = "var(--navbar--height, 7rem)";
const BAR_ROOM = "0.5rem";
/** What people type in. */
const FIELDS = "input, textarea, [contenteditable]";

/** Some of the text's own color, for where the theme has no gray. */
const mixed = (strength: number) => `color-mix(in srgb, currentColor ${strength}%, transparent)`;

/**
 * Navbar recipe: the bar at the top of a site, with its brand, its Navigation Menu, a search and a few
 * actions. Its one axis is `color` (`light`, `dark`, `neutral`).
 *
 * It goes on the root, and styles the parts `INavbar` renders inside by their `data-slot`: `brand`,
 * `navigation`, `search-toggle`, `search` and `actions`. A bar that stays has `data-position="sticky"`.
 * The look comes from the standard's `--navbar--…` tokens, set in `:where()` at zero specificity, so a
 * single class of yours that sets one wins.
 *
 * It has no shadow and no motion. The search is a popover, which folds behind its button under 640px.
 */
export const useNavbarRecipe = createUseRecipe(
	"navbar",
	{
		base: {},
		variants: {
			color: { light: {}, dark: {}, neutral: {} },
		},
		compoundVariants: colors.map((color) => ({ match: { color }, className: `-color-${color}` })),
		defaultVariants: {
			color: "neutral",
		},
	},
	(s) => {
		const { selector, variable } = s;

		// Projects that replace the default tokens may not define all of these, so each has another value
		// to fall back to.
		const defined = (name: string) => s.root.variables.some((v) => v.name === name);
		const theme = (name: string, fallback: string) => (defined(name) ? `@${name}` : fallback);
		const focusColor = theme("color.focus", theme("color.primary", "currentColor"));

		const onLight = {
			background: theme("color.white", "Canvas"),
			borderColor: theme("color.gray-200", mixed(20)),
			searchToggleHoverBackground: theme("color.gray-100", mixed(8)),
		};
		const onDark = {
			background: theme("color.gray-900", "Canvas"),
			color: theme("color.gray-100", "currentColor"),
			borderColor: theme("color.gray-700", mixed(20)),
			searchToggleHoverBackground: theme("color.gray-800", mixed(8)),
		};
		const defaults = {
			...onLight,
			color: theme("color.text", "currentColor"),
			minHeight: "3.5rem",
			paddingBlock: "0.5rem",
			paddingInline: "1rem",
			gap: "0.5rem 1rem",
			maxWidth: "80rem",
			zIndex: "100",
			searchMinWidth: "10rem",
			searchMaxWidth: "24rem",
			searchToggleSize: "2.25rem",
			searchToggleRadius: theme("border-radius.md", "0.375rem"),
			searchToggleIconSize: "1rem",
		};
		type Token = keyof typeof defaults;
		const names: Record<Token, string> = {
			background: "background",
			color: "color",
			borderColor: "border-color",
			minHeight: "min-height",
			paddingBlock: "padding-block",
			paddingInline: "padding-inline",
			gap: "gap",
			maxWidth: "max-width",
			zIndex: "z-index",
			searchMinWidth: "search.min-width",
			searchMaxWidth: "search.max-width",
			searchToggleSize: "search-toggle.size",
			searchToggleRadius: "search-toggle.radius",
			searchToggleIconSize: "search-toggle.icon.size",
			searchToggleHoverBackground: "search-toggle.hover.background",
		};
		const tokens = Object.fromEntries(
			Object.entries(names).map(([token, name]) => [
				token,
				variable(`navbar.${name}`, defaults[token as Token], { default: true }),
			]),
		) as Record<Token, ReturnType<typeof variable>>;
		/** Sets tokens on every element `target` matches, at zero specificity. */
		const set = (target: string, values: Partial<Record<Token, string>>) =>
			selector(`:where(${target})`, ({ variable }) => {
				for (const [token, value] of Object.entries(values)) {
					variable(tokens[token as Token], value);
				}
			});

		const root = ".navbar";
		// `neutral` is the default, and follows the theme.
		set(root, defaults);
		set(`:is(.dark-theme, [data-theme="dark"]) ${root}`, onDark);
		set(`${root}.-color-light`, { ...onLight, color: theme("color.gray-900", "currentColor") });
		set(`${root}.-color-dark`, onDark);
		selector(`:where(${root})`, {
			[NARROW]: { "--navbar--gap": "0.5rem" },
		});
		// These are one background in every theme, so the browser's own controls follow it too.
		selector(`${root}.-color-light`, { colorScheme: "light" });
		selector(`${root}.-color-dark`, { colorScheme: "dark" });

		const brand = `${root} > [data-slot="brand"]`;
		const searchToggle = `${root} > [data-slot="search-toggle"]`;
		const search = `${root} > [data-slot="search"]`;
		const actions = `${root} > [data-slot="actions"]`;

		// The background goes on to the edges of the screen, and the content stops at `max-width`.
		selector(root, {
			boxSizing: "border-box",
			display: "flex",
			flexWrap: "wrap",
			alignItems: "center",
			gap: "@navbar.gap",
			minHeight: "@navbar.min-height",
			paddingBlock: "@navbar.padding-block",
			paddingInline: "max(@navbar.padding-inline, (100% - @navbar.max-width) / 2)",
			borderBlockEnd: "1px solid @navbar.border-color",
			background: "@navbar.background",
			color: "@navbar.color",
			// Styleframe's global preset colors a plain link from these two, and its color is too faint on a
			// dark bar. The Link sets its own.
			"--link--color": "currentColor",
			"--link--hover--color": "currentColor",
			// The open search hangs from the bar. With the scope, two bars on a page each get their own.
			anchorName: "--navbar",
			anchorScope: "--navbar",
		});
		// No `overflow` anywhere, which would cut off a focus ring.
		selector(`${root} > *`, {
			minWidth: "0",
			maxWidth: "100%",
		});

		selector(`${brand} a`, {
			display: "inline-flex",
			alignItems: "center",
			gap: "0.5rem",
			minWidth: "1.5rem",
			minHeight: "1.5rem",
			borderRadius: theme("border-radius.sm", "0.125rem"),
			color: "inherit",
			fontWeight: theme("font-weight.semibold", "600"),
			textDecorationLine: "none",
			opacity: "1",
			overflowWrap: "anywhere",
		});

		// In the bar, with nothing of the browser's own look for a popover. One that isn't open is an
		// element like any other once it has a display.
		selector(search, {
			position: "static",
			flex: "1 1 @navbar.search.min-width",
			display: "block",
			boxSizing: "border-box",
			width: "auto",
			height: "auto",
			maxWidth: "@navbar.search.max-width",
			margin: "0",
			marginInlineStart: "auto",
			padding: "0",
			border: "0",
			overflow: "visible",
			background: "none",
			color: "inherit",
		});
		selector(searchToggle, {
			display: "none",
			marginInlineStart: "auto",
		});
		// A plain button, at zero specificity, so a button of your own keeps its look.
		const plainButton = `:where(${searchToggle} button)`;
		selector(plainButton, {
			display: "flex",
			alignItems: "center",
			justifyContent: "center",
			width: "@navbar.search-toggle.size",
			height: "@navbar.search-toggle.size",
			margin: "0",
			padding: "0",
			border: "0",
			borderRadius: "@navbar.search-toggle.radius",
			background: "none",
			color: "inherit",
			cursor: "pointer",
		});
		selector(`:where(${searchToggle} button > svg)`, {
			width: "@navbar.search-toggle.icon.size",
			height: "@navbar.search-toggle.icon.size",
		});
		selector(`:where(${searchToggle} button:hover)`, {
			[HOVER]: { background: "@navbar.search-toggle.hover.background" },
		});
		// A ghost button has no background of its own at rest, so its text takes the bar's color, like
		// Menu's. The button's own `light` and `dark` are for the opposite background.
		selector(`${searchToggle} button[data-variant="ghost"]`, {
			color: "inherit",
		});

		// A plain link is as large as the Navigation Menu's links beside it.
		selector(actions, {
			fontSize: theme("font-size.sm", "0.875rem"),
			display: "flex",
			flexWrap: "wrap",
			alignItems: "center",
			gap: "0.5rem",
			marginInlineStart: "auto",
		});
		// At that size, a link's own line is a hair under the smallest target.
		selector(`${actions} a`, {
			alignContent: "center",
			minWidth: "1.5rem",
			minHeight: "1.5rem",
		});
		// The search has already taken the room before them.
		selector(`${search} ~ [data-slot="actions"]`, {
			marginInlineStart: "0",
		});

		selector(searchToggle, {
			[NARROW]: { display: "block" },
		});
		selector(`${search}:not(:popover-open)`, {
			[NARROW]: { display: "none" },
		});
		// A slot can have nothing in it for now, like a button that waits for a condition, and then its part
		// takes no room. An empty search has no button either.
		selector(`${root} > :empty, ${searchToggle}:has(+ [data-slot="search"]:empty)`, {
			display: "none",
		});
		// Open, it's a row under the bar, as wide as the bar and under all of its rows. A browser without
		// `position-area` shows it at the top of the screen.
		selector(`${search}:popover-open`, {
			position: "fixed",
			inset: "0 0 auto",
			maxWidth: "none",
			padding: "@navbar.padding-block @navbar.padding-inline",
			borderBlockEnd: "1px solid @navbar.border-color",
			background: "@navbar.background",
			color: "@navbar.color",
			"@supports (position-area: bottom)": {
				inset: "auto",
				width: "100%",
				positionAnchor: "--navbar",
				positionArea: "block-end center",
			},
		});
		// Without a script, nothing closes the search as focus moves on, so it's hidden until focus is back
		// in the bar. `:focus-within` can't see focus inside an open popover, and `:has(:focus)` can.
		selector(
			`:root:has(:focus-visible) ${root}:not(:has(:focus)) > [data-slot="search"]:popover-open`,
			{ display: "none" },
		);

		selector(`${brand} a:focus-visible, ${plainButton}:focus-visible`, {
			outline: `2px solid ${focusColor}`,
			outlineOffset: "2px",
		});

		// A bar that stays.
		const sticky = `${root}[data-position="sticky"]`;
		selector(sticky, {
			[TALL]: {
				position: "sticky",
				insetBlockStart: "0",
				zIndex: "@navbar.z-index",
			},
		});
		// The browser scrolls whatever takes focus, and the heading of a link, clear of the bar.
		selector(`:root:has(${sticky})`, {
			[TALL]: { scrollPaddingTop: `calc(${BAR_HEIGHT} + ${BAR_ROOM})` },
		});
		// The padding covers the bar too, so focus in it would scroll the page, in Chrome and Safari. What
		// can take focus in the bar takes the padding back, all but the fields below. An open list or menu
		// in one of the parts scrolls on its own, so it keeps its place, and so does what's in it.
		const opened = `${root} > * :popover-open`;
		selector(
			`${sticky} :is(a, button, select, summary, [tabindex]):not(${FIELDS}, ${opened}, ${opened} *)`,
			{
				[TALL]: { scrollMarginTop: `calc(-1 * ${BAR_HEIGHT} - ${BAR_ROOM})` },
			},
		);
		// Those browsers ignore that margin on a text field, for focus and for typing, so the padding goes
		// while a field has focus. Safari scrolls for a checkbox or a date that has both rules, so no field
		// has the margin. On a date's own calendar button, only `:focus-within` matches.
		selector(`:root:has(${sticky} :is(${FIELDS}):focus-within)`, {
			[TALL]: { scrollPaddingTop: "0" },
		});

		selector(root, {
			"@media (prefers-contrast: more)": { "--navbar--border-color": "currentColor" },
		});
		// Forced colors drop the hover background, so a line shows what's under the pointer.
		selector(`${searchToggle} button:hover`, {
			[FORCED_COLORS]: { outline: "1px solid CanvasText" },
		});
		selector(`${brand} a:focus-visible, ${searchToggle} button:focus-visible`, {
			[FORCED_COLORS]: { outline: "2px solid Highlight" },
		});
	},
);
