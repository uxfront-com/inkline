import { createUseRecipe } from "@styleframe/theme";

import { toastSurface, toastTypeColors } from "./toastTypeColors";

/** Each toast, a list item in the Toaster's stack. */
const TOAST = '.toaster [data-slot="toast"]';
/** The dark theme, nested in a selector, as Styleframe's dark modifier writes it. */
const DARK = ':is(.dark-theme, [data-theme="dark"]) &';
/** Forced colors mode, nested in a selector. */
const FORCED_COLORS = "@media (forced-colors: active)";

/**
 * Toast recipe, for each toast in a Toaster's stack: a list item with `data-slot="toast"` and
 * `data-type`, which holds an icon, a message and a close button, with an action before it when
 * there's one.
 *
 * It reaches each toast from the Toaster's `toaster` class, and styles the parts inside it by
 * `data-slot`: the `icon`, the `message`, with its `type` said but not shown, the `action` and the
 * `close` button. Each toast looks like a small Popover, the page's surface with a border and a shadow, and its `data-type` colors the icon and the
 * border, each at 3:1 or more. The variables the Toaster's recipe sets, like `--toast--padding`, size
 * it.
 *
 * It slides in from the edge and fades, unless people asked for less motion, when it only fades. With
 * more contrast, the border is drawn in the text color, and in forced colors mode the border and the
 * icon take the system's text color.
 */
export const useToastRecipe = createUseRecipe(
	"toast",
	{
		base: {},
		variants: {},
	},
	(s) => {
		const { selector } = s;

		// Every style is on the toast's selector, with none in the base, since the Toaster can't give
		// each toast the recipe's class.
		selector(TOAST, {
			display: "grid",
			gridTemplateColumns: "auto minmax(0, 1fr) auto auto",
			alignItems: "start",
			gap: "calc(@spacing * 0.5)",
			borderWidth: "@border-width.thin",
			borderStyle: "@border-style.solid",
			boxShadow: "@box-shadow.lg",
			fontSize: "@font-size.sm",
			lineHeight: "@line-height.normal",
			// Long words, like a web address, wrap rather than overflow the toast.
			overflowWrap: "anywhere",
			boxSizing: "border-box",
			padding: "var(--toast--padding)",
			borderRadius: "var(--toast--radius)",
			background: toastSurface.light.background,
			color: toastSurface.light.color,
			borderColor: toastTypeColors.info.light,
			[DARK]: {
				background: toastSurface.dark.background,
				color: toastSurface.dark.color,
				borderColor: toastTypeColors.info.dark,
			},
			"&:focus-visible": {
				outline: "2px solid @color.primary",
				outlineOffset: "2px",
			},
			// With more contrast, the border is drawn in the text color at full strength. It's important,
			// since a media query adds no specificity and each type sets its own.
			"@media (prefers-contrast: more)": {
				borderColor: "currentColor !important",
			},
			// Forced colors drop the shadow, so the border, in the system's text color, sets each toast
			// apart.
			[FORCED_COLORS]: {
				borderColor: "CanvasText !important",
			},
		});

		// The icon's color and the border say the type at a glance, and its shape and the words say it
		// to everyone.
		selector(`${TOAST} > [data-slot="icon"]`, {
			width: "var(--toast--icon--size)",
			height: "var(--toast--icon--size)",
			// Centered on the message's first line.
			marginBlock: "calc((1lh - var(--toast--icon--size)) / 2)",
			color: toastTypeColors.info.light,
			[DARK]: {
				color: toastTypeColors.info.dark,
			},
			[FORCED_COLORS]: {
				color: "CanvasText !important",
			},
		});
		for (const [type, { light, dark }] of Object.entries(toastTypeColors)) {
			if (type === "info") {
				continue;
			}
			selector(`${TOAST}[data-type="${type}"]`, {
				borderColor: light,
				[DARK]: { borderColor: dark },
			});
			selector(`${TOAST}[data-type="${type}"] > [data-slot="icon"]`, {
				color: light,
				[DARK]: { color: dark },
			});
		}

		selector(`${TOAST} > [data-slot="message"]`, {
			margin: "0",
		});
		// Said, not shown: the icon shows the type.
		selector(`${TOAST} [data-slot="type"]`, {
			position: "absolute",
			width: "1px",
			height: "1px",
			margin: "-1px",
			overflow: "hidden",
			clipPath: "inset(50%)",
			whiteSpace: "nowrap",
		});
		// Both buttons are pulled up by their own padding, so their text lines up with the message. It's
		// not a child selector, since Angular puts a host element around each.
		selector(`${TOAST} [data-slot="action"], ${TOAST} [data-slot="close"]`, {
			marginBlock: "calc(@spacing * -0.25)",
		});
		selector(`${TOAST} [data-slot="close"]`, {
			marginInlineEnd: "calc(@spacing * -0.25)",
		});

		// It slides in from the edge and fades, unless people have asked for less motion, when it only
		// fades.
		selector(TOAST, {
			"@media (prefers-reduced-motion: no-preference)": {
				transition:
					"opacity @duration.fast @easing.ease-out, translate @duration.fast @easing.ease-out",
				"@starting-style": {
					opacity: "0",
					translate: "0 1rem",
				},
			},
			"@media (prefers-reduced-motion: reduce)": {
				transition: "opacity @duration.fast linear",
				"@starting-style": {
					opacity: "0",
				},
			},
		});
	},
);
