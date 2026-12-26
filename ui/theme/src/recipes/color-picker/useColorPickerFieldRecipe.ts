import { createUseRecipe } from "@styleframe/theme";

import {
	colorPickerColors,
	colorPickerHeights,
	colorPickerSizes,
	MIN_TOUCH_FONT_SIZE,
	thumbShadow,
} from "./colorPickerLook";

const DARK = ':is(.dark-theme, [data-theme="dark"])';
const COARSE = "@media (any-pointer: coarse)";
const FORCED_COLORS = "@media (forced-colors: active)";
const MORE_CONTRAST = "@media (prefers-contrast: more)";

/** The size a finger needs on a touch screen. */
const MIN_TOUCH_TARGET = "2.75rem";
/** What people can press on a track, however thin it looks (WCAG 2.5.8). */
const MIN_TARGET = "1.5rem";
/** The field's border, `@border-width.thin`, which is a keyword that `calc()` doesn't take. */
const BORDER = "1px";
/** Around the square and the tracks, for a thumb at an edge: half of it and its rings with focus. */
const THUMB_ROOM = "1.25rem";
/** How far the field's parts reach above and below it with a finger, as `useInputRecipe`'s input does. */
const TOUCH_REACH = `max(0px, (${MIN_TOUCH_TARGET} - @color-picker.height) / 2)`;
/** Between a button's edge and the color it shows. */
const INSET = "0.25rem";
/** A color that isn't opaque shows over it. The two grays are the picture's own, so they're literal. */
const CHECKERBOARD = "repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0 / 0.5rem 0.5rem";

/**
 * Color Picker field recipe. It sits on the Color Picker's root and styles, by `data-slot`, what
 * `useInputRecipe` and the four recipes beside it leave out: the button that shows the color, the line
 * under the field, the panel, the opacity track, the eyedropper and the swatches.
 *
 * The field itself, `[data-slot="field"]`, takes `useInputRecipe`, so the two line up in a form at all
 * five sizes. This recipe takes that field's padding away and gives it to the input, so the input and
 * the button are as tall as the field, and each has a focus ring of its own.
 *
 * The component sets `--color-picker--hue`, `--color-picker--color`, `--color-picker--x`,
 * `--color-picker--y` and `--color-picker--swatch` as people move the color, and each Slider its own
 * `--slider--end`.
 *
 * Its look goes through the `--color-picker--…` tokens: `height`, `padding`, `icon--size`,
 * `swatch--size`, `edge--color`, `hover--background`, `message--color`, `message--font-size` and
 * `message--gap`. Each is set at zero specificity, so one class of yours that sets one wins.
 */
export const useColorPickerFieldRecipe = createUseRecipe(
	"color-picker-field",
	{
		base: {
			boxSizing: "border-box",
			width: "100%",
			minWidth: "0",
			fontSize: "@font-size.sm",
			lineHeight: "@line-height.normal",
			color: "@color.text",
		},
		variants: {
			size: {
				xs: { fontSize: "@font-size.xs" },
				sm: { fontSize: "@font-size.xs" },
				md: { fontSize: "@font-size.sm" },
				lg: { fontSize: "@font-size.md" },
				xl: { fontSize: "@font-size.md" },
			},
		},
		// Hook classes for the tokens of each size, which the `setup` callback sets.
		compoundVariants: [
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
		const { selector, variable } = s;
		// Projects that replace the default colors may not define `color.focus`, so the ring falls
		// back to the primary color it references.
		const focusColor = s.root.variables.some((v) => v.name === "color.focus")
			? "@color.focus"
			: "@color.primary";

		const defaults: Record<string, string> = {
			...colorPickerSizes.md,
			"edge.color": colorPickerColors.edge,
			"hover.background": colorPickerColors.hover,
			"message.color": colorPickerColors.message,
			"message.font-size": "@font-size.sm",
			"message.gap": "calc(@spacing * 0.375)",
		};
		const tokens = Object.fromEntries(
			Object.entries(defaults).map(([name, value]) => [
				name,
				variable(`color-picker.${name}`, value, { default: true }),
			]),
		);
		/** Sets each token in `values` on `target`, by its name without `color-picker.`. */
		const set = (target: string, values: Record<string, string>) =>
			selector(target, ({ variable: assign }) => {
				for (const [name, value] of Object.entries(values)) {
					const token = tokens[name];
					if (!token) {
						throw new Error(`useColorPickerFieldRecipe: no \`color-picker.${name}\` token to set.`);
					}
					assign(token, value);
				}
			});
		set(":where(.color-picker-field)", defaults);
		for (const [size, values] of Object.entries(colorPickerSizes)) {
			set(`:where(.color-picker-field.-size-${size})`, values);
		}
		// With a finger, the text and its line grow, and the field with them, as an Input does.
		for (const [size, { touch }] of Object.entries(colorPickerHeights)) {
			selector(`:where(.color-picker-field.-size-${size})`, {
				[COARSE]: { "--color-picker--height": touch },
			});
		}

		// `.input` is there so these win over the field recipe's utilities.
		const field = '.color-picker-field .input[data-slot="field"]';
		const control = `${field} > [data-slot="control"]`;
		const toggle = `${field} > [data-slot="toggle"]`;
		const shown = `${field} > :is([data-slot="toggle"], [data-slot="preview"])`;
		const panel = '.color-picker-field [data-slot="panel"]';
		const square = `${panel} [data-slot="square"]`;
		const track = `${panel} :is([data-slot="hue"], [data-slot="opacity"])`;
		const hue = `${panel} [data-slot="hue"]`;
		const opacity = `${panel} [data-slot="opacity"]`;
		const eyedropper = `${panel} [data-slot="eyedropper"]`;
		const swatches = `${panel} [data-slot="swatches"]`;
		const swatch = `${panel} [data-slot="swatch"]`;
		const message = '.color-picker-field > [data-slot="message"]';

		// The field: the button and the text, inside one border.
		selector(field, {
			display: "grid",
			gridTemplateColumns: "auto minmax(0, 1fr)",
			alignItems: "stretch",
			boxSizing: "border-box",
			width: "100%",
			minHeight: "@color-picker.height",
			padding: "0",
			// The input and the button have a ring each. One around both would look the same on either.
			outline: "none",
		});
		// The input and the button reach over the border, so each is as tall as the field.
		selector(control, {
			gridRow: "1",
			gridColumn: "2",
			display: "block",
			appearance: "none",
			boxSizing: "border-box",
			minHeight: "@color-picker.height",
			margin: `-${BORDER}`,
			width: `calc(100% + 2 * ${BORDER})`,
			paddingBlock: "0",
			paddingInline: "@color-picker.padding",
			borderRadius: "inherit",
			// A hex reads from the left in every language, or its # would end up last.
			unicodeBidi: "plaintext",
			textAlign: "left",
			// The field recipe's own reach is a fixed one, so this sets it for each size.
			[COARSE]: {
				minHeight: `max(@color-picker.height, ${MIN_TOUCH_TARGET})`,
				marginBlock: `calc(-1 * ${TOUCH_REACH} - ${BORDER})`,
				borderBlock: `${TOUCH_REACH} solid transparent`,
				fontSize: `max(100%, ${MIN_TOUCH_FONT_SIZE})`,
			},
			// Forced colors paints a transparent border, so there it's padding.
			[`${COARSE} and (forced-colors: active)`]: {
				borderBlockWidth: "0",
				paddingBlock: TOUCH_REACH,
			},
		});
		selector(`${control}:dir(rtl)`, { textAlign: "right" });
		selector(`${control}:not(:first-child)`, { paddingInlineStart: INSET });
		// The browser's own color field, before the script, is as tall as the text field that takes its place.
		selector(`${control}[type="color"]`, {
			gridColumn: "1 / -1",
			height: "@color-picker.height",
			padding: INSET,
			borderBlockWidth: "0",
			cursor: "pointer",
			[COARSE]: { minHeight: "@color-picker.height", marginBlock: `-${BORDER}` },
			[`${COARSE} and (forced-colors: active)`]: { paddingBlock: INSET },
		});
		selector(`${control}::-webkit-color-swatch-wrapper`, { padding: "0" });
		selector(`${control}::-webkit-color-swatch`, {
			border: `${BORDER} solid @color-picker.edge.color`,
			borderRadius: "@border-radius.sm",
		});

		// The button, and the preview where there's none: the color in a frame, as wide as the field is tall.
		selector(shown, {
			position: "relative",
			gridRow: "1",
			gridColumn: "1",
			display: "grid",
			boxSizing: "border-box",
			width: "@color-picker.height",
			minHeight: "@color-picker.height",
			margin: `-${BORDER}`,
			// Its background stays inside the field's border.
			border: `${BORDER} solid transparent`,
			padding: `calc(${INSET} - ${BORDER})`,
			backgroundClip: "padding-box",
			borderRadius: "inherit",
			backgroundColor: "transparent",
			color: "inherit",
		});
		// The color over its checkerboard. The edge is drawn around the color, not over it, so it shows
		// whatever the color is.
		selector(`${shown}::before, ${swatch}::before`, {
			content: '""',
			boxSizing: "border-box",
			minWidth: "0",
			minHeight: "0",
			border: `${BORDER} solid @color-picker.edge.color`,
			borderRadius: "@border-radius.sm",
			background: `linear-gradient(var(--color-picker--swatch), var(--color-picker--swatch)), ${CHECKERBOARD}`,
			backgroundClip: "padding-box",
			// The colors are what people are here to see, so forced colors leaves them.
			forcedColorAdjust: "none",
			[FORCED_COLORS]: { borderColor: "CanvasText" },
		});
		// With a finger, its hit area reaches out of the field, and never over the text beside it.
		selector(`${toggle}::after`, {
			[COARSE]: {
				content: '""',
				position: "absolute",
				insetBlock: `calc(-1 * ${TOUCH_REACH} - ${BORDER})`,
				insetInline: `calc(min(0px, @color-picker.height - ${MIN_TOUCH_TARGET}) - ${BORDER}) -${BORDER}`,
			},
		});

		// The three kinds of button.
		const buttons = [toggle, eyedropper, swatch];
		selector(buttons.join(", "), {
			cursor: "pointer",
			// No delay or double-tap zoom on a tap.
			touchAction: "manipulation",
			"@media (hover: hover)": {
				"&:hover:not(:disabled)": { backgroundColor: "@color-picker.hover.background" },
			},
		});
		selector(buttons.map((button) => `${button}:disabled`).join(", "), { cursor: "not-allowed" });
		selector([control, ...buttons].map((part) => `${part}:focus-visible`).join(", "), {
			position: "relative",
			zIndex: "1",
			outline: `2px solid ${focusColor}`,
			outlineOffset: "2px",
			[FORCED_COLORS]: { outlineColor: "Highlight" },
		});
		// Around the field, and not around what a finger can press.
		selector(`${control}:focus-visible`, {
			[COARSE]: { outlineOffset: `calc(2px - ${TOUCH_REACH})` },
		});

		// The panel.
		selector(panel, {
			display: "grid",
			// The square gives way first on a narrow screen.
			gridTemplateColumns: "minmax(0, 1fr)",
			justifyItems: "start",
			gap: "@spacing",
		});
		// In the page, it has an edge. A descendant, since Angular puts an element of its own around it.
		selector('.color-picker-field[data-inline] [data-slot="panel"]', {
			boxSizing: "border-box",
			width: "fit-content",
			maxWidth: "100%",
			marginBlockStart: "calc(@spacing * 0.5)",
			padding: THUMB_ROOM,
			border: `${BORDER} solid @color-picker.edge.color`,
			borderRadius: "@border-radius.md",
		});
		selector(`${panel} .color-picker`, { maxWidth: "100%" });
		// Room for a 24px target over each thin track, with nothing shared. From `md` up, there is.
		selector(".color-picker-field.-size-xs .color-picker", { gap: "1.25rem" });
		selector(".color-picker-field.-size-sm .color-picker", { gap: "1.125rem" });

		selector(square, { minWidth: "0", cursor: "crosshair", userSelect: "none" });
		// The two sliders cover the square, where a touch screen reader finds them, and it takes the presses.
		selector(`${square} > input`, {
			position: "absolute",
			inset: "0",
			boxSizing: "border-box",
			width: "100%",
			height: "100%",
			margin: "0",
			opacity: "0",
			pointerEvents: "none",
		});
		// `left` and `top`, since the picture doesn't mirror.
		selector(`${panel} .color-picker-thumb`, {
			translate: "-50% -50%",
			pointerEvents: "none",
			backgroundColor: "var(--color-picker--color)",
		});
		selector(`${square} > .color-picker-thumb`, {
			left: "var(--color-picker--x)",
			top: "var(--color-picker--y)",
		});
		selector(`${track} > .color-picker-thumb`, { left: "50%" });
		selector(`${hue} > .color-picker-thumb`, {
			top: "calc(var(--slider--end) * 100%)",
			backgroundColor: "hsl(var(--color-picker--hue) 100% 50%)",
		});
		selector(`${opacity} > .color-picker-thumb`, {
			top: "calc((1 - var(--slider--end)) * 100%)",
		});

		selector(track, { flex: "none" });
		selector(opacity, {
			background: `linear-gradient(to top, transparent, var(--color-picker--color)), ${CHECKERBOARD}`,
		});
		// Each input is wider than its track, and half its own thumb longer at each end, so the middle of
		// that thumb goes from one end of the track to the other, as the drawn one does.
		selector(`${track} > input`, {
			position: "absolute",
			// Physical, since its own writing mode is vertical.
			top: `calc(${MIN_TARGET} / -2)`,
			left: "50%",
			translate: "-50% 0",
			appearance: "none",
			width: MIN_TARGET,
			height: `calc(100% + ${MIN_TARGET})`,
			margin: "0",
			padding: "0",
			opacity: "0",
			cursor: "pointer",
			writingMode: "vertical-lr",
			touchAction: "none",
		});
		// The hue runs down from 0 at the top, and the opacity up from 0 at the bottom, in every language.
		selector(`${hue} > input`, { direction: "ltr" });
		selector(`${opacity} > input`, { direction: "rtl" });
		// One selector the browser doesn't know drops its whole rule, so each has its own.
		for (const thumb of ["-webkit-slider-thumb", "-moz-range-thumb"]) {
			selector(`${track} > input::${thumb}`, {
				appearance: "none",
				boxSizing: "border-box",
				width: MIN_TARGET,
				height: MIN_TARGET,
				border: "0",
			});
		}
		selector(
			`${square}:has(> input:focus-visible) > .color-picker-thumb, ${track} > input:focus-visible ~ .color-picker-thumb`,
			{ boxShadow: thumbShadow.focus },
		);

		selector(eyedropper, {
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			boxSizing: "border-box",
			minWidth: `max(${MIN_TARGET}, @color-picker.height)`,
			minHeight: `max(${MIN_TARGET}, @color-picker.height)`,
			margin: "0",
			padding: "0",
			border: `${BORDER} solid @color-picker.edge.color`,
			borderRadius: "@border-radius.md",
			backgroundColor: "transparent",
			color: "@color-picker.edge.color",
			[COARSE]: {
				minWidth: `max(${MIN_TOUCH_TARGET}, @color-picker.height)`,
				minHeight: `max(${MIN_TOUCH_TARGET}, @color-picker.height)`,
			},
		});
		selector(`${eyedropper} svg`, {
			flex: "none",
			width: "@color-picker.icon.size",
			height: "@color-picker.icon.size",
		});

		// The swatches. Each button is the target, and draws a smaller color inside.
		selector(swatches, {
			display: "flex",
			flexWrap: "wrap",
			justifySelf: "stretch",
			// As wide as the square and the tracks at most, so a long set wraps under them.
			contain: "inline-size",
			margin: "-0.125rem",
		});
		selector(swatch, {
			display: "grid",
			boxSizing: "border-box",
			width: "calc(@color-picker.swatch.size + 0.25rem)",
			height: "calc(@color-picker.swatch.size + 0.25rem)",
			margin: "0",
			padding: "0.125rem",
			border: "0",
			borderRadius: "@border-radius.md",
			backgroundColor: "transparent",
			color: "inherit",
			[COARSE]: { width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET },
		});
		// A frame around the picked one, with a gap, so no color alone says which it is.
		selector(`${swatch}[aria-pressed="true"]`, {
			padding: "0.25rem",
			boxShadow: "inset 0 0 0 2px currentColor",
			// Shadows are dropped there.
			[FORCED_COLORS]: { border: "2px solid Highlight", padding: "0.125rem" },
		});

		// It keeps its line while it's empty, so nothing moves as the script starts.
		selector(message, {
			minHeight: "1.5em",
			margin: "0",
			marginBlockStart: "@color-picker.message.gap",
			color: "@color-picker.message.color",
			fontSize: "@color-picker.message.font-size",
			lineHeight: "1.5",
			overflowWrap: "break-word",
			[MORE_CONTRAST]: { color: "@color.text" },
		});
		selector(`${message}[data-error]`, {
			color: colorPickerColors.error,
			[`${DARK} &`]: { color: colorPickerColors.errorDark },
		});
		selector(":where(.color-picker-field)", {
			[MORE_CONTRAST]: { "--color-picker--edge--color": "currentColor" },
		});

		// Disabled, the panel in the page fades as the field does.
		selector('.color-picker-field[data-inline]:has(.input-field:disabled) [data-slot="panel"]', {
			opacity: "0.5",
		});
		selector(`${square}:has(> :disabled), ${track} > input:disabled`, { cursor: "not-allowed" });

		// The popup is as wide as its panel, and its body leaves room for a thumb at the square's corners.
		selector(".color-picker-field .popover[popover]", { width: "max-content" });
		selector('.color-picker-field .popover [data-slot="body"]', { padding: THUMB_ROOM });
	},
);
