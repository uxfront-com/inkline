import { createUseRecipe } from "@styleframe/theme";

/**
 * Confirm Dialog recipe, for the element around a Dialog that asks a question. The Dialog's, the
 * Button's and the Alert's recipes draw what's inside, and this one adds what they don't know about:
 *
 * - The element takes no place in a layout, since the dialog inside it is in the top layer or closed.
 * - Without an error, the body is empty and hidden, so it leaves no gap over the buttons.
 */
export const useConfirmDialogRecipe = createUseRecipe(
	"confirm-dialog",
	{
		base: {
			display: "contents",
		},
		variants: {},
		compoundVariants: [],
		defaultVariants: {},
	},
	({ selector }) => {
		// `.dialog` isn't a child selector, since Angular puts a host element around it. The body is one,
		// since the Alert inside has a body of its own.
		selector('.confirm-dialog .dialog > [data-slot="body"]:not(:has(*))', {
			display: "none",
		});
	},
);
