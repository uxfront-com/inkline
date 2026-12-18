import { createUseRecipe } from "@styleframe/theme";

/**
 * Toaster recipe, for the stack that holds a Toaster's toasts: a `<section>` with `popover="manual"`,
 * so it's in the top layer, with a list inside it, newest first.
 *
 * On an element with the `popover` attribute, it sits in the bottom inline-end corner, which mirrors in right-to-left languages, clear of a
 * phone's safe areas and above the on-screen keyboard, whose height the Toaster writes to
 * `--toast--keyboard-inset`. It's never wider than the screen less its margins, so it fits at 320px
 * wide and at 400% zoom, and it scrolls when its toasts don't fit.
 *
 * Its variables size the stack and each toast. Set them on the Toaster's class, like
 * `--toast--offset--block-end` to rise above a sticky footer of yours.
 */
export const useToasterRecipe = createUseRecipe(
	"toaster",
	{
		base: {
			fontSize: "@font-size.sm",
			lineHeight: "@line-height.normal",
		},
		variants: {},
	},
	(s) => {
		const { selector } = s;

		selector(".toaster", {
			"--toast--width": "24rem",
			"--toast--offset--block-end": "1rem",
			"--toast--offset--inline-end": "1rem",
			"--toast--gap": "0.5rem",
			"--toast--padding": "0.75rem",
			"--toast--radius": "0.5rem",
			"--toast--icon--size": "1.25rem",
			boxSizing: "border-box",
			margin: "0",
			padding: "0",
			border: "0",
			background: "none",
			color: "inherit",
		});
		// Only a `popover` is placed in the corner, so markup of yours, like a picture of a toast,
		// stays where it is.
		selector(".toaster[popover]", {
			position: "fixed",
			inset: "auto",
			insetBlockEnd:
				"calc(max(var(--toast--offset--block-end), env(safe-area-inset-bottom)) + var(--toast--keyboard-inset, 0px))",
			insetInlineEnd: "max(var(--toast--offset--inline-end), env(safe-area-inset-right))",
			width: "min(var(--toast--width), 100vw - 2 * var(--toast--offset--inline-end))",
			maxHeight:
				"calc(100dvh - 2 * var(--toast--offset--block-end) - var(--toast--keyboard-inset, 0px))",
			overflowY: "auto",
			overflowX: "visible",
		});
		// In right-to-left languages, the safe area that matters is the left one.
		selector(".toaster[popover]:dir(rtl)", {
			insetInlineEnd: "max(var(--toast--offset--inline-end), env(safe-area-inset-left))",
		});
		selector('.toaster > [data-slot="list"]', {
			display: "flex",
			flexDirection: "column",
			gap: "var(--toast--gap)",
			margin: "0",
			padding: "0",
			listStyle: "none",
		});
	},
);
