import { createUseRecipe } from "@styleframe/theme";

import { datePickerColors, datePickerSizes } from "./datePickerLook";

const DARK = ':is(.dark-theme, [data-theme="dark"])';
const COARSE = "@media (any-pointer: coarse)";
const FORCED_COLORS = "@media (forced-colors: active)";
const MORE_CONTRAST = "@media (prefers-contrast: more)";

/** The size a finger needs on a touch screen. */
const MIN_TOUCH_TARGET = "2.75rem";
/** Two dates and the button need about this much. With less, the end goes under the start. */
const STACKED = "@container (max-width: 24em)";
/** The field's border, `@border-width.thin`, which is a keyword that `calc()` doesn't take. */
const BORDER = "1px";
/** The line under the end of a range that's wrong. */
const ERROR_LINE = "4px";

/**
 * Date Picker recipe. It sits on the Date Picker's root and styles what `useDatePickerFieldRecipe` leaves
 * out, by `data-slot`: the button, the labels of a range's two ends and the line under the field. It
 * also lays the field out, with the two ends of a range under each other when there's no room for both.
 *
 * The field itself, `[data-slot="field"]`, takes `useDatePickerFieldRecipe`, which draws its fill, border,
 * radius, text and states. So the two line up with the Input in a form, at all five sizes. This recipe
 * takes that field's padding away and gives it to each input, so an input and the button are as tall as
 * the field, 24px at `xs`, and each has a focus ring of its own.
 *
 * Its look goes through the `--date-picker--…` tokens: `height`, `padding`, `icon--size`,
 * `icon--color`, `toggle--hover--background`, `message--color`, `message--font-size` and
 * `message--gap`. Each is set at zero specificity, so one class of yours that sets one wins.
 */
export const useDatePickerRecipe = createUseRecipe(
	"date-picker",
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
			...datePickerSizes.md,
			"icon.color": datePickerColors.muted,
			"toggle.hover.background": datePickerColors.hover,
			"message.color": datePickerColors.message,
			"message.font-size": "@font-size.sm",
			"message.gap": "calc(@spacing * 0.375)",
		};
		const tokens = Object.fromEntries(
			Object.entries(defaults).map(([name, value]) => [
				name,
				variable(`date-picker.${name}`, value, { default: true }),
			]),
		);
		/** Sets each token in `values` on `target`, by its name without `date-picker.`. */
		const set = (target: string, values: Record<string, string>) =>
			selector(target, ({ variable: assign }) => {
				for (const [name, value] of Object.entries(values)) {
					const token = tokens[name];
					if (!token) {
						throw new Error(`useDatePickerRecipe: no \`date-picker.${name}\` token to set.`);
					}
					assign(token, value);
				}
			});
		set(":where(.date-picker)", defaults);
		for (const [size, values] of Object.entries(datePickerSizes)) {
			set(`:where(.date-picker.-size-${size})`, values);
		}

		// `.input-date` is there so these win over the field recipe's utilities.
		const field = '.date-picker .input-date[data-slot="field"]';
		const range = '.date-picker[data-range] .input-date[data-slot="field"]';
		const control = `${field} > [data-slot="control"]`;
		const name = '> [data-slot="name"]';
		const separator = '> [data-slot="separator"]';
		const toggle = `${field} > [data-slot="toggle"]`;
		const message = '.date-picker > [data-slot="message"]';

		// The ends of a range stack by the room the field has, not by the screen's.
		selector(".date-picker", { containerType: "inline-size" });

		selector(field, {
			display: "grid",
			gridTemplateColumns: "minmax(0, 1fr) auto",
			alignItems: "stretch",
			boxSizing: "border-box",
			width: "100%",
			minHeight: "@date-picker.height",
			padding: "0",
			// Each input and the button has a ring of its own. One around them all would look the same on
			// the date and on the button.
			outline: "none",
		});

		// The inputs and the button reach over the border, so each is as tall as the field.
		selector(control, {
			gridColumn: "1",
			display: "block",
			appearance: "none",
			boxSizing: "border-box",
			minHeight: "@date-picker.height",
			margin: `-${BORDER}`,
			width: `calc(100% + 2 * ${BORDER})`,
			paddingBlock: "0",
			paddingInline: "@date-picker.padding",
			borderRadius: "inherit",
			textAlign: "start",
			// Below 16px, Safari on iOS zooms in when an input takes focus.
			[COARSE]: { fontSize: "max(100%, 1rem)" },
		});
		// The browser draws the native date field's own button in the scheme's color.
		selector(`${DARK} ${control}`, { colorScheme: "dark" });
		selector(`${field}.-light > [data-slot="control"]`, { colorScheme: "light" });
		selector(`${field}.-dark > [data-slot="control"]`, { colorScheme: "dark" });
		// The native date field, before the script, is as tall as the text field that takes its place.
		selector(`${control}::-webkit-date-and-time-value`, { textAlign: "start" });
		// On a touch screen, its 16px text needs a shorter line to fit the 24px of `xs`.
		selector(`${control}::-webkit-datetime-edit`, { paddingBlock: "0", lineHeight: "1.25" });
		selector(`${control}::-webkit-calendar-picker-indicator`, {
			marginBlock: "0",
			marginInlineEnd: "0",
		});

		selector(toggle, {
			position: "relative",
			gridColumn: "-2",
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			boxSizing: "border-box",
			width: "@date-picker.height",
			minHeight: "@date-picker.height",
			margin: `-${BORDER}`,
			padding: "0",
			// Its background stays inside the field's border.
			border: `${BORDER} solid transparent`,
			backgroundClip: "padding-box",
			borderRadius: "inherit",
			backgroundColor: "transparent",
			color: "@date-picker.icon.color",
			cursor: "pointer",
			// No delay or double-tap zoom on a tap.
			touchAction: "manipulation",
			"@media (hover: hover)": {
				"&:hover:not(:disabled)": { backgroundColor: "@date-picker.toggle.hover.background" },
			},
		});
		selector(`${toggle}:disabled`, { cursor: "not-allowed" });
		selector(`${toggle} svg`, {
			flex: "none",
			width: "@date-picker.icon.size",
			height: "@date-picker.icon.size",
		});
		// With a finger, its hit area reaches past it, and nothing people see moves.
		selector(`${toggle}::after`, {
			[COARSE]: {
				content: '""',
				position: "absolute",
				// Measured from inside the button's border.
				inset: `calc(min(0px, (@date-picker.height - ${MIN_TOUCH_TARGET}) / 2) - ${BORDER})`,
			},
		});

		selector(`${control}:focus-visible, ${toggle}:focus-visible`, {
			position: "relative",
			zIndex: "1",
			outline: `2px solid ${focusColor}`,
			outlineOffset: "2px",
			[FORCED_COLORS]: { outlineColor: "Highlight" },
		});

		// A range. Each input has its label above it, in the one border the two share.
		selector(range, { gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr) auto" });
		selector(`${field} ${name}`, {
			gridRow: "1",
			gridColumn: "1",
			paddingBlockStart: "calc(@spacing * 0.375)",
			paddingInline: "@date-picker.padding",
			// It reaches over the border as its input does, so the two texts start on one line.
			marginInline: `-${BORDER}`,
			color: datePickerColors.muted,
			fontWeight: "@font-weight.medium",
			overflowWrap: "anywhere",
		});
		selector(`${range} > [data-slot="control"]`, { gridRow: "2", marginBlockStart: "0" });
		selector(`${range} > [data-slot="toggle"]`, { gridRow: "2", marginBlockStart: "0" });
		selector(`${range} ${separator}`, { gridRow: "2", gridColumn: "2", alignSelf: "center" });
		selector(`${range} ${separator} ~ :is([data-slot="name"], [data-slot="control"])`, {
			gridColumn: "3",
		});
		// With the dash gone, a line keeps the two apart.
		selector(range, { [STACKED]: { gridTemplateColumns: "minmax(0, 1fr) auto" } });
		selector(`${range} ${separator}`, { [STACKED]: { display: "none" } });
		selector(`${range} ${separator} ~ [data-slot="name"]`, {
			[STACKED]: {
				gridRow: "3",
				gridColumn: "1 / -1",
				borderBlockStart: `${BORDER} solid ${datePickerColors.muted}`,
			},
		});
		selector(`${range} ${separator} ~ [data-slot="control"]`, {
			[STACKED]: { gridRow: "4", gridColumn: "1" },
		});

		// The field's border can't say which end is wrong, so a line under the input does. It's a real
		// border, so forced colors keep it.
		selector(`${range} > [data-slot="control"][aria-invalid="true"]`, {
			paddingBlockStart: ERROR_LINE,
			borderBlockEnd: `${ERROR_LINE} solid ${datePickerColors.error}`,
			borderRadius: "0",
		});

		// It keeps its line while it's empty, so nothing moves as the script starts.
		selector(message, {
			minHeight: "1.5em",
			margin: "0",
			marginBlockStart: "@date-picker.message.gap",
			color: "@date-picker.message.color",
			fontSize: "@date-picker.message.font-size",
			lineHeight: "1.5",
			overflowWrap: "break-word",
			[MORE_CONTRAST]: { color: "@color.text" },
		});
		selector(`${message}[data-error]`, {
			color: datePickerColors.error,
			[`${DARK} &`]: { color: datePickerColors.errorDark },
		});

		selector(":where(.date-picker)", {
			[MORE_CONTRAST]: { "--date-picker--icon--color": "currentColor" },
		});
		selector(`${toggle}:disabled`, { [FORCED_COLORS]: { color: "GrayText" } });

		// The popup is as wide as its Calendar, which needs no frame of its own there.
		selector(".date-picker .popover[popover]", { width: "max-content" });
		selector(".date-picker .popover .calendar", {
			"--calendar--padding": "0px",
			borderWidth: "0",
		});
	},
);
