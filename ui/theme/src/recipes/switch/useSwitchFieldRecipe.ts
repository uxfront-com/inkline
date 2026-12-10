import { createUseRecipe } from "@styleframe/theme";

/**
 * Switch field recipe — sits on the native `<input type="checkbox" role="switch">`,
 * and draws the `[data-slot="track"]` and the `[data-slot="thumb"]` inside it,
 * which follow the input in the `switch` label.
 *
 * The input lies over the track, invisible, with the track's size, so a press
 * on the track lands on the real control. The track is a full-radius pill, and
 * the thumb a circle inside it, 0.125rem from its border. The native element
 * drives every state, and the `setup` callback draws each one on the track and
 * the thumb, read through the label with `:has()`, since Angular renders a host
 * element around the input. `:checked` fills the track with `@color.primary` and
 * moves the thumb from the inline start to the inline end, so on and off differ
 * by more than color, and the thumb mirrors in right-to-left layouts. Sizes are
 * in `rem`, so the switch grows with the text. The track takes no pointer
 * events, so a press still reaches the input.
 *
 * States are read from the attributes on the `<input>`: `:focus-visible` draws a
 * `@color.focus` ring around the track, `[aria-invalid="true"]` an error border
 * doubled by an inset shadow, `[aria-readonly="true"]` a dashed border, and
 * `:disabled` dims it. None of them changes the switch's size. With less
 * motion, the thumb jumps rather than slides.
 *
 * The `color` axis sets the *unchecked* track, which keeps 3:1 against the page
 * in both themes, with a thumb at 3:1 against it. `neutral` is the same in both
 * themes; `light` and `dark` are fixed. The on-track is always `@color.primary`
 * with a white thumb. The `color` and `size` axes reach the track through the
 * `-color-*` and `-size-*` marker classes they add to the input.
 *
 * Forced colors mode would paint the track over with the page's background and
 * hide the thumb, so the track opts out of it and every state is drawn in
 * system colors. Those rules come last, and each matches at least the
 * specificity of the rule it replaces, so it wins.
 */

// The track at each size, which the input takes too, and the thumb inside it.
const tracks = {
	xs: { width: "1.75rem", height: "1rem" },
	sm: { width: "2rem", height: "1.125rem" },
	md: { width: "2.25rem", height: "1.25rem" },
	lg: { width: "2.75rem", height: "1.5rem" },
	xl: { width: "3.25rem", height: "1.75rem" },
};
const thumbs = { xs: "0.75rem", sm: "0.875rem", md: "1rem", lg: "1.25rem", xl: "1.5rem" };

// The gap between the thumb and the track's border.
const thumbOffset = "0.125rem";

// The unchecked track of each color, and its thumb.
const colors = {
	// Light track — fixed across themes. Its border marks it on a light page,
	// and its darker thumb keeps 3:1 against it.
	light: {
		track: { backgroundColor: "@color.gray-200", borderColor: "@color.gray-500" },
		thumb: "@color.gray-600",
	},
	// Dark track — fixed across themes. Its lighter border marks it on a dark
	// page.
	dark: {
		track: { backgroundColor: "@color.gray-700", borderColor: "@color.gray-450" },
		thumb: "@color.white",
	},
	// Neutral track — one gray that keeps 3:1 against the page in both themes,
	// and against its white thumb.
	neutral: {
		track: { backgroundColor: "@color.gray-450", borderColor: "@color.gray-450" },
		thumb: "@color.white",
	},
};

// A track or thumb rule for a state of the field.
const when = (state: string, part: "track" | "thumb") =>
	`.switch:has(.switch-field${state}) [data-slot="${part}"]`;

export const useSwitchFieldRecipe = createUseRecipe(
	"switch-field",
	{
		base: {
			appearance: "none",
			WebkitAppearance: "none",
			boxSizing: "border-box",
			// Over the track, which starts the label, centered on it as the track is.
			position: "absolute",
			insetInlineStart: "0",
			top: "0",
			bottom: "0",
			marginBlock: "auto",
			opacity: "0",
			cursor: "pointer",
			"&:aria-readonly": {
				cursor: "default",
			},
			"&:disabled": {
				cursor: "not-allowed",
			},
		},
		variants: {
			color: {
				light: {},
				dark: {},
				neutral: {},
			},
			size: tracks,
		},
		compoundVariants: [
			// Hook classes for the track's color and size, which the `setup`
			// callback draws.
			{ match: { color: "light" as const }, className: "-color-light" },
			{ match: { color: "dark" as const }, className: "-color-dark" },
			{ match: { color: "neutral" as const }, className: "-color-neutral" },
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

		selector('.switch [data-slot="track"]', {
			position: "relative",
			display: "inline-block",
			boxSizing: "border-box",
			flexShrink: "0",
			borderWidth: "@border-width.thin",
			borderStyle: "@border-style.solid",
			borderRadius: "@border-radius.full",
			pointerEvents: "none",
			transitionProperty: "background-color, border-color",
			transitionDuration: "150ms",
			transitionTimingFunction: "@easing.ease-in-out",
		});

		// The thumb starts at the inline start, so it flips on its own in
		// right-to-left layouts, where on is on the left.
		selector('.switch [data-slot="thumb"]', {
			position: "absolute",
			insetInlineStart: thumbOffset,
			top: "0",
			bottom: "0",
			marginBlock: "auto",
			borderRadius: "@border-radius.full",
			backgroundColor: "@color.white",
			transitionProperty: "inset-inline-start",
			transitionDuration: "150ms",
			transitionTimingFunction: "@easing.ease-in-out",
			// The thumb jumps rather than slides.
			"@media (prefers-reduced-motion: reduce)": {
				transitionProperty: "none",
			},
		});

		for (const [size, track] of Object.entries(tracks)) {
			const thumb = thumbs[size as keyof typeof thumbs];
			selector(when(`.-size-${size}`, "track"), track);
			selector(when(`.-size-${size}`, "thumb"), { width: thumb, height: thumb });
			// On, the thumb moves to the inline end.
			selector(when(`.-size-${size}:checked`, "thumb"), {
				insetInlineStart: `calc(100% - ${thumb} - ${thumbOffset})`,
			});
		}

		for (const [color, { track, thumb }] of Object.entries(colors)) {
			selector(when(`.-color-${color}`, "track"), {
				...track,
				// With more contrast, the neutral border takes the text color.
				// `light` and `dark` keep their own fixed border, which holds 3:1
				// against the page in both themes.
				...(color === "neutral" && {
					"@media (prefers-contrast: more)": { borderColor: "@color.text" },
				}),
			});
			if (thumb !== "@color.white") {
				selector(when(`.-color-${color}`, "thumb"), { backgroundColor: thumb });
			}
		}

		// The states below tie with the colors on specificity, so they come after
		// them, and each wins.
		selector(when(":checked", "track"), {
			backgroundColor: "@color.primary",
			borderColor: "@color.primary",
		});
		selector(when(":checked", "thumb"), {
			backgroundColor: "@color.white",
		});
		selector(when(":focus-visible", "track"), {
			outlineWidth: "2px",
			outlineStyle: "solid",
			outlineColor: "@color.focus",
			outlineOffset: "2px",
		});
		selector(when('[aria-invalid="true"]', "track"), {
			borderColor: "@color.error",
			boxShadow: "inset 0 0 0 1px @color.error",
		});
		// The fill stops at the border, so the dashes show against the page.
		selector(when('[aria-readonly="true"]', "track"), {
			borderStyle: "@border-style.dashed",
			backgroundClip: "padding-box",
		});
		selector(when(":disabled", "track"), {
			opacity: "0.5",
		});

		// Forced colors: the track and the thumb keep their own colors, in system
		// colors. The `[type="checkbox"]` attribute lifts the unchecked rules to
		// the colors' specificity, and they come after them.
		const forced = "@media (forced-colors: active)";
		selector(when('[type="checkbox"]', "track"), {
			[forced]: {
				forcedColorAdjust: "none",
				backgroundColor: "Canvas",
				borderColor: "CanvasText",
			},
		});
		selector(when('[type="checkbox"]', "thumb"), {
			[forced]: { backgroundColor: "CanvasText" },
		});
		selector(when(":checked", "track"), {
			[forced]: { backgroundColor: "Highlight", borderColor: "Highlight" },
		});
		selector(when(":checked", "thumb"), {
			[forced]: { backgroundColor: "HighlightText" },
		});
		// Invalid keeps its second pixel of border, which tells it apart without
		// color, around the Highlight fill too.
		selector(when('[aria-invalid="true"]', "track"), {
			[forced]: { borderColor: "CanvasText", boxShadow: "inset 0 0 0 1px CanvasText" },
		});
		selector(when(":focus-visible", "track"), {
			[forced]: { outlineColor: "Highlight" },
		});
		// Disabled can't show through opacity here, so it turns GrayText.
		selector(when(":disabled", "track"), {
			[forced]: {
				backgroundColor: "Canvas",
				borderColor: "GrayText",
				boxShadow: "none",
				opacity: "1",
			},
		});
		selector(when(":disabled", "thumb"), {
			[forced]: { backgroundColor: "GrayText" },
		});
	},
);
