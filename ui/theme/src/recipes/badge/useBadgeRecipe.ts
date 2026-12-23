import { createUseRecipe } from "@styleframe/theme";

export const colors = ["primary", "secondary", "success", "info", "warning", "error"] as const;

export const variants = ["solid", "outline", "soft", "subtle"] as const;

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

type Color = (typeof colors)[number];
type Size = (typeof sizes)[number];

/**
 * Warning is a light color, so white text on it, or warning text on the page,
 * would fall below 4.5:1. It takes darker levels, as on the Button.
 */
const solidText = (color: Color) => (color === "warning" ? "@color.warning-900" : "@color.white");
const outlineText = (color: Color) =>
	color === "warning" ? "@color.warning-700" : `@color.${color}`;

/**
 * Each size's padding, in spacing steps, and its minimum height. The height is
 * the Open Components standard's, and sits below what the padding and the text
 * add up to, so it holds the badge open without making any size taller.
 */
const sizeSteps = {
	xs: { block: 0.125, inline: 0.25, gap: 0.125, height: "1.125rem" },
	sm: { block: 0.25, inline: 0.375, gap: 0.25, height: "1.25rem" },
	md: { block: 0.375, inline: 0.5, gap: 0.375, height: "1.5rem" },
	lg: { block: 0.5, inline: 0.625, gap: 0.5, height: "1.75rem" },
	xl: { block: 0.625, inline: 0.75, gap: 0.625, height: "2rem" },
} satisfies Record<Size, { block: number; inline: number; gap: number; height: string }>;

const step = (count: number) => `calc(@spacing * ${count})`;

/** The recipe's own value for a property, until a class sets the badge's token for it. */
const token = (name: string, value: string) => `var(--badge--${name}, ${value})`;
const background = (value: string) => token("background", value);
const text = (value: string) => token("color", value);
const border = (value: string) => token("border-color", value);

/** The spacing of one size, which its font size and radius join in the recipe. */
const sizeSpacing = (size: Size) => {
	const { block, inline, gap, height } = sizeSteps[size];
	return {
		minHeight: token("height", height),
		paddingTop: `@${block}`,
		paddingBottom: `@${block}`,
		paddingLeft: token("padding", step(inline)),
		paddingRight: token("padding", step(inline)),
		gap: token("gap", step(gap)),
	};
};

/**
 * Badge recipe: a short text that shows a status or a count, with color,
 * variant and size axes.
 *
 * The parts are styled by the `data-slot` `IBadge` renders: `leading`, `label`
 * and `accessible-label`. The accessible label, and the label of a badge with
 * `data-icon-only`, are hidden from view and still read.
 *
 * A class of yours can replace the look through nine tokens:
 * `--badge--height`, `--badge--padding`, `--badge--gap`, `--badge--radius`,
 * `--badge--font-size`, `--badge--icon--size`, `--badge--background`,
 * `--badge--color` and `--badge--border-color`. The recipe reads them and
 * never sets them, so one class wins in every color, size and theme.
 *
 * The parts' selectors can't be written as recipe keys, so they're declared
 * in the `setup` callback.
 */
export const useBadgeRecipe = createUseRecipe(
	"badge",
	{
		base: {
			// The containing block of the hidden text.
			position: "relative",
			display: "inline-flex",
			// In a narrow row, the text around it gives way, so its own is never cut off.
			flexShrink: "0",
			borderWidth: "@border-width.thin",
			borderStyle: "@border-style.solid",
			// Forced colors mode draws a transparent border too, so every badge keeps its edge.
			borderColor: border("transparent"),
			alignItems: "center",
			fontWeight: "@font-weight.medium",
			fontSize: token("font-size", "@font-size.sm"),
			lineHeight: "1",
			whiteSpace: "nowrap",
			...sizeSpacing("sm"),
			borderRadius: token("radius", "@border-radius.md"),
		},
		variants: {
			color: {
				primary: {},
				secondary: {},
				success: {},
				info: {},
				warning: {},
				error: {},
				light: {},
				dark: {},
				neutral: {},
			},
			variant: {
				solid: {},
				outline: {},
				soft: {},
				subtle: {},
			},
			size: {
				xs: {
					fontSize: token("font-size", "@font-size.2xs"),
					lineHeight: "@line-height.normal",
					...sizeSpacing("xs"),
					borderRadius: token("radius", "@border-radius.sm"),
				},
				sm: {
					fontSize: token("font-size", "@font-size.xs"),
					lineHeight: "@line-height.tight",
					...sizeSpacing("sm"),
					borderRadius: token("radius", "@border-radius.md"),
				},
				md: {
					fontSize: token("font-size", "@font-size.sm"),
					...sizeSpacing("md"),
					borderRadius: token("radius", "@border-radius.md"),
				},
				lg: {
					fontSize: token("font-size", "@font-size.md"),
					...sizeSpacing("lg"),
					borderRadius: token("radius", "@border-radius.md"),
				},
				xl: {
					fontSize: token("font-size", "@font-size.lg"),
					...sizeSpacing("xl"),
					borderRadius: token("radius", "@border-radius.lg"),
				},
			},
		},
		compoundVariants: [
			...colors.flatMap((color) => [
				{
					match: { color, variant: "solid" as const },
					css: {
						background: background(`@color.${color}`),
						color: text(solidText(color)),
						borderColor: border(`@color.${color}-shade-50`),
						"&:dark": {
							borderColor: border(`@color.${color}-tint-50`),
						},
					},
				},
				{
					match: { color, variant: "outline" as const },
					css: {
						color: text(outlineText(color)),
						borderColor: border(`@color.${color}`),
						"&:dark": {
							color: text(`@color.${color}-400`),
						},
					},
				},
				{
					match: { color, variant: "soft" as const },
					css: {
						background: background(`@color.${color}-100`),
						color: text(`@color.${color}-700`),
						"&:dark": {
							background: background(`@color.${color}-800`),
							color: text(`@color.${color}-400`),
						},
					},
				},
				{
					match: { color, variant: "subtle" as const },
					css: {
						background: background(`@color.${color}-100`),
						color: text(`@color.${color}-700`),
						borderColor: border(`@color.${color}-300`),
						"&:dark": {
							background: background(`@color.${color}-800`),
							color: text(`@color.${color}-400`),
							borderColor: border(`@color.${color}-600`),
						},
					},
				},
			]),

			// Light color (neutral light-mode values, fixed across themes)
			{
				match: { color: "light" as const, variant: "solid" as const },
				css: {
					background: background("@color.white"),
					color: text("@color.text"),
					borderColor: border("@color.gray-200"),
					"&:dark": {
						background: background("@color.white"),
						color: text("@color.text-inverted"),
						borderColor: border("@color.gray-200"),
					},
				},
			},
			{
				match: { color: "light" as const, variant: "outline" as const },
				css: {
					color: text("@color.text-inverted"),
					borderColor: border("@color.gray-300"),
					"&:dark": {
						color: text("@color.text"),
						borderColor: border("@color.gray-300"),
					},
				},
			},
			{
				match: { color: "light" as const, variant: "soft" as const },
				css: {
					background: background("@color.gray-100"),
					color: text("@color.gray-700"),
					"&:dark": {
						background: background("@color.gray-100"),
						color: text("@color.gray-700"),
					},
				},
			},
			{
				match: { color: "light" as const, variant: "subtle" as const },
				css: {
					background: background("@color.gray-100"),
					color: text("@color.gray-700"),
					borderColor: border("@color.gray-300"),
					"&:dark": {
						background: background("@color.gray-100"),
						color: text("@color.gray-700"),
						borderColor: border("@color.gray-300"),
					},
				},
			},

			// Dark color (neutral dark-mode values, fixed across themes)
			{
				match: { color: "dark" as const, variant: "solid" as const },
				css: {
					background: background("@color.gray-900"),
					color: text("@color.white"),
					borderColor: border("@color.gray-800"),
					"&:dark": {
						background: background("@color.gray-900"),
						color: text("@color.white"),
						borderColor: border("@color.gray-800"),
					},
				},
			},
			{
				match: { color: "dark" as const, variant: "outline" as const },
				css: {
					color: text("@color.text"),
					borderColor: border("@color.gray-600"),
					"&:dark": {
						color: text("@color.text-inverted"),
						borderColor: border("@color.gray-600"),
					},
				},
			},
			{
				match: { color: "dark" as const, variant: "soft" as const },
				css: {
					background: background("@color.gray-800"),
					color: text("@color.gray-300"),
					"&:dark": {
						background: background("@color.gray-800"),
						color: text("@color.gray-300"),
					},
				},
			},
			{
				match: { color: "dark" as const, variant: "subtle" as const },
				css: {
					background: background("@color.gray-800"),
					color: text("@color.gray-300"),
					borderColor: border("@color.gray-600"),
					"&:dark": {
						background: background("@color.gray-800"),
						color: text("@color.gray-300"),
						borderColor: border("@color.gray-600"),
					},
				},
			},

			// Neutral color (light in light mode, dark in dark mode)
			{
				match: { color: "neutral" as const, variant: "solid" as const },
				css: {
					background: background("@color.white"),
					color: text("@color.text"),
					borderColor: border("@color.gray-200"),
					"&:dark": {
						background: background("@color.gray-900"),
						color: text("@color.white"),
						borderColor: border("@color.gray-800"),
					},
				},
			},
			{
				match: { color: "neutral" as const, variant: "outline" as const },
				css: {
					color: text("@color.text"),
					borderColor: border("@color.gray-300"),
					"&:dark": {
						color: text("@color.gray-200"),
						borderColor: border("@color.gray-600"),
					},
				},
			},
			{
				match: { color: "neutral" as const, variant: "soft" as const },
				css: {
					background: background("@color.gray-100"),
					color: text("@color.gray-700"),
					"&:dark": {
						background: background("@color.gray-800"),
						color: text("@color.gray-300"),
					},
				},
			},
			{
				match: { color: "neutral" as const, variant: "subtle" as const },
				css: {
					background: background("@color.gray-100"),
					color: text("@color.gray-700"),
					borderColor: border("@color.gray-300"),
					"&:dark": {
						background: background("@color.gray-800"),
						color: text("@color.gray-300"),
						borderColor: border("@color.gray-600"),
					},
				},
			},
		],
		defaultVariants: {
			color: "neutral",
			variant: "solid",
			size: "sm",
		},
	},
	({ selector }) => {
		// The icon takes the text's size, so it never makes the badge taller.
		const iconSize = token("icon--size", "1em");
		const leading = '.badge > [data-slot="leading"]';
		selector(leading, {
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			flexShrink: "0",
		});
		selector(`${leading} > *`, {
			width: iconSize,
			height: iconSize,
		});

		// An icon-only badge is square: its inline padding is its block padding, and
		// its icon sits in a box as wide as the line is tall. These rules outrank the
		// size's padding utilities.
		for (const size of sizes) {
			selector(`.badge[data-icon-only][data-size="${size}"]`, {
				paddingInline: step(sizeSteps[size].block),
			});
		}
		selector(`.badge[data-icon-only] > [data-slot="leading"]`, {
			width: `max(1lh, ${iconSize})`,
			height: `max(1lh, ${iconSize})`,
		});

		// Hidden from view, and still in the accessibility tree.
		selector(
			'.badge > [data-slot="accessible-label"], .badge[data-icon-only] > [data-slot="label"]',
			{
				position: "absolute",
				width: "1px",
				height: "1px",
				padding: "0",
				margin: "-1px",
				overflow: "hidden",
				clipPath: "inset(50%)",
				whiteSpace: "nowrap",
				borderWidth: "0",
			},
		);
	},
);
