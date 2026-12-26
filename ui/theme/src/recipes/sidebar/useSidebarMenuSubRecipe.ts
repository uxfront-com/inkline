import { createUseRecipe } from "@styleframe/theme";

/**
 * Sidebar sub-menu recipe. The nested `<ul>` of `sidebar-menu-sub-button` items, indented
 * with a vertical guide line on the leading edge. Hidden when the sidebar is collapsed. The
 * `size` axis scales the gap between items.
 */
export const useSidebarMenuSubRecipe = createUseRecipe("sidebar-menu-sub", {
	base: {
		display: "flex",
		flexDirection: "column",
		minWidth: "0",
		listStyle: "none",
		marginTop: "@0.125",
		marginBottom: "0",
		marginInlineStart: "@0.625",
		paddingInlineStart: "@0.75",
		borderInlineStartWidth: "@border-width.thin",
		borderInlineStartStyle: "@border-style.solid",
		borderInlineStartColor: "@color.gray-200",
		"&:dark": {
			borderInlineStartColor: "@color.gray-700",
		},
	},
	variants: {
		size: {
			sm: {
				gap: "@0.125",
			},
			md: {
				gap: "@0.25",
			},
			lg: {
				gap: "@0.375",
			},
		},
	},
	defaultVariants: {
		size: "md",
	},
});
