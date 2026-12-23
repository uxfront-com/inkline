import { createUseRecipe } from "@styleframe/theme";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

const thumbSizeMap: Record<(typeof sizes)[number], string> = {
	xs: "@0.75",
	sm: "@1",
	md: "@1.25",
	lg: "@1.5",
	xl: "@2",
};

const FORCED_COLORS = "@media (forced-colors: active)";

const spacing = (multiple: string) => `calc(@spacing * ${multiple.slice(1)})`;

/** Each size's mark and its label's text. The rail and the thumb take theirs from their own recipes. */
const markSizes: Record<(typeof sizes)[number], { mark: string; fontSize: string }> = {
	xs: { mark: "0.125rem", fontSize: "@font-size.xs" },
	sm: { mark: "0.25rem", fontSize: "@font-size.sm" },
	md: { mark: "0.25rem", fontSize: "@font-size.sm" },
	lg: { mark: "0.25rem", fontSize: "@font-size.md" },
	xl: { mark: "0.25rem", fontSize: "@font-size.md" },
};

/**
 * `share` of the way along the track, measured to the middle of a thumb. Markup of your own with no
 * native input has no target size, so there it's a share of the whole track.
 */
const along = (share: string) =>
	`calc(${share} * (100% - var(--slider--target--size, 0px)) + var(--slider--target--size, 0px) / 2)`;

/**
 * Slider root recipe.
 * Positioning wrapper that lays out the track and the absolutely positioned
 * thumb. Owns orientation, the cross-axis clearance needed to fit the thumb,
 * and the disabled state, which dims every part. A `disabled` slider of your
 * own still hears the pointer, so ignore it in your script.
 *
 * It also lays out the parts `ISlider` renders, by their `data-slot`, once the
 * root holds a `control`: a native `<input type="range">`, or two for a range,
 * invisible over the `track`, its `fill`, a `thumb` for each and the `marks`.
 * The inputs take the presses, the drags and the keys, and the rest only draws
 * them, from `--slider--start` and `--slider--end`, which are 0 to 1 along the
 * track. Markup of your own without those attributes gets none of it.
 *
 * - The native thumb and the drawn one share a center, worked out from
 *   `--slider--target--size`: 24px or the drawn thumb's size, whichever is
 *   larger, and 44px or more on a touch screen (WCAG 2.5.8).
 * - In a range, each input is clipped halfway between the thumbs, so a press
 *   moves the nearer one, and two thumbs on one spot come apart either way. A
 *   drag goes on past the clip.
 * - A finger that crosses the slider still scrolls the page.
 *
 * Those selectors use `:has()`, sibling combinators and media queries, which are
 * raw CSS rather than registered modifiers, so they're declared in the `setup`
 * callback.
 */
export const useSliderRecipe = createUseRecipe(
	"slider",
	{
		base: {
			position: "relative",
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			userSelect: "none",
			touchAction: "pan-y",
		},
		variants: {
			orientation: {
				horizontal: {
					flexDirection: "row",
					width: "100%",
				},
				vertical: {
					flexDirection: "column",
					height: "100%",
					touchAction: "pan-x",
				},
			},
			size: {
				xs: { minHeight: "@0.75" },
				sm: { minHeight: "@1" },
				md: { minHeight: "@1.25" },
				lg: { minHeight: "@1.5" },
				xl: { minHeight: "@2" },
			},
			disabled: {
				true: {},
				false: {},
			},
		},
		compoundVariants: [
			// Vertical — move the thumb clearance from the block axis to the inline axis.
			...sizes.map((size) => ({
				match: {
					orientation: "vertical" as const,
					size,
				},
				css: {
					minHeight: "0",
					minWidth: thumbSizeMap[size],
				},
			})),

			// Disabled — dim the whole control. The native input blocks the interaction.
			{
				match: { disabled: "true" as const },
				css: {
					opacity: "0.5",
					cursor: "not-allowed",
				},
			},
		],
		defaultVariants: {
			orientation: "horizontal",
			size: "md",
			disabled: "false",
		},
	},
	(s) => {
		const { selector } = s;

		// Projects that replace the default colors may not define `color.focus`, so the ring falls
		// back to the primary color it references.
		const focusColor = s.root.variables.some((v) => v.name === "color.focus")
			? "@color.focus"
			: "@color.primary";

		const root = '.slider:has(> [data-slot="control"])';
		const range = ".slider[data-range]";
		const vertical = '.slider[data-orientation="vertical"]';
		const control = '> [data-slot="control"]';
		const track = '> [data-slot="track"]';
		const fill = `${track} > [data-slot="fill"]`;
		const thumb = '> [data-slot="thumb"]';
		const marks = '> [data-slot="marks"]';
		const mark = `${marks} > [data-slot="mark"]`;

		// Which way the slider runs: `1` to the right, `-1` to the left. It inherits from the closest
		// `dir`. `:dir()` won't do: a build can turn it into a list of `:lang()`s, which `dir` alone
		// doesn't match.
		selector('[dir="ltr"]', { "--slider--direction": "1" });
		selector('[dir="rtl"]', { "--slider--direction": "-1" });

		// The parts share the first cell of a grid, and the marks' labels take the second.
		selector(root, {
			"--slider--thumb--size": spacing(thumbSizeMap.md),
			"--slider--target--min-size": "1.5rem",
			"--slider--target--size": "max(var(--slider--target--min-size), var(--slider--thumb--size))",
			"--slider--mark--size": markSizes.md.mark,
			"--slider--midpoint": along("(var(--slider--start) + var(--slider--end)) / 2"),
			display: "grid",
			gridTemplate: '"track" var(--slider--target--size) "marks" auto / minmax(0, 1fr)',
			alignItems: "normal",
			justifyContent: "normal",
			boxSizing: "border-box",
			// So a parent that shrinks to its content doesn't leave it 0 pixels long.
			minWidth: "8rem",
			fontSize: markSizes.md.fontSize,
			"@media (any-pointer: coarse)": {
				"--slider--target--min-size": "2.75rem",
			},
		});
		selector(`${vertical}${root.slice(".slider".length)}`, {
			gridTemplate: '"track marks" minmax(0, 1fr) / var(--slider--target--size) auto',
			width: "fit-content",
			minWidth: "0",
			minHeight: "8rem",
		});
		for (const size of sizes) {
			selector(`.slider[data-size="${size}"]${root.slice(".slider".length)}`, {
				"--slider--thumb--size": spacing(thumbSizeMap[size]),
				"--slider--mark--size": markSizes[size].mark,
				fontSize: markSizes[size].fontSize,
			});
		}

		// The native input. Its thumb is as wide as the target, and the drawn one uses the same width
		// to work out where it sits, so the two are always in the same place.
		selector(`.slider ${control}`, {
			gridArea: "track",
			zIndex: "2",
			appearance: "none",
			WebkitAppearance: "none",
			boxSizing: "border-box",
			width: "100%",
			height: "100%",
			minWidth: "0",
			margin: "0",
			padding: "0",
			border: "0",
			background: "none",
			opacity: "0",
			cursor: "pointer",
			touchAction: "pan-y",
		});
		// Grows from the bottom up, whichever way the page reads.
		selector(`${vertical} ${control}`, {
			writingMode: "vertical-lr",
			direction: "rtl",
			touchAction: "pan-x",
		});
		selector(`.slider ${control}:disabled`, { cursor: "not-allowed" });
		selector(`.slider ${control}::-webkit-slider-runnable-track`, { blockSize: "100%" });
		selector(`.slider ${control}::-webkit-slider-thumb`, {
			appearance: "none",
			WebkitAppearance: "none",
			boxSizing: "border-box",
			width: "var(--slider--target--size)",
			height: "var(--slider--target--size)",
		});
		selector(`.slider ${control}::-moz-range-thumb`, {
			boxSizing: "border-box",
			width: "var(--slider--target--size)",
			height: "var(--slider--target--size)",
			border: "0",
		});

		// The part of a range past the midpoint, on the side the text ends, then on the side it starts.
		const pastEnd =
			"calc((100% - var(--slider--midpoint)) * (1 + var(--slider--direction, 1)) / 2)";
		const pastStart =
			"calc((100% - var(--slider--midpoint)) * (1 - var(--slider--direction, 1)) / 2)";
		const beforeStart = "calc(var(--slider--midpoint) * (1 + var(--slider--direction, 1)) / 2)";
		const beforeEnd = "calc(var(--slider--midpoint) * (1 - var(--slider--direction, 1)) / 2)";
		selector(`${range} ${control}:nth-of-type(1)`, {
			clipPath: `inset(0 ${pastEnd} 0 ${pastStart})`,
		});
		selector(`${range} ${control}:nth-of-type(2)`, {
			clipPath: `inset(0 ${beforeEnd} 0 ${beforeStart})`,
		});
		selector(`${range}[data-orientation="vertical"] ${control}:nth-of-type(1)`, {
			clipPath: "inset(calc(100% - var(--slider--midpoint)) 0 0 0)",
		});
		selector(`${range}[data-orientation="vertical"] ${control}:nth-of-type(2)`, {
			clipPath: "inset(0 0 var(--slider--midpoint) 0)",
		});

		selector(`.slider ${track}`, {
			gridArea: "track",
			position: "relative",
			alignSelf: "center",
		});
		selector(`${vertical} ${track}`, { alignSelf: "stretch", justifySelf: "center" });

		// From the edge with one value, and from thumb to thumb in a range. The end is measured from the
		// far side, so it's the rest of the track.
		selector(`.slider ${fill}`, {
			position: "absolute",
			insetBlock: "0",
			insetInlineStart: "0",
			insetInlineEnd: along("(1 - var(--slider--end))"),
		});
		selector(`${range} ${fill}`, { insetInlineStart: along("var(--slider--start)") });
		selector(`${vertical} ${fill}`, {
			insetInline: "0",
			top: along("(1 - var(--slider--end))"),
			bottom: "0",
			height: "auto",
		});
		selector(`${range}[data-orientation="vertical"] ${fill}`, {
			bottom: along("var(--slider--start)"),
		});

		// Pulled back by half of itself, so its center is the native thumb's.
		selector(`.slider ${thumb}`, {
			"--slider--thumb--share": "var(--slider--end)",
			gridArea: "track",
			position: "relative",
			zIndex: "1",
			alignSelf: "center",
			justifySelf: "start",
			insetInlineStart: along("var(--slider--thumb--share)"),
			marginInlineStart: "calc(var(--slider--thumb--size) / -2)",
		});
		selector(`${range} ${track} + [data-slot="thumb"]`, {
			"--slider--thumb--share": "var(--slider--start)",
		});
		selector(`${vertical} ${thumb}`, {
			alignSelf: "end",
			justifySelf: "center",
			insetInlineStart: "auto",
			marginInlineStart: "0",
			bottom: along("var(--slider--thumb--share)"),
			marginBottom: "calc(var(--slider--thumb--size) / -2)",
		});

		// Every mark sits in the same cell, so the marks are as tall, or as wide, as the biggest label.
		selector(`.slider ${marks}`, {
			gridArea: "marks",
			display: "grid",
			color: "@color.text",
			lineHeight: "@line-height.tight",
		});
		selector(`.slider ${mark}`, {
			gridArea: "1 / 1",
			position: "relative",
			justifySelf: "start",
			insetInlineStart: along("var(--slider--mark)"),
			translate: "calc(var(--slider--direction, 1) * -50%) 0",
			whiteSpace: "nowrap",
		});
		selector(`${vertical} ${mark}`, {
			alignSelf: "end",
			insetInlineStart: "auto",
			bottom: along("var(--slider--mark)"),
			minHeight: "1lh",
			translate: "0 50%",
		});
		// The dot, back on the middle of the track.
		const toTrack = "calc((var(--slider--target--size) + var(--slider--mark--size)) / -2)";
		selector(`.slider ${mark}::before`, {
			content: '""',
			position: "absolute",
			top: toTrack,
			insetInlineStart: "calc(50% - var(--slider--mark--size) / 2)",
			width: "var(--slider--mark--size)",
			height: "var(--slider--mark--size)",
			borderRadius: "@border-radius.full",
			backgroundColor: "@color.text",
		});
		selector(`${vertical} ${mark}::before`, {
			top: "calc(50% - var(--slider--mark--size) / 2)",
			insetInlineStart: toTrack,
		});

		// Each state is the input's own, so a `<fieldset disabled>` around the slider counts too. The
		// first input is drawn by the first thumb, which is the second `<span>`, after the track.
		const drawn = (state: string) =>
			[1, 2]
				.map(
					(n) =>
						`.slider ${control}:nth-of-type(${n})${state} ~ [data-slot="thumb"]:nth-of-type(${n + 1})`,
				)
				.join(", ");
		selector(drawn(":enabled:hover"), { boxShadow: "@box-shadow.md" });
		selector(drawn(":focus-visible"), {
			outlineWidth: "2px",
			outlineStyle: "solid",
			outlineColor: focusColor,
			outlineOffset: "2px",
		});
		const disabled = `.slider:has(${control}:disabled)`;
		selector(disabled, { opacity: "0.5" });
		const invalid = `.slider:has(${control}[aria-invalid="true"])`;
		selector(`${invalid} ${fill}`, { background: "@color.error" });
		selector(`${invalid} ${thumb}`, {
			background: "@color.error",
			borderColor: "@color.white",
		});

		// Forced colors drop every background, so each part gets a system color, on markup of your own
		// too. The recipes' colors are less specific than these.
		selector(".slider .slider-track.slider-track", {
			[FORCED_COLORS]: { outline: "1px solid CanvasText" },
		});
		selector(".slider .slider-range.slider-range", {
			[FORCED_COLORS]: { forcedColorAdjust: "none", background: "Highlight" },
		});
		selector(".slider .slider-thumb.slider-thumb", {
			[FORCED_COLORS]: {
				forcedColorAdjust: "none",
				background: "ButtonText",
				borderColor: "ButtonText",
			},
		});
		selector(`.slider ${mark}::before`, {
			[FORCED_COLORS]: { forcedColorAdjust: "none", backgroundColor: "CanvasText" },
		});
		selector(`${invalid} ${fill}`, { [FORCED_COLORS]: { background: "Highlight" } });
		selector(`${invalid} ${thumb}`, {
			[FORCED_COLORS]: { background: "ButtonText", borderColor: "ButtonText" },
		});
		selector(drawn(":focus-visible"), { [FORCED_COLORS]: { outlineColor: "Highlight" } });
		// Disabled can't show through opacity here, so it turns GrayText.
		selector(disabled, { [FORCED_COLORS]: { opacity: "1" } });
		selector(`${disabled} ${marks}`, { [FORCED_COLORS]: { color: "GrayText" } });
		selector(`${disabled}${disabled.slice(".slider".length)} ${fill}`, {
			[FORCED_COLORS]: { background: "GrayText" },
		});
		selector(`${disabled}${disabled.slice(".slider".length)} ${thumb}`, {
			[FORCED_COLORS]: { background: "GrayText", borderColor: "GrayText" },
		});

		// The thumb never eases to its place, since it would trail behind the pointer. With less motion,
		// nothing else on it does either.
		selector(".slider .slider-thumb", {
			"@media (prefers-reduced-motion: reduce)": { transitionProperty: "none" },
		});
	},
);
