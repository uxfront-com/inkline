import type { Styleframe } from "@styleframe/core";

/**
 * What `ISidebar` renders as its root, which always has its `color` in `data-color`. Everything here is scoped
 * to it, so markup of your own that wears the recipe keeps its look, on a `<nav>` too. `:where()` leaves the
 * attribute out of the specificity.
 */
export const NAV = "nav.sidebar:where([data-color])";

/** Where the panel gives way to a bar with a "Menu" button. The component asks whether the bar shows. */
const SMALL = "@media (width < 48rem)";
/** The bar's button needs a script. Without one, the panel stays in the page. */
const SMALL_WITH_SCRIPT = "@media (width < 48rem) and (scripting: enabled)";
/** The rail is only for a wide screen, and only where a script can open it again. */
const RAIL = "@media (width >= 48rem) and (scripting: enabled)";
const NO_SCRIPT = "@media (scripting: none)";
const HOVER = "@media (hover: hover)";
const MOTION = "@media (prefers-reduced-motion: no-preference)";
const MORE_CONTRAST = "@media (prefers-contrast: more)";
const FORCED_COLORS = "@media (forced-colors: active)";

// Tokens are read as CSS variables here, since a `@token` a theme leaves out fails the whole build, and people
// who only use the recipes never needed these.
const MOVE = "var(--duration--normal) var(--easing--ease-out)";
/** The strongest text of each color, for a row under the pointer. */
const HOVERED = {
	light: "var(--color--gray-900)",
	dark: "var(--color--white)",
	neutral: "var(--color--text)",
} as const;

/** Out of sight, and still in the name: `display: none` would take the name away too. */
const VISUALLY_HIDDEN = {
	position: "absolute",
	width: "1px",
	height: "1px",
	minWidth: "0",
	padding: "0",
	overflow: "hidden",
	clipPath: "inset(50%)",
	whiteSpace: "nowrap",
} as const;

/** The panel's own text color, thinned. The parts have no color axis, and a panel can be `dark` on a light page. */
const tint = (percent: number) => `color-mix(in srgb, currentColor ${percent}%, transparent)`;

/**
 * Styles the parts `ISidebar` renders by their `data-slot`: the bar, the panel with its header, lists and
 * footer, and the panel again inside the Drawer. Only this stylesheet decides what shows at a width, so the
 * server's markup is right at every width and nothing flashes as the script loads.
 *
 * Two parts are never matched as a child of the `<nav>`, the panel and the tooltips, since Angular puts a
 * host element around each component.
 */
export function styleSidebarNav({ selector }: Styleframe): void {
	// It fills its parent, and is never taller than the screen, so the list scrolls between the header and
	// the footer, and the sidebar stays put beside a long page. Its one edge is a border, which forced
	// colors keep.
	selector(NAV, {
		boxSizing: "border-box",
		position: "sticky",
		insetBlockStart: "0",
		maxHeight: "100dvh",
		overflow: "clip",
		borderBlockWidth: "0",
		borderInlineStartWidth: "0",
		[MOTION]: { transition: `width ${MOVE}` },
		[SMALL]: {
			position: "static",
			width: "auto",
			height: "auto",
			maxHeight: "none",
			borderInlineEndWidth: "0",
			borderBlockEndWidth: "var(--border-width--thin)",
		},
		// Important, since the color compounds' border classes would win in the dark theme.
		[MORE_CONTRAST]: { borderColor: "currentColor !important" },
	});

	const bar = `${NAV} > [data-slot="bar"]`;
	selector(bar, {
		display: "none",
		[SMALL_WITH_SCRIPT]: {
			display: "flex",
			alignItems: "center",
			gap: "calc(var(--spacing) * 0.5)",
			padding: "calc(var(--spacing) * 0.5)",
		},
	});

	const panel = `${NAV} [data-slot="panel"]`;
	selector(panel, {
		display: "flex",
		flexDirection: "column",
		boxSizing: "border-box",
		height: "100%",
		minHeight: "0",
		// On a very short screen, all of it scrolls.
		overflowY: "auto",
		// It keeps its width as the sidebar unfolds around it, so no name wraps on the way.
		[RAIL]: { width: "calc(@sidebar.width - 1px)" },
	});
	selector(`${NAV}[data-drawer] [data-slot="panel"]:not(dialog *)`, {
		[SMALL_WITH_SCRIPT]: { display: "none" },
	});
	selector(`${panel} > [data-slot="header"]`, { flexWrap: "wrap" });
	selector(`${panel} > [data-slot="content"]`, {
		flex: "1 1 auto",
		minHeight: "6rem",
		// The focus ring is outside the item, so the list stops scrolling before it's cut off.
		scrollPaddingBlock: "calc(var(--spacing) * 0.5)",
	});
	// The slots are always filled, so an empty one leaves its holder behind.
	selector(
		`${panel} :is([data-slot="header"], [data-slot="footer"], [data-slot="icon"], [data-slot="action"]):empty`,
		{ display: "none" },
	);

	// Lists
	selector(`${panel} [data-slot="heading"]`, {
		margin: "0",
		whiteSpace: "normal",
		overflowWrap: "anywhere",
		[MORE_CONTRAST]: { color: "currentColor" },
	});
	selector(`${panel} [data-slot="item"]`, {
		position: "relative",
		display: "flex",
		alignItems: "center",
		gap: "calc(var(--spacing) * 0.25)",
		minWidth: "0",
	});
	const row = `${panel} :is([data-slot="link"], [data-slot="trigger"])`;
	selector(`${panel} :is([data-slot="link"], [data-slot="group"])`, {
		flex: "1 1 0",
		minWidth: "0",
	});
	// A long name wraps, and never widens the panel.
	selector(row, { boxSizing: "border-box", minHeight: "1.5rem", whiteSpace: "normal" });
	// Styleframe's global `a:hover` gives every link a color and an underline, for a page's own background.
	// That color can't be read on a `dark` sidebar, and it wins over the recipe's, so each row gets one here.
	for (const [color, text] of Object.entries(HOVERED)) {
		selector(row.replace("[data-color]", `[data-color="${color}"]`), {
			[HOVER]: { "&:hover": { color: text, textDecoration: "none" } },
		});
	}
	selector(`${row} > [data-slot="label"]`, {
		flex: "1 1 0",
		minWidth: "0",
		overflowWrap: "anywhere",
	});
	selector(`${panel} [data-slot="sublist"]`, { borderInlineStartColor: tint(20) });

	const icons = `${NAV} :is([data-slot="icon"], [data-slot="open"], [data-slot="toggle"]) svg, ${panel} [data-slot="chevron"]`;
	selector(`${panel} [data-slot="icon"]`, { display: "inline-flex", flexShrink: "0" });
	selector(icons, { flexShrink: "0", width: "1.25em", height: "1.25em" });

	// In the row and not over it, so a badge and an action never cover the name, or each other.
	selector(`${panel} :is([data-slot="badge"], [data-slot="action"])`, {
		position: "static",
		transform: "none",
	});
	selector(`${panel} [data-slot="badge-label"]`, VISUALLY_HIDDEN);
	selector(`${NAV} [data-slot="action"]`, {
		width: "auto",
		height: "auto",
		minWidth: "1.5rem",
		minHeight: "1.5rem",
		color: "inherit",
		"&:hover": { color: "inherit", background: "transparent" },
	});
	// A plain `<button>` in the action gets a look. With so little specificity, any class of its own wins.
	const actionButton = `:where(${NAV} [data-slot="action"]) button`;
	selector(actionButton, {
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		boxSizing: "border-box",
		minWidth: "1.75rem",
		minHeight: "1.75rem",
		margin: "0",
		border: "0",
		borderRadius: "var(--border-radius--sm)",
		padding: "0",
		background: "transparent",
		color: "inherit",
		font: "inherit",
		cursor: "pointer",
		[HOVER]: { "&:hover": { background: tint(10) } },
	});

	// A group's `<summary>` looks like a link, with an arrow in place of the browser's marker.
	selector(`${panel} [data-slot="trigger"]`, { listStyle: "none" });
	selector(`${panel} [data-slot="trigger"]::-webkit-details-marker`, { display: "none" });
	const arrow = `${panel} [data-slot="chevron"]`;
	selector(arrow, {
		marginInlineStart: "auto",
		[MOTION]: { transition: `rotate ${MOVE}` },
	});
	selector(`${panel} [data-slot="group"][open] > [data-slot="trigger"] > [data-slot="chevron"]`, {
		rotate: "180deg",
	});

	// The fold button and "Menu". Without a color of their own, a button's is the browser's black.
	const buttons = `${NAV} :is([data-slot="open"], [data-slot="toggle"])`;
	selector(buttons, {
		display: "inline-flex",
		flexShrink: "0",
		alignItems: "center",
		justifyContent: "center",
		boxSizing: "border-box",
		width: "2rem",
		maxWidth: "100%",
		height: "2rem",
		margin: "0",
		border: "0",
		borderRadius: "var(--border-radius--md)",
		padding: "0",
		background: "transparent",
		color: "inherit",
		font: "inherit",
		cursor: "pointer",
		[HOVER]: { "&:hover": { background: tint(10) } },
	});
	const toggle = `${NAV} [data-slot="toggle"]`;
	selector(toggle, { [SMALL]: { display: "none" }, [NO_SCRIPT]: { display: "none" } });
	// The picture of the panel is on the side the panel is on.
	selector(`${toggle}:dir(rtl) svg`, { scale: "-1 1" });
	// A finger gets 44 pixels.
	selector(`${NAV} [data-slot="open"]`, { width: "2.75rem", height: "2.75rem" });

	const ring = {
		outline: "2px solid var(--color--primary)",
		outlineOffset: "2px",
		[FORCED_COLORS]: { outlineColor: "Highlight" },
	};
	selector(`${buttons}:focus-visible`, ring);
	selector(`${actionButton}:focus-visible`, ring);
	selector(`${row}:focus-visible`, { [FORCED_COLORS]: { outlineColor: "Highlight" } });

	// The rail. While a group of the Sidebar's own is open there's no rail, so one that people open before
	// the script runs has room for its links. A `<details>` of the app's, in the header, doesn't count.
	const rail = `${NAV}[data-collapsed]:not(:has([data-slot="group"][open]))`;
	selector(rail, { [RAIL]: { width: "@sidebar.width-icon" } });
	selector(`${rail} [data-slot="panel"]`, { [RAIL]: { width: "auto" } });
	selector(`${rail} [data-slot="panel"] > :is([data-slot="header"], [data-slot="footer"])`, {
		[RAIL]: {
			flexDirection: "column",
			alignItems: "center",
			paddingInline: "calc(var(--spacing) * 0.5)",
		},
	});
	selector(
		`${rail} [data-slot="panel"] :is([data-slot="label"], [data-slot="badge"], [data-slot="heading"])`,
		{
			[RAIL]: VISUALLY_HIDDEN,
		},
	);
	// It hides an action and the component never removes it, so focus can still be moved from there.
	selector(`${rail} [data-slot="panel"] :is([data-slot="action"], [data-slot="chevron"])`, {
		[RAIL]: { display: "none" },
	});
	selector(
		`${rail} [data-slot="panel"] [data-slot="trigger"], ${rail} [data-slot="panel"] [data-slot="link"]`,
		{
			[RAIL]: { justifyContent: "center", gap: "0", paddingInline: "0" },
		},
	);

	// In the Drawer, its body scrolls in place of the list, and has the padding.
	const drawn = `${NAV} dialog [data-slot="panel"]`;
	selector(drawn, { width: "auto", height: "auto", overflow: "visible" });
	selector(`${drawn} > *`, { paddingInline: "0" });
	selector(`${drawn} > [data-slot="content"]`, { minHeight: "0", overflow: "visible" });
	// The page reads a small screen from here too, so the panel in it is as tall as its links.
	selector(`${NAV}:not([data-drawer]) [data-slot="panel"]`, { [SMALL]: { height: "auto" } });
}
