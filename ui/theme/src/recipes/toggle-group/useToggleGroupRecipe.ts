import { createUseRecipe } from "@styleframe/theme";

/** The size a finger needs on a touch screen. */
const MIN_TOUCH_TARGET = "2.75rem";

/** The space beside an icon with no label, by size: what the toggle recipe puts above and below it. */
const ICON_ONLY_SPACE = { sm: 0.375, md: 0.5, lg: 0.625 };

/**
 * Toggle group recipe — a flex container that lays out multiple `.toggle` items
 * with spacing between them. Supports orientation (horizontal / vertical) and a
 * size axis that controls the gap between items. Mirrors `checkbox-group` /
 * `radio-group`, but defaults to `horizontal` since toggle groups read as
 * horizontal segmented controls.
 *
 * The items keep a gap and never join into one bar, so a row that wraps on a small
 * screen still reads as one group.
 *
 * What depends on the group's `data-orientation` or `data-icon-only`, or on the
 * pointer, is declared in the `setup` callback.
 */
export const useToggleGroupRecipe = createUseRecipe(
	"toggle-group",
	{
		base: {
			display: "flex",
		},
		variants: {
			orientation: {
				horizontal: {
					flexDirection: "row",
					flexWrap: "wrap",
					alignItems: "center",
				},
				vertical: {
					flexDirection: "column",
				},
			},
			size: {
				sm: {
					gap: "@0.5",
				},
				md: {
					gap: "@0.75",
				},
				lg: {
					gap: "@1",
				},
			},
		},
		defaultVariants: {
			orientation: "horizontal",
			size: "md",
		},
	},
	(s) => {
		const { selector } = s;

		// A column is as wide as its longest label, so its items line up.
		selector('.toggle-group[data-orientation="vertical"]', {
			width: "fit-content",
			maxWidth: "100%",
		});
		selector('.toggle-group[data-orientation="vertical"] .toggle', {
			justifyContent: "flex-start",
			textAlign: "start",
		});

		// Out of view, and still the item's name.
		selector('.toggle-group[data-icon-only] .toggle [data-slot="label"]', {
			position: "absolute",
			width: "1px",
			height: "1px",
			overflow: "hidden",
			clipPath: "inset(50%)",
			whiteSpace: "nowrap",
		});
		// The icon takes a line's height both ways and the item the same space on each side, so it's a
		// square as tall as an item with a label.
		selector('.toggle-group[data-icon-only] .toggle [data-slot="leading"]', {
			justifyContent: "center",
			width: "1lh",
			height: "1lh",
		});
		for (const [size, space] of Object.entries(ICON_ONLY_SPACE)) {
			selector(`.toggle-group[data-icon-only][data-size="${size}"] .toggle`, {
				justifyContent: "center",
				paddingInline: `calc(var(--spacing, 1rem) * ${space})`,
			});
		}

		// On touch screens, each item is as big as a fingertip.
		selector(".toggle-group .toggle", {
			"@media (any-pointer: coarse)": {
				minWidth: MIN_TOUCH_TARGET,
				minHeight: MIN_TOUCH_TARGET,
			},
		});
	},
);
