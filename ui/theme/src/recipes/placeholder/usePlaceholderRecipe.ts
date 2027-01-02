import { createUseRecipe } from "@styleframe/theme";

/**
 * Placeholder recipe for a box that marks where content will go.
 * A dashed edge around a label, over a faint hatch pattern.
 *
 * The edge has at least 3:1 on a page and on a card in both themes, since an empty box has nothing else
 * to show. Nothing fades or clips the label, so it keeps the contrast of the text around it, and a box
 * with a ratio grows with it.
 */
export const usePlaceholderRecipe = createUseRecipe(
	"placeholder",
	{
		base: {
			display: "flex",
			alignItems: "center",
			justifyContent: "center",
			borderWidth: "@border-width.thin",
			borderStyle: "@border-style.dashed",
			borderColor: "@color.gray-500",
			borderRadius: "@border-radius.md",
			textAlign: "center",
			overflowWrap: "anywhere",
			padding: "@1",
			backgroundImage:
				"repeating-linear-gradient(-45deg, transparent, transparent 7px, rgba(0, 0, 0, 0.04) 7px, rgba(0, 0, 0, 0.04) 8px)",
			"&:dark": {
				backgroundImage:
					"repeating-linear-gradient(-45deg, transparent, transparent 7px, rgba(255, 255, 255, 0.04) 7px, rgba(255, 255, 255, 0.04) 8px)",
			},
		},
	},
	(s) => {
		// A dark page's pale label would be pale on white paper, since browsers print no backgrounds
		// unless people ask for them. When they do, the label needs the white behind it. These are ink and
		// paper, not theme colors, and a token here would stop the build of an app that doesn't define it.
		s.selector(".placeholder", {
			"@media print": {
				color: "black",
				backgroundColor: "white",
			},
		});
	},
);
