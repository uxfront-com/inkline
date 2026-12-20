import { createUseRecipe } from "@styleframe/theme";

import { FIELD_MUTED_TEXT, fieldSurfaceCompoundVariants } from "../input/createFieldRecipe";

/** The five sizes, the Input's, so a Select, an Input and a Button line up in a row. */
const sizes = ["xs", "sm", "md", "lg", "xl"] as const;
type Size = (typeof sizes)[number];

const colors = ["light", "dark", "neutral"] as const;
const variants = ["default", "soft", "ghost"] as const;

/**
 * What each size sets: the Input's min-height, inline padding, font size and corner, the icons' size
 * and the height and font size of the tags, as tall as the Tag of the same size.
 */
const sizeTokens = {
	xs: {
		height: "1.5rem",
		padding: "0.5rem",
		gap: "0.25rem",
		fontSize: "@font-size.xs",
		radius: "@border-radius.sm",
		iconSize: "0.875rem",
		tagHeight: "1.125rem",
		tagPadding: "0.25rem",
		tagFontSize: "0.6875rem",
	},
	sm: {
		height: "2rem",
		padding: "0.625rem",
		gap: "0.5rem",
		fontSize: "@font-size.xs",
		radius: "@border-radius.sm",
		iconSize: "1rem",
		tagHeight: "1.25rem",
		tagPadding: "0.5rem",
		tagFontSize: "0.75rem",
	},
	md: {
		height: "2.25rem",
		padding: "0.75rem",
		gap: "0.5rem",
		fontSize: "@font-size.sm",
		radius: "@border-radius.md",
		iconSize: "1rem",
		tagHeight: "1.5rem",
		tagPadding: "0.5rem",
		tagFontSize: "0.75rem",
	},
	lg: {
		height: "2.5rem",
		padding: "0.875rem",
		gap: "0.5rem",
		fontSize: "@font-size.md",
		radius: "@border-radius.md",
		iconSize: "1.25rem",
		tagHeight: "1.75rem",
		tagPadding: "0.5rem",
		tagFontSize: "0.875rem",
	},
	xl: {
		height: "3rem",
		padding: "1rem",
		gap: "0.5rem",
		fontSize: "@font-size.md",
		radius: "@border-radius.lg",
		iconSize: "1.25rem",
		tagHeight: "2rem",
		tagPadding: "0.5rem",
		tagFontSize: "0.875rem",
	},
} satisfies Record<Size, Record<string, string>>;

/** The smallest press WCAG 2.5.8 allows, and the height a finger needs on a touch screen. */
const MIN_TARGET = "1.5rem";
const MIN_TOUCH_TARGET = "2.75rem";

/** A dark theme around the Select, as Styleframe's `dark` modifier reads it. */
const DARK = ':is(.dark-theme, [data-theme="dark"])';

/** The declarations of one surface in the Input's recipe that the Select reads. */
interface Slot {
	background?: unknown;
	borderColor?: unknown;
	borderBottomColor?: unknown;
	color?: unknown;
	"&:hover-capable:hover"?: Slot;
	"&:dark"?: Slot;
	"&:dark:hover-capable:hover"?: Slot;
}

/** A declaration's value, where it's a string, or else `fallback`. */
const text = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback);

/** A surface's fill, border and text, from one of the Input's declarations. */
const readSurface = (slot: Slot | undefined) => ({
	background: text(slot?.background, "transparent"),
	border: text(
		slot?.borderColor && slot.borderColor !== "transparent"
			? slot.borderColor
			: slot?.borderBottomColor,
	),
	color: text(slot?.color),
});

/** A surface's border on hover, from one of the Input's declarations. */
const readHover = (slot: Slot | undefined) => text(slot?.borderColor ?? slot?.borderBottomColor);

/**
 * The Input's surface for each color and variant: its fill, its border, its text and its border on
 * hover, in the light theme and in the dark one, so a Select looks like the Input beside it and keeps
 * the contrast `fieldSurfaceContrast.test.ts` checks.
 */
export function selectSurfaces() {
	return fieldSurfaceCompoundVariants()
		.filter((cv) => cv.match.color && cv.match.variant)
		.map((cv) => {
			const css = cv.css as Slot;
			return {
				color: String(cv.match.color),
				variant: String(cv.match.variant),
				light: { ...readSurface(css), hover: readHover(css["&:hover-capable:hover"]) },
				dark: {
					...readSurface(css["&:dark"]),
					hover: readHover(css["&:dark:hover-capable:hover"]),
				},
			};
		});
}

/**
 * Select recipe: the field, its `<select>` and its button, the leading icon, the arrow, the tags and
 * the panel with its options, groups and separators. A Select is one component, so its parts are
 * styled by the `data-slot` `ISelect` renders, as the Field's and the Tag's are, and the root's class
 * reaches every one of them, the panel included, since it's the root's child in the page.
 *
 * Each part's look goes through the Open Components Select's 41 tokens, from `--select--height` to
 * `--select--separator--margin`. Each is set on `:where(.select)`, and each size's, color's and
 * variant's on `:where(.select.-size-<size>)` and the like, at zero specificity, so one class of yours
 * that sets one wins. Its axes are the Input's: `color` (`light`, `dark`, `neutral`), `variant`
 * (`default`, `soft`, `ghost`) and `size` (`xs` to `xl`), with the Input's surface for each color and
 * variant.
 *
 * Both controls are always in the page. The `<select>` paints while it holds `data-slot="control"`,
 * before any script runs and on touch screens, and the button paints once the script has moved the
 * control to it. Each covers the field, so nothing moves as they swap. The selectors use `:has()`,
 * pseudo-elements and media queries, which are raw CSS rather than registered modifiers, so they're
 * declared in the `setup` callback.
 */
export const useSelectRecipe = createUseRecipe(
	"select",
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
				xs: {},
				sm: {},
				md: {},
				lg: {},
				xl: {},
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

		const md = sizeTokens.md;
		const neutral = selectSurfaces().find(
			(surface) => surface.color === "neutral" && surface.variant === "default",
		);
		if (!neutral) {
			throw new Error("useSelectRecipe: the Input has no neutral default surface to match.");
		}
		const defaults: Record<string, string> = {
			// The field.
			"select.height": md.height,
			"select.padding": md.padding,
			"select.gap": md.gap,
			"select.font-size": md.fontSize,
			"select.radius": md.radius,
			"select.border-color": neutral.light.border,
			"select.background": neutral.light.background,
			"select.icon.size": md.iconSize,
			"select.leading.color": FIELD_MUTED_TEXT,
			"select.value.placeholder-color": FIELD_MUTED_TEXT,
			"select.arrow.size": md.iconSize,
			"select.arrow.color": FIELD_MUTED_TEXT,
			// The panel, which looks like the Dropdown Menu's.
			"select.panel.offset": "0.25rem",
			"select.panel.padding": "0.25rem",
			"select.panel.max-height": "16rem",
			"select.panel.radius": "@border-radius.md",
			"select.panel.border-color": "@color.gray-200",
			"select.panel.background": "@color.white",
			"select.panel.box-shadow": "@box-shadow.md",
			// The options.
			"select.option.padding-block": "0.375rem",
			"select.option.padding-inline": "0.5rem",
			"select.option.radius": "@border-radius.sm",
			"select.option.color": "inherit",
			"select.option.hover.background": "color-mix(in srgb, currentColor 8%, transparent)",
			"select.option.selected.background": "transparent",
			"select.option.selected.font-weight": "@font-weight.semibold",
			"select.option.disabled.opacity": "0.5",
			// The tags, which set the Tag's own tokens.
			"select.tag.height": md.tagHeight,
			"select.tag.padding": md.tagPadding,
			"select.tag.radius": "0.25rem",
			"select.tag.font-size": md.tagFontSize,
			"select.tag.background": "color-mix(in srgb, currentColor 10%, transparent)",
			"select.tag.color": "inherit",
			"select.tag.icon.size": "1em",
			// The groups and the separators.
			"select.group-label.padding-block": "0.375rem",
			"select.group-label.padding-inline": "0.5rem",
			"select.group-label.font-size": "@font-size.xs",
			"select.group-label.font-weight": "@font-weight.medium",
			"select.group-label.color": FIELD_MUTED_TEXT,
			"select.separator.color": "@color.gray-200",
			"select.separator.margin": "0.25rem",
		};
		const tokens = Object.fromEntries(
			Object.entries(defaults).map(([name, value]) => [
				name,
				variable(name, value, { default: true }),
			]),
		);
		/** Sets each token in `values` on `target`, by its name without `select.`. */
		const set = (target: string, values: Record<string, string>) =>
			selector(target, ({ variable }) => {
				for (const [name, value] of Object.entries(values)) {
					const token = tokens[`select.${name}`];
					if (!token) {
						throw new Error(`useSelectRecipe: no \`select.${name}\` token to set.`);
					}
					variable(token, value);
				}
			});

		set(
			":where(.select)",
			Object.fromEntries(
				Object.entries(defaults).map(([name, value]) => [name.slice("select.".length), value]),
			),
		);
		// The panel's own surface in the dark theme, as the Dropdown Menu's.
		set(`:where(${DARK} .select)`, {
			"panel.border-color": "@color.gray-700",
			"panel.background": "@color.gray-900",
			"separator.color": "@color.gray-700",
		});

		for (const size of sizes.filter((size) => size !== "md")) {
			const values = sizeTokens[size];
			set(`:where(.select.-size-${size})`, {
				height: values.height,
				padding: values.padding,
				gap: values.gap,
				"font-size": values.fontSize,
				radius: values.radius,
				"icon.size": values.iconSize,
				"arrow.size": values.iconSize,
				"tag.height": values.tagHeight,
				"tag.padding": values.tagPadding,
				"tag.font-size": values.tagFontSize,
			});
		}

		// The Input's surface, for each color and variant, and on hover where a pointer hovers. The
		// text color isn't a token: it's the field's own `color`, which `currentColor` mixes from.
		for (const surface of selectSurfaces()) {
			const target = `.select.-color-${surface.color}.-variant-${surface.variant}`;
			for (const [theme, values] of [
				["", surface.light],
				[`${DARK} `, surface.dark],
			] as const) {
				set(`:where(${theme}${target})`, {
					background: values.background,
					"border-color": values.border,
				});
				selector(`:where(${theme}${target})`, { color: values.color });
				selector(
					`:where(${theme}${target}):hover:not(:has(> [data-slot="control"]:disabled, > [data-slot="control"][aria-readonly="true"]))`,
					{
						// More contrast keeps its full-strength border on hover too.
						"@media (hover: hover) and (prefers-contrast: no-preference)": {
							"--select--border-color": values.hover,
						},
					},
				);
			}
		}

		// Room for the arrow, and for the leading icon where there's one.
		const paddingStart = variable("select.padding-start", "@select.padding", { default: true });
		const paddingEnd = variable(
			"select.padding-end",
			"calc(@select.padding + @select.arrow.size + @select.gap)",
			{ default: true },
		);
		selector(":where(.select)", ({ variable }) => {
			variable(paddingStart, "@select.padding");
			variable(paddingEnd, "calc(@select.padding + @select.arrow.size + @select.gap)");
		});
		selector(':where(.select:has(> [data-slot="leading"]:not(:empty)))', ({ variable }) => {
			variable(paddingStart, "calc(@select.padding + @select.icon.size + @select.gap)");
		});

		// The field. Its parts share one grid cell, so the control fills it under the icons, and a
		// press anywhere on the field reaches the control.
		selector(".select", {
			position: "relative",
			display: "grid",
			gridTemplateColumns: "minmax(0, 1fr)",
			boxSizing: "border-box",
			// A min-height in rem, so the field grows with larger text, and with its tags.
			minHeight: "@select.height",
			minWidth: "0",
			borderWidth: "1px",
			borderStyle: "solid",
			borderColor: "@select.border-color",
			borderRadius: "@select.radius",
			backgroundColor: "@select.background",
			fontFamily: "inherit",
			fontSize: "@select.font-size",
			lineHeight: "1.25",
			textAlign: "start",
		});
		// A ghost field is underlined, like a ghost Input.
		selector(".select.-variant-ghost", {
			borderColor: "transparent",
			borderBottomColor: "@select.border-color",
			borderEndStartRadius: "0",
			borderEndEndRadius: "0",
		});

		// The `<select>`, which does the form's work in both renderings. It covers the field, see-through
		// and out of reach, never `display: none`, which would make a required one unfocusable and block
		// the submit in silence. It paints while it's the control.
		selector(".select > select", {
			position: "absolute",
			inset: "0",
			boxSizing: "border-box",
			width: "100%",
			height: "100%",
			margin: "0",
			paddingBlock: "0",
			paddingInline: "@select.padding-start @select.padding-end",
			border: "0",
			borderRadius: "inherit",
			appearance: "none",
			background: "transparent",
			color: "inherit",
			font: "inherit",
			// The root draws the focus ring, around the whole field.
			outline: "none",
			opacity: "0",
			pointerEvents: "none",
		});
		selector('.select > select[data-slot="control"]', {
			opacity: "1",
			pointerEvents: "auto",
			cursor: "pointer",
		});
		selector('.select > select[data-slot="control"]:has(> option[hidden]:checked)', {
			color: "@select.value.placeholder-color",
		});
		// While the `<select>` is the control, the button keeps its place, so the field keeps its size,
		// and doesn't paint. The tags go, since a native select shows its own values.
		selector('.select:has(> select[data-slot="control"]) > button[role="combobox"]', {
			visibility: "hidden",
		});
		selector('.select:has(> select[data-slot="control"]) > [data-slot="tags"]', {
			display: "none",
		});

		// The button, the control once the script runs.
		selector('.select > button[role="combobox"]', {
			gridArea: "1 / 1",
			position: "relative",
			display: "flex",
			alignItems: "center",
			boxSizing: "border-box",
			width: "100%",
			minWidth: "0",
			margin: "0",
			paddingBlock: "0",
			paddingInline: "@select.padding-start @select.padding-end",
			border: "0",
			borderRadius: "inherit",
			background: "transparent",
			color: "inherit",
			font: "inherit",
			textAlign: "start",
			outline: "none",
			cursor: "pointer",
		});
		selector('.select > button[role="combobox"]:disabled', {
			cursor: "not-allowed",
		});
		selector('.select > button[role="combobox"][aria-readonly="true"]', {
			cursor: "default",
		});
		selector('.select > button > [data-slot="value"]', {
			minWidth: "0",
			overflow: "hidden",
			textOverflow: "ellipsis",
			whiteSpace: "nowrap",
		});
		selector('.select > button > [data-slot="value"][data-placeholder]', {
			color: "@select.value.placeholder-color",
		});
		// The value the combobox reads out, while the tags show it.
		selector('.select > button > [data-slot="value"][data-tags]', {
			position: "absolute",
			width: "1px",
			height: "1px",
			overflow: "hidden",
			clipPath: "inset(50%)",
			whiteSpace: "nowrap",
		});
		selector('.select > button > [data-slot="icon"]', {
			marginInlineEnd: "@select.gap",
		});

		// Icons. Each one renders only when it's given, and an empty one, which some frameworks render
		// for a slot nobody filled, takes no room.
		selector('.select [data-slot="icon"]', {
			display: "inline-flex",
			flexShrink: "0",
			alignItems: "center",
		});
		selector('.select [data-slot="icon"] > svg', {
			width: "@select.icon.size",
			height: "@select.icon.size",
		});
		selector('.select [data-slot="icon"]:empty, .select > [data-slot="leading"]:empty', {
			display: "none",
		});

		// The leading icon and the arrow, above the control, which a press goes through.
		selector('.select > [data-slot="leading"], .select > [data-slot="arrow"]', {
			gridArea: "1 / 1",
			alignSelf: "center",
			display: "inline-flex",
			pointerEvents: "none",
		});
		selector('.select > [data-slot="leading"]', {
			justifySelf: "start",
			marginInlineStart: "@select.padding",
			color: "@select.leading.color",
		});
		selector('.select > [data-slot="leading"] svg', {
			width: "@select.icon.size",
			height: "@select.icon.size",
		});
		selector('.select > [data-slot="arrow"]', {
			justifySelf: "end",
			marginInlineEnd: "@select.padding",
			color: "@select.arrow.color",
		});
		// The default chevron. An icon in the arrow slot keeps its own size.
		selector('.select > [data-slot="arrow"] > svg', {
			display: "block",
			width: "@select.arrow.size",
			height: "@select.arrow.size",
		});
		selector('.select[data-state="open"] > [data-slot="arrow"]', {
			rotate: "180deg",
		});

		// The tags, in the control's cell. Only the tags take a press of their own, so a press between
		// them opens the panel.
		selector('.select > [data-slot="tags"]', {
			gridArea: "1 / 1",
			alignSelf: "center",
			display: "flex",
			flexWrap: "wrap",
			alignItems: "center",
			gap: "0.25rem",
			minWidth: "0",
			paddingBlock: "0.25rem",
			paddingInline: "calc(@select.padding / 2) @select.padding-end",
			pointerEvents: "none",
		});
		selector('.select:has(> [data-slot="leading"]:not(:empty)) > [data-slot="tags"]', {
			paddingInlineStart: "@select.padding-start",
		});
		// Each tag's holder, which leaves the tag a flex item of its own.
		selector('.select > [data-slot="tags"] > [data-slot="tag-item"]', {
			display: "contents",
			pointerEvents: "auto",
		});
		// A value's icon, before its label in its tag.
		selector('.select > [data-slot="tags"] .tag [data-slot="icon"]', {
			display: "inline-flex",
			marginInlineEnd: "0.25em",
			verticalAlign: "middle",
		});
		// Each tag is a Tag, whose tokens take the Select's.
		selector('.select > [data-slot="tags"] .tag', {
			"--tag--height": "@select.tag.height",
			"--tag--padding": "@select.tag.padding",
			"--tag--radius": "@select.tag.radius",
			"--tag--font-size": "@select.tag.font-size",
			"--tag--background": "@select.tag.background",
			"--tag--color": "@select.tag.color",
			"--tag--icon--size": "@select.tag.icon.size",
		});

		// The field's states, read from the active control.
		selector('.select:has(> [data-slot="control"]:focus-visible)', {
			outline: `2px solid ${focusColor}`,
			outlineOffset: "2px",
		});
		selector('.select:has(> [data-slot="control"][aria-readonly="true"])', {
			// Dashed, like a read-only Input, while the value keeps its contrast.
			borderStyle: "dashed",
		});
		selector('.select:has(> [data-slot="control"][aria-invalid="true"])', {
			"--select--border-color": "@color.error",
			// A second pixel of border, drawn inside, so the field doesn't grow.
			boxShadow: "inset 0 0 0 1px @select.border-color",
		});
		selector('.select:has(> [data-slot="control"]:disabled)', {
			opacity: "0.5",
			cursor: "not-allowed",
		});
		// The field already dims its tags, so a disabled tag doesn't dim again.
		selector('.select > [data-slot="tags"] .tag[data-disabled]', {
			opacity: "1",
		});

		// The panel: as wide as the field, beside it, flipped when there's no room and shrunk when no
		// side has it. `startPosition` places it, once it's open.
		selector('.select > [data-slot="panel"]', {
			position: "fixed",
			inset: "auto",
			boxSizing: "border-box",
			width: "max-content",
			maxWidth: "calc(100vw - 2rem)",
			maxHeight: "min(@select.panel.max-height, 100dvh - 2rem)",
			margin: "@select.panel.offset 0",
			padding: "@select.panel.padding",
			overflowY: "auto",
			borderWidth: "1px",
			borderStyle: "solid",
			borderColor: "@select.panel.border-color",
			borderRadius: "@select.panel.radius",
			backgroundColor: "@select.panel.background",
			boxShadow: "@select.panel.box-shadow",
			color: "@color.text",
			fontFamily: "inherit",
			fontSize: "@select.font-size",
			lineHeight: "1.25",
			overflowWrap: "anywhere",
		});

		// Groups and separators.
		selector('.select [data-slot="group-label"]', {
			paddingBlock: "@select.group-label.padding-block",
			paddingInline: "@select.group-label.padding-inline",
			color: "@select.group-label.color",
			fontSize: "@select.group-label.font-size",
			fontWeight: "@select.group-label.font-weight",
		});
		selector('.select [data-slot="separator"]', {
			height: "1px",
			marginBlock: "@select.separator.margin",
			backgroundColor: "@select.separator.color",
		});

		// Options. Each state reads the attribute that exposes it, so what people see and what assistive
		// technologies report can't drift apart.
		const option = '.select [data-slot="option"]';
		selector(option, {
			display: "flex",
			alignItems: "center",
			gap: "@select.gap",
			boxSizing: "border-box",
			minHeight: MIN_TARGET,
			paddingBlock: "@select.option.padding-block",
			paddingInline: "@select.option.padding-inline",
			borderRadius: "@select.option.radius",
			color: "@select.option.color",
			cursor: "pointer",
		});
		// The label takes the room between the icon and the check mark.
		selector(`${option} > [data-slot="option-label"]`, {
			flex: "1",
			minWidth: "0",
		});
		selector(`${option} > [data-slot="check"]`, {
			flexShrink: "0",
			width: "@select.icon.size",
			height: "@select.icon.size",
			visibility: "hidden",
		});
		selector(`${option}:hover:not([aria-disabled="true"])`, {
			"@media (hover: hover)": {
				backgroundColor: "@select.option.hover.background",
			},
		});
		// The highlight from the keyboard, since focus stays on the control: the hover's background, and
		// an outline that doesn't rest on color.
		selector(`${option}[data-active="true"]`, {
			backgroundColor: "@select.option.hover.background",
			outline: `2px solid ${focusColor}`,
			outlineOffset: "-2px",
		});
		selector(`${option}[aria-selected="true"]`, {
			backgroundColor: "@select.option.selected.background",
			fontWeight: "@select.option.selected.font-weight",
		});
		selector(`${option}[aria-selected="true"][data-active="true"]`, {
			backgroundColor: "@select.option.hover.background",
		});
		// A check mark as well as the weight, so a picked option doesn't rest on one cue.
		selector(`${option}[aria-selected="true"] > [data-slot="check"]`, {
			visibility: "visible",
		});
		selector(`${option}[aria-disabled="true"]`, {
			opacity: "@select.option.disabled.opacity",
			cursor: "not-allowed",
		});

		// On touch screens the text is at least 16px, or Safari on iOS zooms in when the control gets
		// focus, as with the Input, and the targets reach at least 44px tall: the field, less the 1px of
		// border they reach out from, and each option.
		selector(".select", {
			"@media (any-pointer: coarse)": {
				fontSize: "max(@select.font-size, 1rem)",
			},
		});
		selector(".select > select", {
			"@media (any-pointer: coarse)": {
				insetBlock: `min(0px, (@select.height - ${MIN_TOUCH_TARGET}) / 2 - 1px)`,
				height: "auto",
			},
		});
		selector('.select > button[role="combobox"]::after', {
			"@media (any-pointer: coarse)": {
				content: '""',
				position: "absolute",
				insetBlock: `min(0px, (@select.height - ${MIN_TOUCH_TARGET}) / 2 - 1px)`,
				insetInline: "0",
			},
		});
		selector(option, {
			"@media (any-pointer: coarse)": {
				minHeight: MIN_TOUCH_TARGET,
			},
		});
		// Rows of tags sit far enough apart that their remove buttons' targets don't cover each other.
		selector('.select > [data-slot="tags"]', {
			"@media (any-pointer: coarse)": {
				rowGap: `max(0.25rem, ${MIN_TOUCH_TARGET} - @select.tag.height)`,
			},
		});

		// The arrow turns and the panel fades in, unless people have asked for less motion.
		selector('.select > [data-slot="arrow"]', {
			"@media (prefers-reduced-motion: no-preference)": {
				transition: "rotate 150ms ease-out",
			},
		});
		selector('.select > [data-slot="panel"]:popover-open', {
			"@media (prefers-reduced-motion: no-preference)": {
				transition: "opacity 150ms ease-out",
				"@starting-style": {
					opacity: "0",
				},
			},
		});

		// With more contrast, the borders are drawn in the text color at full strength.
		selector(".select", {
			"@media (prefers-contrast: more)": {
				"--select--border-color": "currentColor",
				"--select--panel--border-color": "currentColor",
			},
		});

		// Forced colors mode drops backgrounds and shadows, so states take system colors.
		selector(`.select:has(> [data-slot="control"]:focus-visible), ${option}[data-active="true"]`, {
			"@media (forced-colors: active)": {
				outlineColor: "Highlight",
			},
		});
		selector('.select:has(> [data-slot="control"]:disabled)', {
			"@media (forced-colors: active)": {
				borderColor: "GrayText",
				color: "GrayText",
				opacity: "1",
			},
		});
		selector('.select > [data-slot="panel"]', {
			"@media (forced-colors: active)": {
				borderColor: "CanvasText",
			},
		});
		selector(`${option}[aria-disabled="true"]`, {
			"@media (forced-colors: active)": {
				color: "GrayText",
				opacity: "1",
			},
		});
	},
);
