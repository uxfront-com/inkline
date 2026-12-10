import { createUseRecipe } from "@styleframe/theme";

/**
 * Checkbox field recipe — sits on the native `<input type="checkbox">`, and
 * draws the check and the dash on the `[data-slot="indicator"]` SVG that
 * follows it in the `checkbox` label.
 *
 * The native element drives every state: `:checked` and `:indeterminate` fill
 * the box with `@color.primary` and show the indicator's white check or dash,
 * `:focus-visible` shows a ring in `@color.focus`, and `:disabled` dims it.
 * Read-only and invalid come from `[aria-readonly="true"]` and
 * `[aria-invalid="true"]`, never from `:read-only` or `:invalid`: `:read-only`
 * matches every checkbox, and `:invalid` matches a required box before anyone
 * has touched it.
 *
 * The indicator holds both marks, and the `setup` callback shows one at a time
 * from the box's state, read through the label with `:has()`, since Angular
 * renders a host element around the box. The dash wins over the check, as on a
 * native checkbox. The indicator is out of the label's flow, at the box's own
 * place, with the box's size and offset for each size (a `-size-*` marker
 * class), and its padding keeps the marks inside the box's border. It takes no
 * pointer events, so a press still reaches the box.
 *
 * No state changes the box's size: the invalid border's second pixel is an
 * inset shadow, read-only swaps the border style, and the focus ring is an
 * outline outside the border. Sizes are in `rem`, and each size centres the box
 * on the first line of the matching `checkbox` size's label.
 *
 * Forced colors mode drops backgrounds, so the checked and indeterminate fills
 * become `Highlight` with the mark in `HighlightText`, and disabled becomes
 * `GrayText` instead of an opacity, with the mark in `Canvas`.
 *
 * The `color` axis only controls the *unchecked* surface (background + border)
 * and its dark-mode adaptation, mirroring the `input` recipe's
 * `light` / `dark` / `neutral` colors. The adaptive `neutral` color re-asserts
 * the checked fill and the invalid border under `&:dark` so they keep winning
 * against the attribute-based dark surface (`[data-theme="dark"]`), which would
 * otherwise out-specify the base `&:checked` and `&:aria-invalid` rules.
 */
// The box at each size, centred on the first line of the matching `checkbox`
// size's label. The indicator takes the same size and offset.
const boxes = {
	xs: {
		width: "0.75rem",
		height: "0.75rem",
		marginBlock: "calc((@font-size.xs * @line-height.normal - 0.75rem) / 2)",
	},
	sm: {
		width: "0.875rem",
		height: "0.875rem",
		marginBlock: "calc((@font-size.xs * @line-height.normal - 0.875rem) / 2)",
	},
	md: {
		width: "1rem",
		height: "1rem",
		marginBlock: "calc((@font-size.sm * @line-height.normal - 1rem) / 2)",
	},
	lg: {
		width: "1.25rem",
		height: "1.25rem",
		marginBlock: "calc((@font-size.md * @line-height.normal - 1.25rem) / 2)",
	},
	xl: {
		width: "1.5rem",
		height: "1.5rem",
		marginBlock: "calc((@font-size.lg * @line-height.normal - 1.5rem) / 2)",
	},
};

export const useCheckboxFieldRecipe = createUseRecipe(
	"checkbox-field",
	{
		base: {
			appearance: "none",
			WebkitAppearance: "none",
			boxSizing: "border-box",
			// Above the `checkbox` hit area, which is positioned too, so the box
			// still gets its own hover and press.
			position: "relative",
			display: "inline-block",
			flexShrink: "0",
			borderWidth: "@border-width.thin",
			borderStyle: "@border-style.solid",
			cursor: "pointer",
			transitionProperty: "color, background-color, border-color",
			transitionDuration: "150ms",
			transitionTimingFunction: "@easing.ease-in-out",
			"&:checked": {
				backgroundColor: "@color.primary",
				borderColor: "@color.primary",
			},
			"&:indeterminate": {
				backgroundColor: "@color.primary",
				borderColor: "@color.primary",
			},
			"&:focus-visible": {
				outlineWidth: "2px",
				outlineStyle: "solid",
				outlineColor: "@color.focus",
				outlineOffset: "2px",
			},
			"&:disabled": {
				opacity: "0.5",
				cursor: "not-allowed",
			},
			// Read-only: a dashed border, with the fill kept inside it, so a checked
			// box still shows its mark without looking like one you can change.
			"&:aria-readonly": {
				borderStyle: "@border-style.dashed",
				backgroundClip: "padding-box",
				cursor: "default",
			},
			// Invalid: a second pixel of border, drawn inside, so the box doesn't grow.
			"&:aria-invalid": {
				borderColor: "@color.error",
				boxShadow: "inset 0 0 0 1px @color.error",
			},
			// The checked border ties with the invalid one on specificity, so invalid
			// is re-asserted on checked and indeterminate boxes.
			"&:aria-invalid:checked": {
				borderColor: "@color.error",
			},
			"&:aria-invalid:indeterminate": {
				borderColor: "@color.error",
			},
			"&:forced-colors:checked": {
				backgroundColor: "Highlight",
				borderColor: "Highlight",
			},
			"&:forced-colors:indeterminate": {
				backgroundColor: "Highlight",
				borderColor: "Highlight",
			},
			"&:forced-colors:focus-visible": {
				outlineColor: "Highlight",
			},
			"&:forced-colors:disabled": {
				opacity: "1",
				borderColor: "GrayText",
			},
			"&:forced-colors:disabled:checked": {
				backgroundColor: "GrayText",
				borderColor: "GrayText",
			},
			"&:forced-colors:disabled:indeterminate": {
				backgroundColor: "GrayText",
				borderColor: "GrayText",
			},
		},
		variants: {
			color: {
				light: {},
				dark: {},
				neutral: {},
			},
			size: {
				xs: {
					...boxes.xs,
					borderRadius: "@border-radius.sm",
				},
				sm: {
					...boxes.sm,
					borderRadius: "@border-radius.sm",
				},
				md: {
					...boxes.md,
					borderRadius: "@border-radius.sm",
				},
				lg: {
					...boxes.lg,
					borderRadius: "@border-radius.md",
				},
				xl: {
					...boxes.xl,
					borderRadius: "@border-radius.md",
				},
			},
		},
		compoundVariants: [
			// Light surface — fixed across themes. The base `&:checked` fill
			// out-specifies this unchecked rule in every mode, so no dark override.
			{
				match: { color: "light" as const },
				css: {
					backgroundColor: "@color.white",
					borderColor: "@color.gray-450",
					"&:contrast-more": {
						borderColor: "@color.gray-900",
					},
				},
			},
			// Dark surface — fixed across themes.
			{
				match: { color: "dark" as const },
				css: {
					backgroundColor: "@color.gray-900",
					borderColor: "@color.gray-500",
					"&:contrast-more": {
						borderColor: "@color.white",
					},
				},
			},
			// Neutral surface — adaptive. The `&:dark` unchecked rule gains
			// attribute-selector specificity, so the checked fill and the invalid
			// border are re-asserted under `&:dark:*` to keep winning.
			{
				match: { color: "neutral" as const },
				css: {
					backgroundColor: "@color.white",
					borderColor: "@color.gray-450",
					"&:contrast-more": {
						borderColor: "@color.text",
					},
					"&:dark": {
						backgroundColor: "@color.gray-900",
						borderColor: "@color.gray-500",
					},
					"&:dark:contrast-more": {
						borderColor: "@color.text",
					},
					"&:dark:checked": {
						backgroundColor: "@color.primary",
						borderColor: "@color.primary",
					},
					"&:dark:indeterminate": {
						backgroundColor: "@color.primary",
						borderColor: "@color.primary",
					},
					"&:dark:aria-invalid": {
						borderColor: "@color.error",
					},
					"&:dark:forced-colors:checked": {
						backgroundColor: "Highlight",
						borderColor: "Highlight",
					},
					"&:dark:forced-colors:indeterminate": {
						backgroundColor: "Highlight",
						borderColor: "Highlight",
					},
					"&:dark:forced-colors:disabled": {
						borderColor: "GrayText",
					},
					"&:dark:forced-colors:disabled:checked": {
						backgroundColor: "GrayText",
						borderColor: "GrayText",
					},
					"&:dark:forced-colors:disabled:indeterminate": {
						backgroundColor: "GrayText",
						borderColor: "GrayText",
					},
				},
			},
			// Hook classes for the indicator's size, which the `setup` callback
			// styles per size.
			{ match: { size: "xs" as const }, className: "-size-xs" },
			{ match: { size: "sm" as const }, className: "-size-sm" },
			{ match: { size: "md" as const }, className: "-size-md" },
			{ match: { size: "lg" as const }, className: "-size-lg" },
			{ match: { size: "xl" as const }, className: "-size-xl" },
		],
		defaultVariants: {
			color: "neutral",
			size: "md",
		},
	},
	(s) => {
		const { selector } = s;

		// Out of the label's flow, so it sits where the box starts, at the box's
		// offset, and the label's gap stays between the box and the text. Inside
		// the box's border, so the marks keep their size and place in the fill.
		selector('.checkbox [data-slot="indicator"]', {
			position: "absolute",
			boxSizing: "border-box",
			padding: "@border-width.thin",
			pointerEvents: "none",
			color: "@color.white",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "2",
			strokeLinecap: "round",
			strokeLinejoin: "round",
			"@media (forced-colors: active)": {
				color: "HighlightText",
			},
		});

		for (const [size, box] of Object.entries(boxes)) {
			selector(`.checkbox:has(.checkbox-field.-size-${size}) [data-slot="indicator"]`, box);
		}

		// One mark at a time, and none on an unchecked box. The browser clears
		// `:indeterminate` on the first click, and the dash wins over the check.
		selector('.checkbox [data-slot="indicator"] > [data-mark]', {
			display: "none",
		});
		selector(
			'.checkbox:has(.checkbox-field:checked:not(:indeterminate)) [data-slot="indicator"] > [data-mark="check"], .checkbox:has(.checkbox-field:indeterminate) [data-slot="indicator"] > [data-mark="dash"]',
			{
				display: "inline",
			},
		);

		// A disabled box's fill is `GrayText` in forced colors mode.
		selector('.checkbox:has(.checkbox-field:disabled) [data-slot="indicator"]', {
			"@media (forced-colors: active)": {
				color: "Canvas",
			},
		});
	},
);
