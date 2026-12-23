import type { Styleframe } from "@styleframe/core";
import { createUseRecipe } from "@styleframe/theme";
import type { RecipeConfig } from "@styleframe/theme";

/**
 * Shared recipe-definition builders for sectioned overlay components
 * (dialog, drawer). Co-located in the canonical `dialog/` folder and imported by
 * siblings via relative path — mirroring `input/createFieldRecipe.ts`.
 *
 * The `${name}` parameter prefixes both the recipe name and the setup selectors
 * so each consumer (`dialog`, `drawer`) gets its own class namespace while
 * sharing identical CSS.
 */

/**
 * Container surface colors — background / text / border for the panel itself.
 * Shared by the dialog and drawer container recipes. The `neutral` soft panel
 * gains a border in the dark theme, where the backdrop barely dims a dark page.
 */
export const overlaySurfaceCompoundVariants: NonNullable<RecipeConfig["compoundVariants"]> = [
	// Light color (neutral light-mode values, fixed across themes)
	{
		match: { color: "light", variant: "solid" },
		css: {
			background: "@color.white",
			color: "@color.text",
			borderColor: "@color.gray-200",
			"&:dark": {
				background: "@color.white",
				color: "@color.text-inverted",
				borderColor: "@color.gray-200",
			},
		},
	},
	{
		match: { color: "light", variant: "soft" },
		css: {
			background: "@color.gray-50",
			color: "@color.gray-700",
			"&:dark": {
				background: "@color.gray-50",
				color: "@color.gray-700",
			},
		},
	},
	{
		match: { color: "light", variant: "subtle" },
		css: {
			background: "@color.gray-50",
			color: "@color.gray-700",
			borderColor: "@color.gray-200",
			"&:dark": {
				background: "@color.gray-50",
				color: "@color.gray-700",
				borderColor: "@color.gray-200",
			},
		},
	},

	// Dark color (neutral dark-mode values, fixed across themes)
	{
		match: { color: "dark", variant: "solid" },
		css: {
			background: "@color.gray-900",
			color: "@color.text-inverted",
			borderColor: "@color.gray-700",
			"&:dark": {
				background: "@color.gray-900",
				color: "@color.text",
				borderColor: "@color.gray-700",
			},
		},
	},
	{
		match: { color: "dark", variant: "soft" },
		css: {
			background: "@color.gray-800",
			color: "@color.gray-300",
			"&:dark": {
				background: "@color.gray-800",
				color: "@color.gray-300",
			},
		},
	},
	{
		match: { color: "dark", variant: "subtle" },
		css: {
			background: "@color.gray-800",
			color: "@color.gray-300",
			borderColor: "@color.gray-700",
			"&:dark": {
				background: "@color.gray-800",
				color: "@color.gray-300",
				borderColor: "@color.gray-700",
			},
		},
	},

	// Neutral color (adaptive: light in light mode, dark in dark mode)
	{
		match: { color: "neutral", variant: "solid" },
		css: {
			background: "@color.white",
			color: "@color.text",
			borderColor: "@color.gray-200",
			"&:dark": {
				background: "@color.gray-900",
				color: "@color.white",
				borderColor: "@color.gray-700",
			},
		},
	},
	{
		match: { color: "neutral", variant: "soft" },
		css: {
			background: "@color.gray-50",
			color: "@color.gray-700",
			"&:dark": {
				background: "@color.gray-800",
				color: "@color.gray-300",
				borderColor: "@color.gray-700",
			},
		},
	},
	{
		match: { color: "neutral", variant: "subtle" },
		css: {
			background: "@color.gray-50",
			color: "@color.gray-700",
			borderColor: "@color.gray-200",
			"&:dark": {
				background: "@color.gray-800",
				color: "@color.gray-300",
				borderColor: "@color.gray-700",
			},
		},
	},
];

/**
 * Header / footer separator border colors. The `soft` variant hides the
 * separators; `solid`/`subtle` show them.
 */
const overlaySeparatorCompoundVariants: NonNullable<RecipeConfig["compoundVariants"]> = [
	// Light
	{
		match: { color: "light", variant: "solid" },
		css: {
			borderTopColor: "@color.gray-200",
			borderBottomColor: "@color.gray-200",
			"&:dark": {
				borderTopColor: "@color.gray-200",
				borderBottomColor: "@color.gray-200",
			},
		},
	},
	{
		match: { color: "light", variant: "soft" },
		css: {
			borderTopColor: "transparent",
			borderBottomColor: "transparent",
			"&:dark": {
				borderTopColor: "transparent",
				borderBottomColor: "transparent",
			},
		},
	},
	{
		match: { color: "light", variant: "subtle" },
		css: {
			borderTopColor: "@color.gray-200",
			borderBottomColor: "@color.gray-200",
			"&:dark": {
				borderTopColor: "@color.gray-200",
				borderBottomColor: "@color.gray-200",
			},
		},
	},

	// Dark
	{
		match: { color: "dark", variant: "solid" },
		css: {
			borderTopColor: "@color.gray-700",
			borderBottomColor: "@color.gray-700",
			"&:dark": {
				borderTopColor: "@color.gray-700",
				borderBottomColor: "@color.gray-700",
			},
		},
	},
	{
		match: { color: "dark", variant: "soft" },
		css: {
			borderTopColor: "transparent",
			borderBottomColor: "transparent",
			"&:dark": {
				borderTopColor: "transparent",
				borderBottomColor: "transparent",
			},
		},
	},
	{
		match: { color: "dark", variant: "subtle" },
		css: {
			borderTopColor: "@color.gray-700",
			borderBottomColor: "@color.gray-700",
			"&:dark": {
				borderTopColor: "@color.gray-700",
				borderBottomColor: "@color.gray-700",
			},
		},
	},

	// Neutral
	{
		match: { color: "neutral", variant: "solid" },
		css: {
			borderTopColor: "@color.gray-200",
			borderBottomColor: "@color.gray-200",
			"&:dark": {
				borderTopColor: "@color.gray-700",
				borderBottomColor: "@color.gray-700",
			},
		},
	},
	{
		match: { color: "neutral", variant: "soft" },
		css: {
			borderTopColor: "transparent",
			borderBottomColor: "transparent",
			"&:dark": {
				borderTopColor: "transparent",
				borderBottomColor: "transparent",
			},
		},
	},
	{
		match: { color: "neutral", variant: "subtle" },
		css: {
			borderTopColor: "@color.gray-200",
			borderBottomColor: "@color.gray-200",
			"&:dark": {
				borderTopColor: "@color.gray-700",
				borderBottomColor: "@color.gray-700",
			},
		},
	},
];

/** Padding / gap sizes shared by the header and footer sections. */
const sectionSizeVariants = {
	sm: {
		paddingTop: "@0.5",
		paddingBottom: "@0.5",
		paddingInlineStart: "@0.75",
		paddingInlineEnd: "@0.75",
		gap: "@0.5",
	},
	md: {
		paddingTop: "@0.75",
		paddingBottom: "@0.75",
		paddingInlineStart: "@1",
		paddingInlineEnd: "@1",
		gap: "@0.75",
	},
	lg: {
		paddingTop: "@1",
		paddingBottom: "@1",
		paddingInlineStart: "@1.25",
		paddingInlineEnd: "@1.25",
		gap: "@1",
	},
};

const colorVariants = {
	light: {},
	dark: {},
	neutral: {},
};

const styleVariants = {
	solid: {},
	soft: {},
	subtle: {},
};

const sectionDefaultVariants = {
	color: "neutral",
	variant: "solid",
	size: "md",
} as const;

/**
 * Header recipe (`${name}-header`) — top section with a bottom separator.
 * It never shrinks, so the title stays in view while the body scrolls.
 * The setup callback hides separators when the header is the first/last child.
 */
export function createOverlayHeaderRecipe(name: string) {
	return createUseRecipe(
		`${name}-header`,
		{
			base: {
				display: "flex",
				alignItems: "center",
				flexShrink: "0",
				gap: "@0.75",
				paddingTop: "@0.75",
				paddingBottom: "@0.75",
				paddingInlineStart: "@1",
				paddingInlineEnd: "@1",
				borderTopWidth: "@border-width.thin",
				borderTopStyle: "@border-style.solid",
				borderTopColor: "transparent",
				borderBottomWidth: "@border-width.thin",
				borderBottomStyle: "@border-style.solid",
				borderBottomColor: "transparent",
			},
			variants: {
				color: colorVariants,
				variant: styleVariants,
				size: sectionSizeVariants,
			},
			compoundVariants: overlaySeparatorCompoundVariants,
			defaultVariants: sectionDefaultVariants,
		},
		(s) => {
			s.selector(`.${name}-header:first-child`, {
				borderTopColor: "transparent",
			});
			s.selector(`.${name}-header:last-child`, {
				borderBottomColor: "transparent",
			});
		},
	);
}

/**
 * Footer recipe (`${name}-footer`) — bottom section with end-aligned actions
 * and a top separator. Its actions wrap onto a new row on a narrow screen, and
 * it never shrinks, so the actions stay in view while the body scrolls.
 */
export function createOverlayFooterRecipe(name: string) {
	return createUseRecipe(
		`${name}-footer`,
		{
			base: {
				display: "flex",
				alignItems: "center",
				justifyContent: "flex-end",
				flexWrap: "wrap",
				flexShrink: "0",
				gap: "@0.75",
				paddingTop: "@0.75",
				paddingBottom: "@0.75",
				paddingInlineStart: "@1",
				paddingInlineEnd: "@1",
				borderTopWidth: "@border-width.thin",
				borderTopStyle: "@border-style.solid",
				borderTopColor: "transparent",
				borderBottomWidth: "@border-width.thin",
				borderBottomStyle: "@border-style.solid",
				borderBottomColor: "transparent",
			},
			variants: {
				color: colorVariants,
				variant: styleVariants,
				size: sectionSizeVariants,
			},
			compoundVariants: overlaySeparatorCompoundVariants,
			defaultVariants: sectionDefaultVariants,
		},
		(s) => {
			s.selector(`.${name}-footer:first-child`, {
				borderTopColor: "transparent",
			});
			s.selector(`.${name}-footer:last-child`, {
				borderBottomColor: "transparent",
			});
		},
	);
}

/**
 * Body recipe (`${name}-body`) — main content area. No separators or compound
 * variants; size controls padding and gap. When the panel reaches its maximum
 * height, the body is the part that shrinks and scrolls.
 */
export function createOverlayBodyRecipe(name: string) {
	return createUseRecipe(`${name}-body`, {
		base: {
			display: "flex",
			flexDirection: "column",
			minHeight: "0",
			overflowY: "auto",
			gap: "@0.5",
			paddingTop: "@0.75",
			paddingBottom: "@0.75",
			paddingInlineStart: "@1",
			paddingInlineEnd: "@1",
		},
		variants: {
			color: colorVariants,
			variant: styleVariants,
			size: {
				sm: {
					paddingTop: "@0.5",
					paddingBottom: "@0.5",
					paddingInlineStart: "@0.75",
					paddingInlineEnd: "@0.75",
					gap: "@0.375",
				},
				md: {
					paddingTop: "@0.75",
					paddingBottom: "@0.75",
					paddingInlineStart: "@1",
					paddingInlineEnd: "@1",
					gap: "@0.5",
				},
				lg: {
					paddingTop: "@1",
					paddingBottom: "@1",
					paddingInlineStart: "@1.25",
					paddingInlineEnd: "@1.25",
					gap: "@0.75",
				},
			},
			fullscreen: {
				true: { flexGrow: "1" },
				false: {},
			},
		},
		defaultVariants: {
			...sectionDefaultVariants,
			fullscreen: "false",
		} as const,
	});
}

/** What dims the page behind an open panel. */
export const backdropColor = "rgba(0, 0, 0, 0.75)";

/**
 * Backdrop recipe (`${name}-overlay`) — the full-screen dimmed layer behind the
 * panel, for a panel outside the top layer. A native `<dialog>` has its own
 * `::backdrop`. No variants.
 */
export function createBackdropRecipe(name: string) {
	return createUseRecipe(`${name}-overlay`, {
		base: {
			position: "fixed",
			top: "0",
			right: "0",
			bottom: "0",
			left: "0",
			display: "flex",
			alignItems: "center",
			justifyContent: "center",
			background: backdropColor,
			zIndex: "1000",
		},
		variants: {},
		compoundVariants: [],
		defaultVariants: {},
	});
}

/** The padding of an overlay's parts at each size, as the header, body and footer recipes have it. */
const partPaddings = {
	sm: { block: "calc(@spacing * 0.5)", inline: "calc(@spacing * 0.75)" },
	md: { block: "calc(@spacing * 0.75)", inline: "@spacing" },
	lg: { block: "@spacing", inline: "calc(@spacing * 1.25)" },
};

/** The selector of an overlay's three parts, from the overlay's own. */
function parts(root: string): string {
	return ["header", "body", "actions"].map((part) => `${root} > [data-slot="${part}"]`).join(", ");
}

/**
 * Styles the parts inside a native `<dialog>` by their `data-slot`: the `header` with its `title`,
 * `close` and `description`, then the `body` and the `actions`. `root` is the selector of the
 * `<dialog>`, and its `data-size` sets the padding.
 */
export function styleOverlayParts({ selector }: Styleframe, root: string): void {
	// The title and the close button share the first row, and the description
	// runs under both.
	selector(`${root} > [data-slot="header"]`, {
		display: "grid",
		gridTemplateColumns: "minmax(0, 1fr) auto",
		alignItems: "start",
		columnGap: "calc(@spacing * 0.75)",
		rowGap: "calc(@spacing * 0.25)",
		flexShrink: "0",
	});
	selector(`${root} > [data-slot="header"] > [data-slot="title"]`, {
		margin: "0",
		fontSize: "@font-size.lg",
		fontWeight: "@font-weight.semibold",
		lineHeight: "@line-height.normal",
	});
	// Centered on the title's first line, with its icon at the edge of the content.
	// It's not a child selector, since Angular puts a host element around it.
	selector(`${root} > [data-slot="header"] [data-slot="close"]`, {
		marginBlock: "calc(@spacing * -0.1875)",
		marginInlineEnd: "calc(@spacing * -0.5)",
	});
	selector(`${root} > [data-slot="header"] > [data-slot="description"]`, {
		gridColumn: "1 / -1",
		margin: "0",
		fontSize: "@font-size.sm",
	});
	// The line above each part takes the panel's own border color, so it's
	// transparent where the panel's is.
	selector(`${root} > [data-slot="body"]`, {
		flex: "1 1 auto",
		minHeight: "0",
		overflowY: "auto",
		borderBlockStart: "@border-width.thin @border-style.solid",
		borderBlockStartColor: "inherit",
	});
	// The actions wrap onto a new row on a narrow screen.
	selector(`${root} > [data-slot="actions"]`, {
		display: "flex",
		flexWrap: "wrap",
		alignItems: "center",
		justifyContent: "flex-end",
		gap: "calc(@spacing * 0.75)",
		flexShrink: "0",
		borderBlockStart: "@border-width.thin @border-style.solid",
		borderBlockStartColor: "inherit",
	});
	// A `<form method="dialog">` around the actions lays them out as if it
	// weren't there.
	selector(`${root} > [data-slot="actions"] > form`, {
		display: "contents",
	});

	for (const [size, { block, inline }] of Object.entries(partPaddings)) {
		// `md` is the default, for a dialog with no `data-size`.
		selector(parts(size === "md" ? root : `${root}[data-size="${size}"]`), {
			paddingBlock: block,
			paddingInline: inline,
		});
	}
}
