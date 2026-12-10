import { createUseRecipe } from "@styleframe/theme";

/**
 * Radio group recipe — sits on the `<fieldset>` that holds its `<legend>`, an
 * optional hint and error message, and a `[data-slot="options"]` box with the
 * `.radio` rows. Supports orientation (vertical / horizontal) and a size axis
 * that controls the gap between items. The fieldset's own border, padding and
 * margin are reset, and its minimum width too, so it never overflows a narrow
 * column.
 *
 * The parts are plain elements, so they are styled from the `setup` callback:
 * the `<legend>`, and the hint and error message by their `data-slot`. The
 * legend and hint keep 4.5:1 against the page in both themes, and so does the
 * error message, which takes a lighter red on a dark page
 * (`radioGroupContrast.test.ts`).
 *
 * The fieldset stacks its parts in a column, and the options box lays the rows
 * out in the group's orientation, with the group's gap: in a column, or in a
 * row that wraps onto the next line. So a horizontal group keeps its hint and
 * error above the row. The horizontal orientation adds a marker class that the
 * `setup` callback maps onto the options box.
 *
 * The group's `[aria-invalid="true"]` — which screen readers announce with its
 * error message — turns every ring red, doubled by an inset shadow so no
 * circle grows. `:invalid` isn't used, since it matches a required group
 * before anyone has answered it.
 */
export const useRadioGroupRecipe = createUseRecipe(
	"radio-group",
	{
		base: {
			display: "flex",
			flexDirection: "column",
			minWidth: "0",
			margin: "0",
			padding: "0",
			borderWidth: "0",
			color: "@color.text",
		},
		variants: {
			orientation: {
				vertical: {},
				horizontal: {},
			},
			size: {
				xs: {
					gap: "@0.25",
				},
				sm: {
					gap: "@0.5",
				},
				md: {
					gap: "@0.75",
				},
				lg: {
					gap: "@1",
				},
				xl: {
					gap: "@1.25",
				},
			},
		},
		compoundVariants: [
			{ match: { orientation: "horizontal" as const }, className: "-orientation-horizontal" },
		],
		defaultVariants: {
			orientation: "vertical",
			size: "md",
		},
	},
	(s) => {
		const { selector } = s;

		selector(".radio-group > legend", {
			padding: "0",
			marginBlockEnd: "@spacing.xs",
			fontSize: "@font-size.sm",
			fontWeight: "@font-weight.medium",
			color: "@color.text",
		});

		selector('.radio-group > [data-slot="hint"], .radio-group > [data-slot="error"]', {
			margin: "0",
			fontSize: "@font-size.sm",
		});

		selector('.radio-group > [data-slot="hint"]', {
			color: "@color.text-weak",
		});

		selector('.radio-group > [data-slot="error"]', {
			color: "@color.error",
			':is(.dark-theme, [data-theme="dark"]) &': {
				color: "@color.error-400",
			},
		});

		selector('.radio-group > [data-slot="options"]', {
			display: "flex",
			flexDirection: "column",
			gap: "inherit",
		});

		selector('.radio-group.-orientation-horizontal > [data-slot="options"]', {
			flexDirection: "row",
			flexWrap: "wrap",
			alignItems: "center",
		});

		selector('.radio-group[aria-invalid="true"] .radio .radio-field', {
			borderColor: "@color.error",
			boxShadow: "inset 0 0 0 1px @color.error",
		});
	},
);
