import { createUseRecipe } from "@styleframe/theme";

import { selectSurfaces } from "../select/useSelectRecipe";
import { timePickerColors } from "./timePickerLook";

const DARK = ':is(.dark-theme, [data-theme="dark"])';
const FORCED_COLORS = "@media (forced-colors: active)";
const MORE_CONTRAST = "@media (prefers-contrast: more)";

/**
 * Time Picker recipe. It sits on the Time Picker's root and styles what the Select's and the
 * Combobox's recipes leave out, by `data-slot`: the line under the field, its error, a taken time with
 * its reason, and the browser's own time field, which people get before the script.
 *
 * The field, `[data-slot="field"]`, takes `useSelectRecipe` with its axes, and `useComboboxRecipe`. So
 * it lines up with the Input in a form, at all five sizes, and its list looks like the Select's. This
 * recipe has no axes of its own.
 *
 * Its look goes through the `--time-picker--…` tokens: `message--color`, `message--font-size`,
 * `message--gap` and `option--disabled--color`. Each is set at zero specificity, so one class of yours
 * that sets one wins.
 */
export const useTimePickerRecipe = createUseRecipe(
	"time-picker",
	{
		base: {
			boxSizing: "border-box",
			width: "100%",
			minWidth: "0",
			color: "@color.text",
		},
	},
	(s) => {
		const { selector, variable } = s;

		const tokens = Object.entries({
			"message.color": timePickerColors.message,
			"message.font-size": "@font-size.sm",
			"message.gap": "calc(@spacing * 0.375)",
			"option.disabled.color": timePickerColors.taken,
		}).map(
			([name, value]) =>
				[variable(`time-picker.${name}`, value, { default: true }), value] as const,
		);
		selector(":where(.time-picker)", ({ variable: assign }) => {
			for (const [token, value] of tokens) {
				assign(token, value);
			}
		});
		selector(":where(.time-picker)", {
			[MORE_CONTRAST]: {
				"--time-picker--message--color": "@color.text",
				"--time-picker--option--disabled--color": "@color.text",
				"--select--arrow--color": "currentColor",
			},
		});

		// `.time-picker .select` is there so these win over the Select's and the Combobox's own rules.
		const field = ".time-picker .select.combobox";
		const control = `${field} > [data-slot="control"]`;
		const option = `${field} [data-slot="option"]`;
		const message = '.time-picker > [data-slot="message"]';

		// The icon is a clock, which would tell another time upside down.
		selector(`${field} > [data-slot="arrow"]`, { rotate: "none" });

		// At `xs`, the field is 24px tall, the least a press can be, and its border would leave the input
		// 22px. So the input lies over the border, with a see-through one of its own that keeps the
		// browser's autofill color off it.
		selector(control, {
			minHeight: "var(--select--height)",
			marginBlock: "-1px",
			borderBlock: "1px solid transparent",
			backgroundClip: "padding-box",
		});
		// The Combobox's button grows to 44px tall for a finger, and this one to 44px each way.
		selector(`${field} > [data-slot="arrow"]::before`, {
			"@media (any-pointer: coarse)": {
				inset: "min(0px, (var(--select--arrow--size) - 2.75rem) / 2)",
			},
		});

		// Dashed, as the Select's read-only field is, with the same border on hover. The Select reads
		// `aria-readonly`, and a text input has `readonly` itself.
		selector(`${field}:has(> [data-slot="control"][readonly])`, {
			borderStyle: "dashed",
		});
		for (const { color, variant, light, dark } of selectSurfaces()) {
			for (const [theme, border] of [
				["", light.border],
				[`${DARK} `, dark.border],
			] as const) {
				selector(
					`${theme}${field}.-color-${color}.-variant-${variant}:hover:has(> [data-slot="control"][readonly]:not([aria-invalid="true"]))`,
					{
						"@media (hover: hover) and (prefers-contrast: no-preference)": {
							"--select--border-color": border,
						},
					},
				);
			}
		}

		// The browser's time field, before the script, is as tall as the text field that takes its place,
		// and has its own button at the end, in the scheme's color.
		selector(`${control}[type="time"]`, {
			appearance: "none",
			paddingInlineEnd: "var(--select--padding)",
		});
		selector(`${DARK} ${control}`, { colorScheme: "dark" });
		selector(`${field}.-color-light > [data-slot="control"]`, { colorScheme: "light" });
		selector(`${field}.-color-dark > [data-slot="control"]`, { colorScheme: "dark" });
		selector(`${control}::-webkit-date-and-time-value`, { textAlign: "start" });
		selector(`${control}::-webkit-datetime-edit`, { paddingBlock: "0", lineHeight: "1.25" });
		selector(`${control}::-webkit-calendar-picker-indicator`, {
			marginBlock: "0",
			marginInlineEnd: "0",
		});

		// A time is as wide as its text, so it starts where its row does in either direction. The check
		// mark and a taken time's reason go at the end.
		selector(`${option} > [data-slot="option-label"]`, {
			flex: "0 0 auto",
			unicodeBidi: "plaintext",
		});
		selector(`${option} > [data-slot="check"]`, { marginInlineStart: "auto" });
		// With large text on a small screen, a reason with less room than this goes under its time.
		selector(option, { flexWrap: "wrap" });
		selector(`${option} > [data-slot="reason"]`, {
			flex: "1 1 5em",
			minWidth: "0",
			fontSize: "0.9em",
			textAlign: "end",
		});
		// A taken time keeps its contrast.
		selector(`${option}[aria-disabled="true"]`, {
			opacity: "1",
			color: "@time-picker.option.disabled.color",
			[FORCED_COLORS]: { color: "GrayText" },
		});

		// It keeps its line while it's empty, so nothing moves as the script starts.
		selector(message, {
			minHeight: "1.5em",
			margin: "0",
			marginBlockStart: "@time-picker.message.gap",
			color: "@time-picker.message.color",
			fontSize: "@time-picker.message.font-size",
			lineHeight: "1.5",
			overflowWrap: "break-word",
		});
		selector(`${message}[data-error]`, {
			color: timePickerColors.error,
			[`${DARK} &`]: { color: timePickerColors.errorDark },
		});

		// A time keeps its own order, also an English one on a right-to-left page, while it stays on the
		// side the page starts at. Not by `:dir(rtl)`, which Vite's minifier rewrites to a list of
		// languages, so an English time would lose its side. Chrome only knows the prefixed value.
		selector(".time-picker", { textAlign: "start" });
		for (const textAlign of ["-webkit-match-parent", "match-parent"]) {
			selector(`${control}, ${message}`, { unicodeBidi: "plaintext", textAlign });
		}
	},
);
