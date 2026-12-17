import { createUseRecipe } from "@styleframe/theme";

import { backdropColor, overlaySurfaceCompoundVariants } from "./createOverlayRecipes";

/** The padding of the dialog's parts at each size, as the header, body and footer recipes have it. */
const partPaddings = {
	sm: { block: "calc(@spacing * 0.5)", inline: "calc(@spacing * 0.75)" },
	md: { block: "calc(@spacing * 0.75)", inline: "@spacing" },
	lg: { block: "@spacing", inline: "calc(@spacing * 1.25)" },
};

/** The selector of a dialog's three parts, from the dialog's own. */
function parts(dialog: string): string {
	return ["header", "body", "actions"]
		.map((part) => `${dialog} > [data-slot="${part}"]`)
		.join(", ");
}

/**
 * Dialog container recipe, for a native `<dialog>` opened with `showModal()`.
 * Supports color (light, dark, neutral), variant, and size axes.
 *
 * It sits on the `<dialog>`, and styles the parts inside it by `data-slot`:
 * the `header` with its `title`, `close` and `description`, then the `body` and
 * the `actions`, padded by the dialog's own `data-size`. Only the body scrolls
 * when the content doesn't fit, so the title and the actions stay in view. For
 * markup of your own without those attributes, there are the header, body and
 * footer recipes.
 *
 * The panel is never wider or taller than the screen, less a 1rem margin on
 * each side, and each size caps its width in `rem`, so it grows with its text.
 * Its border stays visible in forced colors mode and is drawn in the text color
 * when more contrast is asked for. While it's open as a modal, the page behind
 * it is dimmed and doesn't scroll, and keeps its scrollbar's space.
 */
export const useDialogRecipe = createUseRecipe(
	"dialog",
	{
		base: {
			flexDirection: "column",
			maxHeight: "calc(100% - 2rem)",
			borderWidth: "@border-width.thin",
			borderStyle: "@border-style.solid",
			borderColor: "transparent",
			borderRadius: "@border-radius.md",
			overflow: "auto",
			overflowWrap: "anywhere",
			lineHeight: "@line-height.normal",
			boxShadow: "@box-shadow.sm",
			"&:forced-colors": {
				borderColor: "CanvasText",
			},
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
				sm: {
					maxWidth: "min(24rem, 100% - 2rem)",
					borderRadius: "@border-radius.sm",
				},
				md: {
					maxWidth: "min(32rem, 100% - 2rem)",
					borderRadius: "@border-radius.md",
				},
				lg: {
					maxWidth: "min(48rem, 100% - 2rem)",
					borderRadius: "@border-radius.lg",
				},
			},
			fullscreen: {
				true: {
					width: "100%",
					height: "100%",
					maxWidth: "none",
					maxHeight: "none",
					borderRadius: "0",
				},
				false: {},
			},
		},
		compoundVariants: [...overlaySurfaceCompoundVariants],
		defaultVariants: {
			color: "neutral",
			variant: "solid",
			size: "md",
			fullscreen: "false",
		},
	},
	(s) => {
		const { selector } = s;

		// With more contrast, the border is drawn in the text color at full
		// strength. A media query adds no specificity, so the declaration is
		// important: otherwise the color compounds' border classes win by
		// source order, in the light and dark themes alike.
		selector(".dialog", {
			"@media (prefers-contrast: more)": {
				borderColor: "currentColor !important",
			},
		});

		// `display: flex` only while it's open: in the base, it would show a closed
		// dialog, which the browser's own styles hide. The browser also gives a
		// `<dialog>` a padding and a width of its own, and `margin: auto` centers it.
		selector(".dialog", {
			boxSizing: "border-box",
			width: "100%",
			margin: "auto",
			padding: "0",
		});
		selector(".dialog[open]", {
			display: "flex",
		});
		selector(".dialog::backdrop", {
			background: backdropColor,
		});

		// While it's open as a modal, the page behind it doesn't scroll, and keeps
		// its scrollbar's space so it doesn't shift.
		selector(":root:has(.dialog:modal)", {
			overflow: "hidden",
			scrollbarGutter: "stable",
		});

		// It fades and grows in, unless people have asked for less motion.
		selector(".dialog[open]", {
			"@media (prefers-reduced-motion: no-preference)": {
				transition:
					"opacity @duration.fast @easing.ease-out, scale @duration.fast @easing.ease-out",
				"@starting-style": {
					opacity: "0",
					scale: "0.96",
				},
			},
		});
		selector(".dialog[open]::backdrop", {
			"@media (prefers-reduced-motion: no-preference)": {
				transition: "opacity @duration.fast @easing.ease-out",
				"@starting-style": {
					opacity: "0",
				},
			},
		});

		// The title and the close button share the first row, and the description
		// runs under both.
		selector('.dialog > [data-slot="header"]', {
			display: "grid",
			gridTemplateColumns: "minmax(0, 1fr) auto",
			alignItems: "start",
			columnGap: "calc(@spacing * 0.75)",
			rowGap: "calc(@spacing * 0.25)",
			flexShrink: "0",
		});
		selector('.dialog > [data-slot="header"] > [data-slot="title"]', {
			margin: "0",
			fontSize: "@font-size.lg",
			fontWeight: "@font-weight.semibold",
			lineHeight: "@line-height.normal",
		});
		// Centered on the title's first line, with its icon at the edge of the content.
		// It's not a child selector, since Angular puts a host element around it.
		selector('.dialog > [data-slot="header"] [data-slot="close"]', {
			marginBlock: "calc(@spacing * -0.1875)",
			marginInlineEnd: "calc(@spacing * -0.5)",
		});
		selector('.dialog > [data-slot="header"] > [data-slot="description"]', {
			gridColumn: "1 / -1",
			margin: "0",
			fontSize: "@font-size.sm",
		});
		// The line above each part takes the panel's own border color, so it's
		// transparent where the panel's is.
		selector('.dialog > [data-slot="body"]', {
			flex: "1 1 auto",
			minHeight: "0",
			overflowY: "auto",
			borderBlockStart: "@border-width.thin @border-style.solid",
			borderBlockStartColor: "inherit",
		});
		// The actions wrap onto a new row on a narrow screen.
		selector('.dialog > [data-slot="actions"]', {
			display: "flex",
			flexWrap: "wrap",
			alignItems: "center",
			justifyContent: "flex-end",
			gap: "calc(@spacing * 0.75)",
			flexShrink: "0",
			borderBlockStart: "@border-width.thin @border-style.solid",
			borderBlockStartColor: "inherit",
		});
		// A `<form method="dialog">` around the actions lays them out as if it
		// weren't there.
		selector('.dialog > [data-slot="actions"] > form', {
			display: "contents",
		});

		for (const [size, { block, inline }] of Object.entries(partPaddings)) {
			// `md` is the default, for a dialog with no `data-size`.
			selector(parts(size === "md" ? ".dialog" : `.dialog[data-size="${size}"]`), {
				paddingBlock: block,
				paddingInline: inline,
			});
		}
	},
);
