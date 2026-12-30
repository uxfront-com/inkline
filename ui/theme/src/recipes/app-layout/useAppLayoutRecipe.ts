import { createUseRecipe } from "@styleframe/theme";

/**
 * Where the frame is one column. It's the width where the Sidebar moves to its Drawer
 * (`styleSidebarNav.ts`), so the sidebar's part holds only its bar there.
 */
const WIDE = "(width >= 48rem)";
const SMALL = "@media (width < 48rem)";
/**
 * Where a part has room to stay, as the Navbar has it. On a short screen, like a phone on its side or a
 * laptop at 400% zoom, it would take the room people read in, so the page scrolls and nothing stays.
 */
const TALL = "(height >= 30rem)";
const FORCED_COLORS = "@media (forced-colors: active)";

/** The screen's own edges, which are physical in every direction of text. */
const SAFE_TOP = "env(safe-area-inset-top, 0px)";
const SAFE_BOTTOM = "env(safe-area-inset-bottom, 0px)";

/**
 * App Layout recipe: the frame around every page of an app. It has no axis, no shadow and no motion.
 *
 * It goes on the root, and places the parts `IAppLayout` renders inside by their `data-slot`: `skip-link`,
 * `header`, `sidebar`, `main`, `aside` and `footer`. The root says what scrolls with `data-scroll`, and
 * where the footer goes with `data-footer`. The header's part stays while the `<header>` in it has
 * `data-position="sticky"`, which the Navbar renders.
 *
 * The look comes from the standard's `--app-layout--…` tokens, set in `:where()` at zero specificity, so
 * a single class of yours that sets one wins.
 */
export const useAppLayoutRecipe = createUseRecipe(
	"app-layout",
	{
		base: {},
		variants: {},
	},
	(s) => {
		const { selector, variable } = s;

		// Projects that replace the default tokens may not define all of these, so each has another value
		// to fall back to.
		const defined = (name: string) => s.root.variables.some((v) => v.name === name);
		const theme = (name: string, fallback: string) => (defined(name) ? `@${name}` : fallback);

		const defaults = {
			// As tall as the screen, toolbars and all. A frame in a box sets the box's height.
			height: "100dvh",
			// The Navbar measures itself while it stays. A header of your own sets this one.
			headerHeight: "var(--navbar--height, 3.5rem)",
			headerZIndex: "100",
			asideWidth: "18rem",
			// It divides two parts, so it has 3:1 against the page.
			asideBorderColor: "color-mix(in srgb, currentColor 55%, transparent)",
			skipLinkBackground: theme("color.text", "CanvasText"),
			skipLinkColor: theme("color.text-inverted", "Canvas"),
			focusColor: theme("color.focus", theme("color.primary", "currentColor")),
		};
		type Token = keyof typeof defaults;
		const names: Record<Token, string> = {
			height: "height",
			headerHeight: "header.height",
			headerZIndex: "header.z-index",
			asideWidth: "aside.width",
			asideBorderColor: "aside.border-color",
			skipLinkBackground: "skip-link.background",
			skipLinkColor: "skip-link.color",
			focusColor: "focus.color",
		};
		const tokens = Object.fromEntries(
			Object.entries(names).map(([token, name]) => [
				token,
				variable(`app-layout.${name}`, defaults[token as Token], { default: true }),
			]),
		) as Record<Token, ReturnType<typeof variable>>;

		const root = ".app-layout";
		selector(`:where(${root})`, ({ variable }) => {
			for (const [token, value] of Object.entries(defaults)) {
				variable(tokens[token as Token], value);
			}
		});

		const part = (slot: string) => `${root} > [data-slot="${slot}"]`;
		const page = `${root}[data-scroll="page"]`;
		const content = `${root}[data-scroll="content"]`;
		/** A page that scrolls, with the footer under the content or across the bottom. */
		const under = `${root}:not([data-footer="frame"])[data-scroll="page"]`;
		const across = `${page}[data-footer="frame"]`;
		const SIDES = ':is([data-slot="sidebar"], [data-slot="aside"])';
		/** A header that stays, which the side parts start under. */
		const STAYS = ':has(> [data-slot="header"] [data-position="sticky"])';
		/**
		 * The one element in a side part. Angular puts a host element with no box of its own around each
		 * component, so the Sidebar's `<nav>` is reached through its one host, or through the styled one's
		 * two.
		 */
		const only = (frame: string) =>
			[
				`${frame} > ${SIDES} > :only-child`,
				`${frame} > [data-slot="sidebar"] > :only-child > nav:only-child`,
				`${frame} > [data-slot="sidebar"] > :only-child > :only-child > nav:only-child`,
			].join(", ");

		// The parts are placed in the order they have in the code. The sidebar's column is as wide as what's
		// in it, so a Sidebar the server drew folded has its width on the first paint.
		selector(root, {
			position: "relative",
			boxSizing: "border-box",
			display: "grid",
			gridTemplate: `"header header header" auto "sidebar main aside" 1fr "footer footer footer" auto / auto minmax(0, 1fr) auto`,
			minHeight: "@app-layout.height",
			// With `viewport-fit=cover`, nothing sits under a notch or the home indicator.
			padding: `${SAFE_TOP} env(safe-area-inset-right, 0px) ${SAFE_BOTTOM} env(safe-area-inset-left, 0px)`,
			[SMALL]: {
				gridTemplate: `"header" auto "sidebar" auto "main" 1fr "aside" auto "footer" auto / minmax(0, 1fr)`,
			},
		});
		selector(part("header"), { gridArea: "header" });
		// As tall as what's in it, so nothing in it has room to stay on a short screen.
		selector(part("sidebar"), { gridArea: "sidebar", alignSelf: "start" });
		// It can get narrower than what's in it, and a long word wraps before it widens the page.
		selector(part("main"), { gridArea: "main", minWidth: "0", overflowWrap: "break-word" });
		// A border, since forced colors keep borders and drop shadows.
		selector(part("aside"), {
			gridArea: "aside",
			boxSizing: "border-box",
			width: "@app-layout.aside.width",
			overflowWrap: "break-word",
			borderInlineStart: "1px solid @app-layout.aside.border-color",
			[SMALL]: {
				width: "auto",
				borderInlineStart: "0",
				borderBlockStart: "1px solid @app-layout.aside.border-color",
			},
		});
		selector(part("footer"), { gridArea: "footer" });
		// A slot can have nothing in it for now, like a panel that waits for a condition. Its part then
		// takes no column, and puts no empty landmark in the page.
		selector(`${root} > :is([data-slot="header"], ${SIDES}, [data-slot="footer"]):empty`, {
			display: "none",
		});

		// The skip link shows while it has focus, or while people press it.
		selector(part("skip-link"), {
			position: "absolute",
			insetBlockStart: `calc(${SAFE_TOP} + 0.5rem)`,
			insetInlineStart: "0.5rem",
			zIndex: "calc(@app-layout.header.z-index + 1)",
			padding: "0.5rem 0.75rem",
			// Forced colors draw this border, so the link has an edge there too.
			border: "1px solid transparent",
			borderRadius: theme("border-radius.md", "0.375rem"),
			background: "@app-layout.skip-link.background",
			color: "@app-layout.skip-link.color",
			fontWeight: theme("font-weight.semibold", "600"),
			textDecorationLine: "none",
			opacity: "1",
		});
		selector(`${part("skip-link")}:not(:focus, :active)`, {
			width: "1px",
			height: "1px",
			padding: "0",
			border: "0",
			overflow: "hidden",
			clipPath: "inset(50%)",
			whiteSpace: "nowrap",
		});
		selector(`${part("skip-link")}:focus-visible, ${part("main")}:focus-visible`, {
			outline: "2px solid @app-layout.focus.color",
			outlineOffset: "2px",
			[FORCED_COLORS]: { outlineColor: "Highlight" },
		});
		// Inside, where the region's own edge doesn't clip it.
		selector(`${part("main")}:focus-visible`, { outlineOffset: "-2px" });
		// After the skip link, a ring around the whole page would say nothing. Its start is in view.
		selector(`${part("main")}[tabindex="-1"]`, { outline: "none" });

		// The part stays, and not the bar in it: `sticky` ends where its parent does, and the bar's parent
		// is this part, which is only as tall as the bar.
		selector(`${page} > [data-slot="header"]:has([data-position="sticky"])`, {
			[`@media ${TALL}`]: {
				position: "sticky",
				insetBlockStart: SAFE_TOP,
				zIndex: "@app-layout.header.z-index",
			},
		});
		// A frame as tall as the screen, where the content scrolls and the rest is always in view.
		selector(content, {
			[`@media ${TALL}`]: { height: "@app-layout.height" },
			// On a small screen the end panel takes two fifths of it at most.
			[`@media (width < 48rem) and ${TALL}`]: {
				gridTemplateRows: "auto auto minmax(0, 1fr) fit-content(40%) auto",
			},
		});
		selector(`${content} > :is(${SIDES}, [data-slot="main"])`, {
			[`@media ${TALL}`]: { alignSelf: "stretch", overflowY: "auto" },
		});

		// Beside a page that scrolls, the footer is in the content's column, at the end of the page. A side
		// part that stays is as tall as the screen, so a footer across the bottom would end up under it.
		selector(page, {
			[`@media ${WIDE}`]: {
				gridTemplateAreas: `"header header header" "sidebar main aside" "sidebar footer aside"`,
			},
		});
		// Or across the bottom, as wide as the frame, when the app asks for it.
		selector(across, {
			[`@media ${WIDE}`]: {
				gridTemplateAreas: `"header header header" "sidebar main aside" "footer footer footer"`,
			},
		});

		// The side parts stay beside a page that scrolls, each no taller than the room it has, so its last
		// item is in reach. Under a footer across the bottom, the part can't be what stays: a `sticky` grid
		// item stays inside the whole grid, and the footer is in the grid. So the one element in the part
		// stays, inside a part that ends where its row does.
		const BESIDE = `@media ${WIDE} and ${TALL}`;
		const room = (taken: string) =>
			`calc(@app-layout.height - ${taken}${SAFE_TOP} - ${SAFE_BOTTOM})`;
		selector(`${under} > ${SIDES}, ${only(across)}`, {
			[BESIDE]: {
				position: "sticky",
				insetBlockStart: SAFE_TOP,
				height: room(""),
				overflowY: "auto",
			},
		});
		selector(`${under} > ${SIDES}`, {
			[BESIDE]: { alignSelf: "start" },
		});
		// A header that scrolls away takes its room with it.
		selector(`${under}${STAYS} > ${SIDES}, ${only(`${across}${STAYS}`)}`, {
			[BESIDE]: {
				insetBlockStart: `calc(${SAFE_TOP} + @app-layout.header.height)`,
				height: room("@app-layout.header.height - "),
			},
		});
		// A side part under a footer across the bottom is as tall as its row, so it ends at the footer.
		selector(`${across} > ${SIDES}`, {
			[BESIDE]: { alignSelf: "stretch" },
		});
		// With one element in it, it adds nothing to the row's height, so a short page stays as tall as the
		// screen. It's a column, so text beside the element takes its room first. A part with two elements,
		// or none, is as tall as what's in it, and the page grows with it.
		selector(`${across} > ${SIDES}:has(> :only-child)`, {
			[BESIDE]: {
				display: "flex",
				flexDirection: "column",
				height: "0",
				minHeight: "100%",
			},
		});
		// The element shrinks to the room the part still has, so it never ends past the part. Its padding is
		// inside its height, so it's never taller than the room under the header.
		selector(only(across), {
			[BESIDE]: {
				boxSizing: "border-box",
				flex: "0 1 auto",
				minHeight: "0",
				maxHeight: "none",
			},
		});

		selector(root, {
			"@media (prefers-contrast: more)": { "--app-layout--aside--border-color": "currentColor" },
		});
	},
);
