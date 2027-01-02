import { createUseRecipe } from "@styleframe/theme";

import { selectSurfaces } from "../select/useSelectRecipe";

const colors = ["light", "dark", "neutral"] as const;
const variants = ["default", "soft", "ghost"] as const;
const sizes = ["sm", "md", "lg"] as const;

/** What each size sets: the cells of `useOtpInputCellRecipe` and the gap of `useOtpInputRowRecipe`, in rem. */
const sizeTokens = {
	sm: {
		cell: "2.5rem",
		radius: "@border-radius.sm",
		fontSize: "@font-size.sm",
		gap: "0.5rem",
	},
	md: {
		cell: "3rem",
		radius: "@border-radius.md",
		fontSize: "@font-size.md",
		gap: "0.75rem",
	},
	lg: {
		cell: "3.5rem",
		radius: "@border-radius.md",
		fontSize: "@font-size.lg",
		gap: "1rem",
	},
};

/** The narrowest gap that has room for a dash. */
const GROUPED_GAP = "0.75rem";

/** The lengths a code can have. */
const lengths = [4, 5, 6, 7, 8, 9, 10];

/** The height a finger needs on a touch screen. */
const MIN_TOUCH_TARGET = "2.75rem";

/** The cells' borders, which the dash is placed past. */
const BORDER_WIDTH = "1px";

/** A dark theme around the field, as Styleframe's `dark` modifier reads it. */
const DARK = ':is(.dark-theme, [data-theme="dark"])';

/**
 * The gap between two cells. In a row with less room than it asks for, the gaps never take more than a
 * third of it, so the cells keep a width. `room` is the row's width: `100%` on the row itself, and
 * `100cqi` on what's in it.
 */
const gapIn = (room: "100%" | "100cqi") =>
	`min(@otp-input.gap, ${room} / (var(--otp-input--length) * 3))`;

/** From the start of one cell to the start of the next. */
const STEP = `(100cqi + ${gapIn("100cqi")}) / var(--otp-input--length)`;

/** How wide a dash is drawn, which is never past its gap. */
const DASH = `min(@otp-input.dash.width, ${gapIn("100cqi")})`;

/**
 * OTP Input recipe: one text field over a row of cells that are only drawn. It goes on a root that has
 * `useOtpInputRowRecipe` too, around cells with `useOtpInputCellRecipe` and `data-slot="cell"`, then an `<input>`
 * with `data-slot="control"`, as `IOtpInput` renders them. The root says how many cells there are with
 * `data-length`, from 4 to 10, and the last cell of a group has `data-group-end`.
 *
 * The text people see is the `<input>`'s own. In a monospace font, `letter-spacing` puts each
 * character in the middle of its cell, at any width, since the row is a container and `cqi` measures
 * it. The `<input>` is one step wider than the row, which clips it: the last character has space after
 * it too, and in a field as wide as the row a full code would scroll out of its cells.
 *
 * Its axes are the cell's `color`, `variant` and `size`, with the Input's surface for each color and
 * variant. Each state is read from the attribute on the `<input>` that exposes it, so the cell's own
 * `invalid` and `disabled` stay off. Its look goes through these tokens, set at zero specificity, so
 * one class of yours that sets one wins:
 *
 * - `--otp-input--cell--width`, `--otp-input--cell--height`, `--otp-input--cell--radius` and
 *   `--otp-input--cell--border-color`
 * - `--otp-input--gap`, `--otp-input--dash--width` and `--otp-input--dash--color`
 * - `--otp-input--color`, `--otp-input--font-size` and `--otp-input--font-family`, which has to be
 *   monospace
 *
 * No selector uses a child combinator, since Angular renders the `<input>` inside a host element.
 */
export const useOtpInputRecipe = createUseRecipe(
	"otp-input",
	{
		base: {},
		variants: {
			color: {
				light: {},
				dark: {},
				neutral: {},
			},
			variant: {
				default: {},
				soft: {},
				ghost: {},
			},
			size: {
				sm: {},
				md: {},
				lg: {},
			},
		},
		compoundVariants: [
			...colors.map((color) => ({ match: { color }, className: `-color-${color}` })),
			...variants.map((variant) => ({ match: { variant }, className: `-variant-${variant}` })),
			...sizes.map((size) => ({ match: { size }, className: `-size-${size}` })),
		],
		defaultVariants: {
			color: "neutral",
			variant: "default",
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

		const surfaces = selectSurfaces();
		const neutral = surfaces.find(
			(surface) => surface.color === "neutral" && surface.variant === "default",
		);
		if (!neutral) {
			throw new Error("useOtpInputRecipe: the Input has no neutral default surface to match.");
		}
		const defaults: Record<string, string> = {
			color: neutral.light.color,
			"font-size": sizeTokens.md.fontSize,
			"font-family": "@font-family.mono",
			gap: sizeTokens.md.gap,
			"cell.width": sizeTokens.md.cell,
			"cell.height": sizeTokens.md.cell,
			"cell.radius": sizeTokens.md.radius,
			"cell.border-color": neutral.light.border,
			"dash.width": "0.375rem",
			"dash.color": "var(--otp-input--cell--border-color)",
		};
		const tokens = Object.fromEntries(
			Object.entries(defaults).map(([name, value]) => [
				name,
				variable(`otp-input.${name}`, value, { default: true }),
			]),
		);
		/** Sets each token in `values` on `target`, by its name without `otp-input.`. */
		const set = (target: string, values: Record<string, string>) =>
			selector(target, ({ variable }) => {
				for (const [name, value] of Object.entries(values)) {
					const token = tokens[name];
					if (!token) {
						throw new Error(`useOtpInputRecipe: no \`otp-input.${name}\` token to set.`);
					}
					variable(token, value);
				}
			});

		const cell = '.otp-cell[data-slot="cell"]';
		const control = '[data-slot="control"]';
		/** The root while its `<input>` matches `state`. */
		const rootWhen = (state: string) => `.otp-input:has(${control}${state})`;

		set(":where(.otp-input)", defaults);
		for (const size of sizes) {
			const values = sizeTokens[size];
			set(`:where(.otp-input.-size-${size})`, {
				"cell.width": values.cell,
				"cell.height": values.cell,
				"cell.radius": values.radius,
				"font-size": values.fontSize,
				gap: values.gap,
			});
		}
		// Every gap grows, since the characters are all the same distance apart.
		set(":where(.otp-input.-size-sm:has([data-group-end]))", { gap: GROUPED_GAP });

		// The Input's surface, for each color and variant, and on hover where a pointer hovers.
		for (const surface of surfaces) {
			const target = `.otp-input.-color-${surface.color}.-variant-${surface.variant}`;
			for (const [theme, values] of [
				["", surface.light],
				[`${DARK} `, surface.dark],
			] as const) {
				set(`:where(${theme}${target})`, {
					color: values.color,
					"cell.border-color": values.border,
				});
				selector(
					`:where(${theme}${target}):hover:not(:has(${control}:is(:disabled, [readonly])))`,
					{
						// More contrast keeps its full-strength border on hover too.
						"@media (hover: hover) and (prefers-contrast: no-preference)": {
							"--otp-input--cell--border-color": values.hover,
						},
					},
				);
			}
		}

		// CSS can't read a number from an attribute in every browser yet.
		for (const length of lengths) {
			selector(`.otp-input[data-length="${length}"]`, {
				"--otp-input--length": String(length),
			});
		}

		// The row. It's as wide as its cells and gaps, and shrinks where there's less room.
		selector(".otp.otp-input", {
			position: "relative",
			boxSizing: "border-box",
			containerType: "inline-size",
			gap: gapIn("100%"),
			width:
				"calc(var(--otp-input--length) * (@otp-input.cell.width + @otp-input.gap) - @otp-input.gap)",
			minWidth: "0",
			maxWidth: "100%",
			// Hides the end of the `<input>`, which is wider than the row.
			overflowX: "clip",
			borderRadius: "@otp-input.cell.radius",
			color: "@otp-input.color",
			// A code runs left to right on every page, and so do its cells.
			direction: "ltr",
		});

		// The cells, whose fill is `useOtpInputCellRecipe`'s.
		selector(`.otp-input ${cell}`, {
			position: "relative",
			flex: "1 1 0",
			width: "auto",
			minWidth: "0",
			height: "@otp-input.cell.height",
			borderWidth: BORDER_WIDTH,
			borderColor: "@otp-input.cell.border-color",
			borderRadius: "@otp-input.cell.radius",
		});
		// A ghost cell is underlined, like a ghost Input.
		selector(`.otp-input.-variant-ghost ${cell}`, {
			borderColor: "transparent",
			borderBottomColor: "@otp-input.cell.border-color",
			borderBottomLeftRadius: "0",
			borderBottomRightRadius: "0",
		});
		// The dash between two groups, in the middle of the gap. It's a border, since forced colors mode
		// keeps borders and drops backgrounds.
		selector(".otp-input [data-group-end]::after", {
			content: '""',
			position: "absolute",
			top: "calc(50% - 1px)",
			left: `calc(100% + ${BORDER_WIDTH} + (${gapIn("100cqi")} - ${DASH}) / 2)`,
			width: DASH,
			borderTop: "2px solid @otp-input.dash.color",
		});

		selector(`.otp-input ${control}`, {
			position: "absolute",
			insetBlock: "0",
			left: "0",
			boxSizing: "border-box",
			width: `calc(100% + ${STEP})`,
			margin: "0",
			padding: "0",
			// Half of what's left of a cell around one character.
			paddingLeft: `calc((${STEP} - ${gapIn("100cqi")} - 1ch) / 2)`,
			border: "0",
			borderRadius: "0",
			background: "transparent",
			color: "inherit",
			fontFamily: "@otp-input.font-family",
			fontSize: "@otp-input.font-size",
			fontWeight: "@font-weight.medium",
			fontVariantLigatures: "none",
			// Important, so that people's own text spacing doesn't pull the code out of its cells.
			letterSpacing: `calc(${STEP} - 1ch) !important`,
			// A space takes up no room, so a pasted `123 456` sits right before it's cleaned.
			wordSpacing: `calc(-1 * ${STEP}) !important`,
			textAlign: "left",
			textIndent: "0",
			textTransform: "none",
			// The root draws the focus ring, around the whole row.
			outline: "none",
		});
		// The browser paints its autofill color over the cells, so keep it to the characters.
		selector(`.otp-input ${control}:autofill`, {
			backgroundClip: "text",
			"-webkit-text-fill-color": "@otp-input.color",
		});

		// States.
		selector(rootWhen(":focus-visible"), {
			outline: `2px solid ${focusColor}`,
			outlineOffset: "2px",
		});
		// Dashed, like a read-only Input, while the code keeps its contrast.
		selector(`${rootWhen("[readonly]")} ${cell}`, {
			borderStyle: "dashed",
		});
		selector(`.otp-input ${control}[readonly]`, {
			cursor: "default",
		});
		selector(rootWhen('[aria-invalid="true"]'), {
			"--otp-input--cell--border-color": "@color.error",
		});
		selector(`${rootWhen('[aria-invalid="true"]')} ${cell}`, {
			borderColor: "@otp-input.cell.border-color",
			// A second pixel of border, drawn inside, so the cells don't grow.
			boxShadow: "inset 0 0 0 1px @otp-input.cell.border-color",
		});
		selector(rootWhen(":disabled"), {
			opacity: "0.5",
		});
		selector(`.otp-input ${control}:disabled`, {
			cursor: "not-allowed",
		});

		// On touch screens the text is at least 16px, or Safari on iOS zooms in when the field gets
		// focus, and the `<input>` reaches past smaller cells to a hit area at least 44px tall.
		selector(`.otp-input ${control}`, {
			"@media (any-pointer: coarse)": {
				insetBlock: `min(0px, (@otp-input.cell.height - ${MIN_TOUCH_TARGET}) / 2)`,
				fontSize: "max(@otp-input.font-size, 1rem, 16px)",
			},
		});

		// With more contrast, the borders are drawn in the text color at full strength.
		selector(".otp-input", {
			"@media (prefers-contrast: more)": {
				"--otp-input--cell--border-color": "currentColor",
			},
		});

		// Forced colors mode puts a plate behind text, and here it would cut the cells' borders. So the
		// `<input>` opts out, and takes the system's colors by name.
		selector(`.otp-input ${control}`, {
			"@media (forced-colors: active)": {
				color: "CanvasText",
				forcedColorAdjust: "none",
			},
		});
		selector(`.otp-input ${control}:autofill`, {
			"@media (forced-colors: active)": {
				"-webkit-text-fill-color": "CanvasText",
			},
		});
		selector(rootWhen(":focus-visible"), {
			"@media (forced-colors: active)": {
				outlineColor: "Highlight",
			},
		});
		selector(rootWhen(":disabled"), {
			"@media (forced-colors: active)": {
				"--otp-input--cell--border-color": "GrayText",
				opacity: "1",
			},
		});
		selector(`.otp-input ${control}:disabled`, {
			"@media (forced-colors: active)": {
				color: "GrayText",
			},
		});
	},
);
