import { createUseRecipe } from "@styleframe/theme";

// How far a Checkbox's hint and error sit in at each size, so they start where its label does: the
// box's width in `checkbox-field`, plus the gap between the box and its label in `checkbox`, whose
// `@<n>` is that many `@spacing`.
// `useFieldRecipe.test.ts` checks each one against those two recipes.
const checkboxIndents = {
	xs: "calc(0.75rem + @spacing * 0.25)",
	sm: "calc(0.875rem + @spacing * 0.375)",
	md: "calc(1rem + @spacing * 0.5)",
	lg: "calc(1.25rem + @spacing * 0.625)",
	xl: "calc(1.5rem + @spacing * 0.75)",
};

/**
 * Field recipe — sits on the Field's root `<div>`, which holds a control with
 * its `[data-slot="label"]`, `[data-slot="hint"]` and `[data-slot="error"]`.
 * It styles only those parts and how they're laid out, by `data-slot` and the
 * root's `data-control`, and never the control, whose own recipes paint its
 * box, track or surface.
 *
 * The parts stack in a column, with the Radio Group's gap at each size, and
 * the label, hint and error take the Radio Group's legend, hint and error
 * text: the same size, weight and colors, with the lighter red on a dark page,
 * so a Field and a Radio Group sit well together in a form. Each keeps 4.5:1
 * against the page in both themes (`fieldContrast.test.ts`).
 *
 * A Switch shares its row with the label before it, and its hint and error
 * span the row under both. A Checkbox's hint and error start where its label
 * does, rather than at its box, at each size (a `-size-*` marker class). Every
 * size and space is in `rem`, and the layout uses logical properties, so it
 * grows with the text and mirrors in right-to-left layouts.
 *
 * A disabled control dims the label, read from the control's own `:disabled`,
 * so the label can't look disabled while the control isn't. Forced colors mode
 * marks it with `GrayText` instead, so it stays visible.
 */
export const useFieldRecipe = createUseRecipe(
	"field",
	{
		base: {
			display: "flex",
			flexDirection: "column",
			minWidth: "0",
			color: "@color.text",
		},
		variants: {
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
			// Hook classes for the Checkbox's indent at each size, which the `setup` callback sets.
			{ match: { size: "xs" as const }, className: "-size-xs" },
			{ match: { size: "sm" as const }, className: "-size-sm" },
			{ match: { size: "md" as const }, className: "-size-md" },
			{ match: { size: "lg" as const }, className: "-size-lg" },
			{ match: { size: "xl" as const }, className: "-size-xl" },
		],
		defaultVariants: {
			size: "md",
		},
	},
	(s) => {
		const { selector } = s;

		selector('.field > [data-slot="label"]', {
			fontSize: "@font-size.sm",
			fontWeight: "@font-weight.medium",
			color: "@color.text",
		});

		selector('.field > [data-slot="hint"], .field > [data-slot="error"]', {
			margin: "0",
			fontSize: "@font-size.sm",
		});

		selector('.field > [data-slot="hint"]', {
			color: "@color.text-weak",
		});

		selector('.field > [data-slot="error"]', {
			color: "@color.error",
			':is(.dark-theme, [data-theme="dark"]) &': {
				color: "@color.error-400",
			},
		});

		// A Switch sits after its label on the same row, with the hint and error under both.
		selector('.field[data-control="switch"]', {
			display: "grid",
			gridTemplateColumns: "1fr auto",
			alignItems: "center",
		});

		selector(
			'.field[data-control="switch"] > [data-slot="hint"], .field[data-control="switch"] > [data-slot="error"]',
			{
				gridColumn: "1 / -1",
			},
		);

		for (const [size, indent] of Object.entries(checkboxIndents)) {
			selector(
				`.field.-size-${size}[data-control="checkbox"] > [data-slot="hint"], .field.-size-${size}[data-control="checkbox"] > [data-slot="error"]`,
				{
					paddingInlineStart: indent,
				},
			);
		}

		selector('.field:has([data-slot="control"]:disabled) > [data-slot="label"]', {
			opacity: "0.5",
			"@media (forced-colors: active)": {
				opacity: "1",
				color: "GrayText",
			},
		});
	},
);
