import { createUseRecipe } from "@styleframe/theme";

import { FIELD_TOUCH_REACH } from "../input/createFieldRecipe";
import { numberInputColors, numberInputSizes } from "./numberInputLook";

const DARK = ':is(.dark-theme, [data-theme="dark"])';
const COARSE = "@media (any-pointer: coarse)";
const FORCED_COLORS = "@media (forced-colors: active)";
const MORE_CONTRAST = "@media (prefers-contrast: more)";

/** The size a finger needs on a touch screen. */
const MIN_TOUCH_TARGET = "2.75rem";
/** The field's border, `@border-width.thin`, which is a keyword that `calc()` doesn't take. */
const BORDER = "1px";

/**
 * Number Input recipe. It sits on the Number Input's root and styles what the Input's recipes leave
 * out, by `data-slot`: the two buttons, their place in the field and the error under it.
 *
 * The field itself, `[data-slot="field"]`, takes `useInputRecipe`, which draws its fill, border,
 * radius, text, focus ring and states, and the unit on each side takes `useInputPrefixRecipe` and
 * `useInputSuffixRecipe`. So the two line up with the Input in a form, at all five sizes. This recipe
 * moves that field's padding to the number, so each button is as tall as the field, 24px at `xs`.
 *
 * Its look goes through the `--number-input--…` tokens: `height`, `padding-block`, `padding-inline`, `icon--size`,
 * `icon--color`, `stepper--hover--background`, `message--color`, `message--font-size` and
 * `message--gap`. Each is set at zero specificity, so one class of yours that sets one wins.
 */
export const useNumberInputRecipe = createUseRecipe(
	"number-input",
	{
		base: {
			boxSizing: "border-box",
			width: "100%",
			// In a flex row, it can get narrower than an `<input>` is on its own, rather than overflow.
			minWidth: "0",
		},
		variants: {
			size: { xs: {}, sm: {}, md: {}, lg: {}, xl: {} },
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

		const defaults: Record<string, string> = {
			...numberInputSizes.md,
			"icon.color": numberInputColors.icon,
			"stepper.hover.background": numberInputColors.hover,
			"message.color": numberInputColors.error,
			"message.font-size": "@font-size.sm",
			"message.gap": "calc(@spacing * 0.375)",
		};
		const tokens = Object.fromEntries(
			Object.entries(defaults).map(([name, value]) => [
				name,
				variable(`number-input.${name}`, value, { default: true }),
			]),
		);
		/** Sets each token in `values` on `target`, by its name without `number-input.`. */
		const set = (target: string, values: Record<string, string>) =>
			selector(target, ({ variable: assign }) => {
				for (const [name, value] of Object.entries(values)) {
					const token = tokens[name];
					if (!token) {
						throw new Error(`useNumberInputRecipe: no \`number-input.${name}\` token to set.`);
					}
					assign(token, value);
				}
			});
		set(":where(.number-input)", defaults);
		set(`:where(${DARK} .number-input)`, { "message.color": numberInputColors.errorDark });
		for (const [size, values] of Object.entries(numberInputSizes)) {
			set(`:where(.number-input.-size-${size})`, values);
		}

		// `.input` is there so these win over the field recipe's utilities.
		const field = '.number-input .input[data-slot="field"]';
		const control = `${field} > [data-slot="control"]`;
		const stepper = `${field} > button`;
		const message = '.number-input > [data-slot="message"]';

		selector(field, {
			display: "flex",
			alignItems: "stretch",
			boxSizing: "border-box",
			width: "100%",
			padding: "0",
			cursor: "text",
		});

		// The number has the field's padding, so a press beside it lands on the input, and the field grows with
		// its text just as the Input does.
		selector(control, {
			flex: "1",
			boxSizing: "border-box",
			minHeight: "0",
			paddingBlock: "@number-input.padding-block",
			paddingInline: "@number-input.padding-inline",
			borderRadius: "inherit",
			// Every digit is as wide as the next, so a number doesn't jump as it's stepped.
			fontVariantNumeric: "tabular-nums",
			// A number runs left to right in every language, so the minus of -5 stays before it.
			direction: "ltr",
			textAlign: "left",
			// In forced colors the Input's touch border is padding, which goes on top of the number's own.
			[`${COARSE} and (forced-colors: active)`]: {
				paddingBlock: `calc(@number-input.padding-block + ${FIELD_TOUCH_REACH})`,
			},
		});
		selector(`.number-input:dir(rtl) .input[data-slot="field"] > [data-slot="control"]`, {
			textAlign: "right",
		});
		// Before the script, the browser draws the number field's own arrows in the scheme's color.
		selector(`${DARK} ${control}`, { colorScheme: "dark" });
		selector(`${field}.-light > [data-slot="control"]`, { colorScheme: "light" });
		selector(`${field}.-dark > [data-slot="control"]`, { colorScheme: "dark" });

		// The unit reaches over the number's padding, down to the gap its own recipe sets.
		selector(`${field} > [data-slot="leading"]`, {
			paddingInlineStart: "@number-input.padding-inline",
			marginInlineEnd: "calc(@number-input.padding-inline * -1)",
		});
		selector(`${field} > [data-slot="trailing"]`, {
			paddingInlineEnd: "@number-input.padding-inline",
			marginInlineStart: "calc(@number-input.padding-inline * -1)",
		});

		// The buttons reach over the border, so each is as tall as the field, and as wide.
		selector(stepper, {
			position: "relative",
			flex: "none",
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			boxSizing: "border-box",
			width: "@number-input.height",
			margin: `-${BORDER}`,
			padding: "0",
			// Its background stays inside the field's border.
			border: `${BORDER} solid transparent`,
			backgroundClip: "padding-box",
			borderRadius: "inherit",
			backgroundColor: "transparent",
			color: "@number-input.icon.color",
			cursor: "pointer",
			// A quick second press never zooms the page, and holding one selects no text and opens no menu.
			touchAction: "manipulation",
			userSelect: "none",
			"-webkit-touch-callout": "none",
			"@media (hover: hover)": {
				'&:hover:not(:disabled, [aria-disabled="true"])': {
					backgroundColor: "@number-input.stepper.hover.background",
				},
			},
		});
		selector(`${stepper} svg`, {
			flex: "none",
			width: "@number-input.icon.size",
			height: "@number-input.icon.size",
		});
		// With a finger, its hit area reaches past it, and nothing people see moves.
		selector(`${stepper}::after`, {
			[COARSE]: {
				content: '""',
				position: "absolute",
				// Measured from inside the button's border.
				inset: `calc(min(0px, (@number-input.height - ${MIN_TOUCH_TARGET}) / 2) - ${BORDER})`,
			},
		});
		// One that can't go further. It keeps its place, and a press on it is still heard.
		selector(`${stepper}[aria-disabled="true"]`, {
			color: `color-mix(in srgb, @number-input.icon.color 50%, transparent)`,
			cursor: "default",
			[FORCED_COLORS]: { color: "GrayText" },
		});
		selector(`${stepper}:disabled`, {
			cursor: "not-allowed",
			[FORCED_COLORS]: { color: "GrayText" },
		});
		selector(":where(.number-input)", {
			[MORE_CONTRAST]: { "--number-input--icon--color": "currentColor" },
		});

		// It takes no room while there's no error, like the Field's.
		selector(message, {
			margin: "0",
			marginBlockStart: "@number-input.message.gap",
			color: "@number-input.message.color",
			fontSize: "@number-input.message.font-size",
			overflowWrap: "break-word",
		});
		selector(`${message}:empty`, { display: "none" });
	},
);
