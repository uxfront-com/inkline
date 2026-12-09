import { createUseRecipe } from "@styleframe/theme";

/**
 * Input actions recipe: the part after the value, and after any trailing
 * addon, that holds the buttons acting on it, like Show password. Each size
 * puts a gap before the buttons, and pulls them toward the field's edge and
 * into its padding above and below, so a small ghost button, which has padding
 * of its own, lines up inside the field without making it taller. The gap and
 * the edge are logical, so they mirror in right-to-left layouts.
 */
export const useInputActionsRecipe = createUseRecipe("input-actions", {
	base: {
		display: "inline-flex",
		alignItems: "center",
		flexShrink: "0",
		gap: "@0.25",
		cursor: "auto",
	},
	variants: {
		size: {
			xs: {
				paddingInlineStart: "@0.25",
				marginInlineEnd: "calc(@spacing * -0.25)",
				marginBlock: "calc(@spacing * -0.25)",
			},
			sm: {
				paddingInlineStart: "@0.375",
				marginInlineEnd: "calc(@spacing * -0.3125)",
				marginBlock: "calc(@spacing * -0.375)",
			},
			md: {
				paddingInlineStart: "@0.5",
				marginInlineEnd: "calc(@spacing * -0.375)",
				marginBlock: "calc(@spacing * -0.5)",
			},
			lg: {
				paddingInlineStart: "@0.625",
				marginInlineEnd: "calc(@spacing * -0.4375)",
				marginBlock: "calc(@spacing * -0.625)",
			},
			xl: {
				paddingInlineStart: "@0.75",
				marginInlineEnd: "calc(@spacing * -0.5)",
				marginBlock: "calc(@spacing * -0.75)",
			},
		},
	},
	defaultVariants: {
		size: "md",
	},
});
