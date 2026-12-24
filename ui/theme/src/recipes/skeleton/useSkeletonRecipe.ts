import { createUseRecipe } from "@styleframe/theme";

const FORCED_COLORS = "@media (forced-colors: active)";
const MORE_CONTRAST = "@media (prefers-contrast: more)";
const REDUCED_MOTION = "@media (prefers-reduced-motion: reduce)";

const TEXT = '.skeleton[data-shape="text"]';
const LINE = `${TEXT} > [data-slot="line"]`;

/**
 * Skeleton loading placeholder recipe.
 * Displays a gray block that pulses twice, for 4 seconds, and then rests.
 *
 * Its gray has at least 1.4:1 on a page and on a card, and 3:1 with no pulse for people who ask for
 * more contrast.
 *
 * With `size: "auto"` and a `data-shape`, as `ISkeleton` renders it, it takes its size from what it
 * stands in for. `text` draws a bar on each `data-slot="line"` inside it, and each line is as tall as
 * a line of the text around it. `circle` and `block` have a default size, which any class overrides.
 */
export const useSkeletonRecipe = createUseRecipe(
	"skeleton",
	{
		base: {
			display: "block",
			background: "@color.gray-200",
			borderRadius: "@border-radius.md",
			animationName: "skeleton-pulse",
			animationDuration: "2s",
			animationTimingFunction: "@easing.ease-in-out",
			animationIterationCount: "2",
			"&:dark": {
				background: "@color.gray-700",
			},
			"&:contrast-more": {
				background: "@color.gray-500",
			},
			// The dark fill is more specific than the one for more contrast, so it needs its own.
			"&:dark:contrast-more": {
				background: "@color.gray-500",
			},
		},
		variants: {
			size: {
				auto: {},
				xs: { height: "@0.5" },
				sm: { height: "@0.75" },
				md: { height: "@1" },
				lg: { height: "@1.5" },
				xl: { height: "@2" },
			},
			rounded: {
				true: { borderRadius: "@border-radius.full" },
				false: {},
			},
		},
		defaultVariants: {
			size: "md",
			rounded: "false",
		},
	},
	(s) => {
		s.keyframes("skeleton-pulse", {
			"0%, 100%": { opacity: "1" },
			"50%": { opacity: "0.5" },
		});

		// The class is there three times, so these win over the recipe's own utility classes, the dark
		// ones included.
		s.selector(".skeleton.skeleton.skeleton", {
			[REDUCED_MOTION]: {
				animationName: "none",
			},
			// Fading to half would take the contrast away again.
			[MORE_CONTRAST]: {
				animationName: "none",
			},
			// Forced colors drop every background but a system color.
			[FORCED_COLORS]: {
				backgroundColor: "GrayText",
			},
		});

		// The root holds the color, and only the bars paint it. A background clipped to text shows
		// nothing where there's no text to see, so the root and its lines pass the color on unpainted.
		s.selector(`.skeleton${TEXT}, ${LINE}`, {
			backgroundClip: "text",
		});
		// A line holds a zero-width space, so it's a real line of the text around it, and exactly as
		// tall. The bar is painted over it and takes no room.
		s.selector(LINE, {
			position: "relative",
			display: "block",
			backgroundColor: "inherit",
			borderRadius: "inherit",
		});
		s.selector(`${LINE}::before`, {
			content: String.raw`"\200b"`,
		});
		s.selector(`${LINE}::after`, {
			content: '""',
			position: "absolute",
			insetInline: "0",
			insetBlockStart: "calc(50% - 0.375em)",
			blockSize: "0.75em",
			backgroundColor: "inherit",
			borderRadius: "inherit",
		});
		// The last of several lines ends early, as in a paragraph.
		s.selector(`${LINE}:last-child:not(:first-child)`, {
			inlineSize: "60%",
		});

		// These have no specificity, so any class sets another size.
		s.selector(':where(.skeleton[data-shape="circle"])', {
			flexShrink: "0",
			width: "2.5rem",
			// With `auto`, a row that stretches its items would pull it out of round.
			height: "fit-content",
			aspectRatio: "1",
		});
		s.selector(':where(.skeleton[data-shape="block"])', {
			width: "100%",
			height: "100%",
		});
	},
);
