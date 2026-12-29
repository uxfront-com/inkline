import { createUseRecipe } from "@styleframe/theme";

/**
 * How wide each size lets the content get. A `prose` line stays under 80 characters, since most
 * letters are narrower than the `0` that `ch` measures.
 */
const maxWidths = {
	prose: "50ch",
	md: "48rem",
	lg: "80rem",
	full: "100%",
} as const;

type Size = keyof typeof maxWidths;

const DEFAULT_SIZE: Size = "lg";

/**
 * Container recipe: a box that sets how wide its content gets, and centers it. Its one axis is
 * `size`: `prose` for text people read, `md` and `lg` for a page, and `full` for no limit. It goes on
 * any element, and draws no color.
 *
 * The width and the space at its sides are `--layout-container--…` tokens, set at zero specificity,
 * so a single class of yours that sets one wins.
 */
export const useContainerRecipe = createUseRecipe(
	"layout-container",
	{
		base: {},
		variants: {
			size: {
				prose: {},
				md: {},
				lg: {},
				full: {},
			},
		},
		compoundVariants: (Object.keys(maxWidths) as Array<Size>).map((size) => ({
			match: { size },
			className: `-size-${size}`,
		})),
		defaultVariants: {
			size: DEFAULT_SIZE,
		},
	},
	({ selector, variable }) => {
		const maxWidth = variable("layout-container.max-width", maxWidths[DEFAULT_SIZE], {
			default: true,
		});
		const padding = variable("layout-container.padding", "@spacing.md", { default: true });

		selector(":where(.layout-container)", ({ variable }) => {
			variable(maxWidth, maxWidths[DEFAULT_SIZE]);
			variable(padding, "@spacing.md");
		});
		for (const [size, value] of Object.entries(maxWidths)) {
			if (size !== DEFAULT_SIZE) {
				selector(`:where(.layout-container.-size-${size})`, ({ variable }) => {
					variable(maxWidth, value);
				});
			}
		}

		selector(".layout-container", {
			boxSizing: "border-box",
			// In a flex column or a grid, auto margins alone would shrink it to its content.
			width: "100%",
			minWidth: "0",
			// The space at the sides goes around the content's width, and isn't taken from it.
			maxWidth: "calc(@layout-container.max-width + 2 * @layout-container.padding)",
			marginInline: "auto",
			paddingInline: "@layout-container.padding",
			overflowWrap: "break-word",
		});
		// At zero specificity, so a picture with a size of its own, like an Avatar's, keeps it.
		selector(":where(.layout-container img)", {
			maxWidth: "100%",
			height: "auto",
		});
	},
);
