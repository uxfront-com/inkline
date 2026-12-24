import { createUseRecipe } from "@styleframe/theme";

/**
 * Pagination root container recipe for navigation between pages of content.
 * Supports orientation (horizontal/vertical) and size axes.
 *
 * Put it on a `<nav>` around a list with `data-slot="list"`, and the list takes over the row's layout.
 * The controls can also be right inside it.
 */
export const usePaginationRecipe = createUseRecipe(
	"pagination",
	{
		base: {
			display: "flex",
			flexWrap: "wrap",
			alignItems: "center",
			listStyle: "none",
			paddingLeft: "0",
			marginTop: "0",
			marginBottom: "0",
		},
		variants: {
			orientation: {
				horizontal: {
					flexDirection: "row",
				},
				vertical: {
					flexDirection: "column",
					alignItems: "flex-start",
				},
			},
			size: {
				sm: {
					fontSize: "@font-size.xs",
					gap: "@0.25",
				},
				md: {
					fontSize: "@font-size.sm",
					gap: "@0.375",
				},
				lg: {
					fontSize: "@font-size.md",
					gap: "@0.5",
				},
			},
		},
		compoundVariants: [
			{
				match: { orientation: "horizontal" as const },
				className: "-horizontal",
			},
			{
				match: { orientation: "vertical" as const },
				className: "-vertical",
			},
		],
		defaultVariants: {
			orientation: "horizontal",
			size: "md",
		},
	},
	({ selector }) => {
		const list = '.pagination > [data-slot="list"]';
		selector(list, {
			display: "flex",
			flexWrap: "wrap",
			flexDirection: "inherit",
			alignItems: "inherit",
			gap: "inherit",
			// The width it wraps in is the row's own.
			minWidth: "0",
			margin: "0",
			padding: "0",
			listStyle: "none",
		});
		selector(`${list} > [data-slot="item"]`, {
			display: "flex",
			maxWidth: "100%",
			margin: "0",
			padding: "0",
		});
	},
);
