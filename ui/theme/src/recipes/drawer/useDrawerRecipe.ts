import { createUseRecipe } from "@styleframe/theme";
import type { RecipeConfig } from "@styleframe/theme";

import {
	backdropColor,
	overlaySurfaceCompoundVariants,
	styleOverlayParts,
} from "../dialog/createOverlayRecipes";

/** Panel width per size for the horizontal (left/right, start/end) drawers. */
const sideWidths = { sm: "16rem", md: "20rem", lg: "28rem" } as const;

/**
 * `side × size` compound variants set the width of the horizontal (left/right,
 * start/end) drawers. Top/bottom drawers are sized by their content (height: auto, capped
 * at the viewport), so they get no fixed dimension here. Generated to keep the
 * entries DRY.
 */
const sideSizeCompoundVariants: NonNullable<RecipeConfig["compoundVariants"]> = (
	["left", "right", "start", "end"] as const
).flatMap((side) =>
	Object.entries(sideWidths).map(([size, value]) => ({
		match: { side, size },
		css: { width: value },
	})),
);

/** What a phone's notch, rounded corners and home indicator cover at each edge. It's 0 elsewhere. */
const safeArea = {
	top: "env(safe-area-inset-top, 0px)",
	bottom: "env(safe-area-inset-bottom, 0px)",
	left: "env(safe-area-inset-left, 0px)",
	right: "env(safe-area-inset-right, 0px)",
} as const;

/**
 * `env()` has no logical form, and one side of a phone has the notch, so a drawer at the start or the
 * end clears the larger of the two, which is right in both reading directions.
 */
const safeInline = `max(${safeArea.left}, ${safeArea.right})`;

/** The width of a component's drawer at the start or the end, never wider than the screen. */
const panelWidth = "min(var(--drawer--width), 100%)";

/** Where a drawer at the start or the end waits while it's closed, just outside its edge. */
const outside = `calc(-1 * ${panelWidth})`;

/** What slides, in and out: the panel, and how long the browser keeps it on top meanwhile. */
const slide = ["translate", "inset-inline-start", "inset-inline-end", "display", "overlay"]
	.map((property) => `${property} @duration.normal @easing.ease-out`)
	.join(", ");

const motion = "@media (prefers-reduced-motion: no-preference)";

/**
 * Drawer container recipe — an edge-anchored, slide-out overlay panel
 * (a Modal anchored to a screen edge). Supports color (light, dark, neutral),
 * variant, size, and `side` (left, right, top, bottom, start, end) axes. `start`
 * and `end` follow the reading direction, and `left` and `right` don't.
 *
 * Positioning: the panel is `position: fixed` and anchors to one edge. Each
 * `side` pins the panel to that edge, caps its cross-axis at the viewport, and
 * raises the single border edge that faces the content; the shared surface
 * compounds then paint that edge.
 *
 * Sizing: left/right and start/end drawers span the full viewport height and take their width
 * from `size`; top/bottom drawers span the full width and take their height
 * from their content (capped at `100vh`). In every case the body fills the
 * space between the header and footer and scrolls when its content overflows,
 * while the header and footer keep their natural height (see the setup callback).
 *
 * On markup of your own, the recipe is static: the consumer owns the open/close
 * slide transition, focus trap, and `Esc` handling.
 *
 * On a native `<dialog>`, which is what `IDrawer` renders, it does what the Dialog
 * recipe does: it's hidden until it's open, dims the page and holds it still, and
 * styles the parts inside by `data-slot`. With `data-side` it also slides in from
 * its edge, unless people ask for less motion, and keeps its content clear of a
 * phone's notch and home indicator. None of that applies to any other element.
 */
export const useDrawerRecipe = createUseRecipe(
	"drawer",
	{
		base: {
			position: "fixed",
			zIndex: "1000",
			display: "flex",
			flexDirection: "column",
			overflow: "hidden",
			boxShadow: "@box-shadow.lg",
			lineHeight: "@line-height.normal",
			borderStyle: "@border-style.solid",
			borderColor: "transparent",
			borderWidth: "0",
		},
		variants: {
			color: {
				light: {},
				dark: {},
				neutral: {},
			},
			variant: {
				solid: {},
				soft: {},
				subtle: {},
			},
			size: {
				sm: {},
				md: {},
				lg: {},
			},
			side: {
				left: {
					top: "0",
					bottom: "0",
					left: "0",
					maxWidth: "100vw",
					borderRightWidth: "@border-width.thin",
				},
				right: {
					top: "0",
					bottom: "0",
					right: "0",
					maxWidth: "100vw",
					borderLeftWidth: "@border-width.thin",
				},
				top: {
					top: "0",
					left: "0",
					right: "0",
					maxHeight: "100vh",
					borderBottomWidth: "@border-width.thin",
				},
				bottom: {
					bottom: "0",
					left: "0",
					right: "0",
					maxHeight: "100vh",
					borderTopWidth: "@border-width.thin",
				},
				start: {
					top: "0",
					bottom: "0",
					insetInlineStart: "0",
					maxWidth: "100vw",
					borderInlineEndWidth: "@border-width.thin",
				},
				end: {
					top: "0",
					bottom: "0",
					insetInlineEnd: "0",
					maxWidth: "100vw",
					borderInlineStartWidth: "@border-width.thin",
				},
			},
		},
		compoundVariants: [...overlaySurfaceCompoundVariants, ...sideSizeCompoundVariants],
		defaultVariants: {
			color: "neutral",
			variant: "solid",
			size: "md",
			side: "right",
		},
	},
	(s) => {
		// The body fills the space between the header and footer and scrolls on
		// overflow; the header and footer keep their natural height.
		s.selector(".drawer-body", {
			flexGrow: "1",
			minHeight: "0",
			overflowY: "auto",
		});
		s.selector(".drawer-header", { flexShrink: "0" });
		s.selector(".drawer-footer", { flexShrink: "0" });

		const { selector } = s;

		// The browser pins a `<dialog>` to both sides and centers it. With no
		// specificity, this undoes that and leaves the `side` classes on top.
		selector(":where(dialog.drawer)", { inset: "auto" });
		selector("dialog.drawer", {
			boxSizing: "border-box",
			height: "auto",
			maxHeight: "100dvh",
			margin: "0",
			padding: "0",
			overflow: "auto",
			overflowWrap: "anywhere",
			"@media (forced-colors: active)": {
				borderColor: "CanvasText",
			},
			// Important, since the color compounds' border classes would win in the dark theme.
			"@media (prefers-contrast: more)": {
				borderColor: "currentColor !important",
			},
		});
		// The base shows it as a flex container, open or not, so a closed one is
		// hidden here. It takes no press as it slides out.
		selector("dialog.drawer:not([open])", {
			display: "none",
			pointerEvents: "none",
		});
		selector("dialog.drawer::backdrop", { background: backdropColor });

		// While it's open as a modal, the page behind it doesn't scroll. The Dialog
		// keeps the scrollbar's space, but nothing can be drawn there, so a drawer
		// would stop short of its edge. This outranks the Dialog's rule, so the space
		// doesn't come back with a Dialog on top of the drawer.
		selector(":root:has(dialog.drawer:modal)", {
			overflow: "hidden",
			scrollbarGutter: "auto",
		});

		// The slide is CSS alone, so focus and the page are back the moment it closes.
		// A browser that can't keep a closing dialog on top closes it at once.
		// `transition-behavior` is on its own, so a browser without it keeps the rest.
		selector("dialog.drawer[data-side]", {
			[motion]: {
				transition: slide,
				transitionBehavior: "allow-discrete",
			},
		});
		selector("dialog.drawer[data-side]::backdrop", {
			[motion]: {
				transition: ["opacity", "display", "overlay"]
					.map((property) => `${property} @duration.normal @easing.ease-out`)
					.join(", "),
				transitionBehavior: "allow-discrete",
			},
		});
		selector("dialog.drawer[data-side]:not([open])::backdrop", { opacity: "0" });
		selector("dialog.drawer[data-side][open]::backdrop", {
			[motion]: { "@starting-style": { opacity: "0" } },
		});

		for (const [size, width] of Object.entries(sideWidths)) {
			// `md` is the default, for a drawer with no `data-size`.
			selector(size === "md" ? "dialog.drawer" : `dialog.drawer[data-size="${size}"]`, {
				"--drawer--width": width,
			});
		}

		// These slide by their logical inset, which mirrors on its own. `translate`
		// has no logical form, and Vite turns `:dir(rtl)` into a list of languages,
		// which misses a page that sets only `dir`.
		for (const [side, edge, page] of [
			["start", "Start", "End"],
			["end", "End", "Start"],
		] as const) {
			const inset = `insetInline${edge}`;
			selector(`dialog.drawer[data-side="${side}"]`, {
				width: panelWidth,
				maxWidth: "none",
				paddingTop: safeArea.top,
				paddingBottom: safeArea.bottom,
				[`paddingInline${edge}`]: safeInline,
				// The other side reaches the screen's edge only on a screen it nearly fills.
				[`paddingInline${page}`]: `max(0px, ${safeInline} - (100% - ${panelWidth}))`,
				[inset]: outside,
			});
			selector(`dialog.drawer[data-side="${side}"][open]`, {
				[inset]: "0",
				[motion]: { "@starting-style": { [inset]: outside } },
			});
		}

		for (const [side, edge, opposite, closed] of [
			["top", "Top", "bottom", "0 -100%"],
			["bottom", "Bottom", "top", "0 100%"],
		] as const) {
			selector(`dialog.drawer[data-side="${side}"]`, {
				width: "auto",
				maxWidth: "none",
				maxHeight: `calc(100dvh - ${safeArea[opposite]})`,
				[`padding${edge}`]: safeArea[side],
				paddingLeft: safeArea.left,
				paddingRight: safeArea.right,
				translate: closed,
			});
			selector(`dialog.drawer[data-side="${side}"][open]`, {
				translate: "0 0",
				[motion]: { "@starting-style": { translate: closed } },
			});
		}

		styleOverlayParts(s, "dialog.drawer");

		// A Button's own colors follow the page's theme, and a `light` or a `dark`
		// panel doesn't, so the close button is drawn in the panel's text color.
		const close = 'dialog.drawer > [data-slot="header"] [data-slot="close"]';
		selector(close, { color: "inherit" });
		selector(`${close}:hover`, {
			"@media (hover: hover)": {
				color: "inherit",
				background: "color-mix(in srgb, currentColor 10%, transparent)",
			},
		});
		selector(`${close}:active`, {
			color: "inherit",
			background: "color-mix(in srgb, currentColor 15%, transparent)",
		});
	},
);
