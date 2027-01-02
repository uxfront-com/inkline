import { createUseRecipe } from "@styleframe/theme";

/** The ring around an item with keyboard focus, outside it so it never covers what's on. */
const FOCUS_RING = {
	outlineWidth: "2px",
	outlineStyle: "solid",
	outlineColor: "@color.primary",
	outlineOffset: "2px",
};

/** The two looks an item that's on can have. Each is the opposite of what's off beside it. */
const ON_DARK_FILL = { background: "@color.gray-900", color: "@color.white" };
const ON_LIGHT_FILL = { background: "@color.white", color: "@color.gray-900" };

/**
 * An item that's on, in both themes. It keeps its fill and text while it's hovered, focused or held,
 * so each of those states is declared too: the ones for an item that's off would win otherwise.
 */
function on(light: Record<string, string>, dark = light) {
	return {
		"&:aria-pressed": light,
		"&:aria-pressed:hover": light,
		"&:aria-pressed:focus": light,
		"&:aria-pressed:active": light,
		"&:has-checked": light,
		"&:dark:aria-pressed": dark,
		"&:dark:aria-pressed:hover": dark,
		"&:dark:aria-pressed:focus": dark,
		"&:dark:aria-pressed:active": dark,
		"&:dark:has-checked": dark,
	};
}

/** A look whose border has the color of its fill, where the item has no edge of its own to keep. */
const edged = (look: typeof ON_DARK_FILL) => ({ ...look, borderColor: look.background });

/**
 * Toggle recipe — an item that's on or off and looks like a button. It's a
 * `<button>` with `aria-pressed`, or a `<label>` around a native radio, for a
 * choice of one.
 *
 * The three visual styles mirror the matching `button` recipe variants at rest:
 * `solid` (the default) is a filled surface with a subtle border, `outline` is
 * transparent with a border, and `ghost` is transparent with none. Hover, focus
 * and active tint an item that's off. An item that's on swaps its fill and its
 * text, so it never looks like one under the pointer.
 *
 * On is never a recipe argument: the recipe reads `aria-pressed`, or the
 * `:checked` radio inside, so what people see and what assistive technologies
 * report can't drift apart.
 *
 * Colours follow the form-control family (`checkbox` / `switch` / `input`):
 * `light` and `dark` are fixed across themes (their `&:dark` blocks re-assert
 * the surface), while `neutral` is adaptive and flips its fills under `&:dark`.
 * `outline` and `ghost` have no surface, so `light` is for a dark page and `dark`
 * for a light one.
 *
 * What needs `:has()`, a part or a media query is raw CSS rather than a
 * registered modifier, so it's declared in the `setup` callback.
 */
export const useToggleGroupItemRecipe = createUseRecipe(
	"toggle",
	{
		base: {
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			fontWeight: "@font-weight.medium",
			fontSize: "@font-size.sm",
			borderWidth: "@border-width.thin",
			borderStyle: "@border-style.solid",
			borderColor: "transparent",
			borderRadius: "@border-radius.md",
			lineHeight: "@line-height.normal",
			paddingTop: "@0.5",
			paddingBottom: "@0.5",
			paddingLeft: "@0.75",
			paddingRight: "@0.75",
			cursor: "pointer",
			transitionProperty: "color, background-color, border-color",
			transitionTimingFunction: "@easing.ease-in-out",
			transitionDuration: "150ms",
			textDecoration: "none",
			whiteSpace: "normal",
			userSelect: "none",
			outline: "none",
			"&:focus-visible": FOCUS_RING,
			"&:has-focus-visible": FOCUS_RING,
			"&:disabled": {
				cursor: "not-allowed",
				opacity: "0.75",
				pointerEvents: "none",
			},
		},
		variants: {
			color: {
				light: {},
				dark: {},
				neutral: {},
			},
			variant: {
				solid: {},
				outline: {},
				ghost: {},
			},
			size: {
				sm: {
					fontSize: "@font-size.xs",
					paddingTop: "@0.375",
					paddingBottom: "@0.375",
					paddingLeft: "@0.625",
					paddingRight: "@0.625",
					gap: "@0.375",
					borderRadius: "@border-radius.md",
				},
				md: {
					fontSize: "@font-size.sm",
					paddingTop: "@0.5",
					paddingBottom: "@0.5",
					paddingLeft: "@0.75",
					paddingRight: "@0.75",
					gap: "@0.375",
					borderRadius: "@border-radius.md",
				},
				lg: {
					fontSize: "@font-size.md",
					paddingTop: "@0.625",
					paddingBottom: "@0.625",
					paddingLeft: "@0.875",
					paddingRight: "@0.875",
					gap: "@0.5",
					borderRadius: "@border-radius.md",
				},
			},
		},
		// Each block mirrors the matching `button` recipe variant at rest, and `on()` adds the look of an
		// item that's on. A fixed `solid` keeps its border then, which shows its edge where the fill is the
		// page's own color.
		compoundVariants: [
			// Light surface — fixed light appearance; the `&:dark` block re-asserts the
			// surface (flipping text to stay readable) so it never adopts the dark theme.
			{
				match: { color: "light" as const, variant: "solid" as const },
				css: {
					background: "@color.white",
					color: "@color.text",
					borderColor: "@color.gray-200",
					"&:hover": { background: "@color.gray-100" },
					"&:focus": { background: "@color.gray-100" },
					"&:active": { background: "@color.gray-200" },
					"&:dark": {
						background: "@color.white",
						color: "@color.text-inverted",
						borderColor: "@color.gray-200",
					},
					...on(ON_DARK_FILL),
				},
			},
			{
				match: { color: "light" as const, variant: "outline" as const },
				css: {
					color: "@color.text-inverted",
					borderColor: "@color.gray-300",
					"&:hover": { background: "@color.gray-800" },
					"&:focus": { background: "@color.gray-800" },
					"&:active": { background: "@color.gray-750" },
					"&:dark": { color: "@color.text", borderColor: "@color.gray-300" },
					...on(edged(ON_LIGHT_FILL)),
				},
			},
			{
				match: { color: "light" as const, variant: "ghost" as const },
				css: {
					color: "@color.text-inverted",
					"&:hover": { background: "@color.gray-800" },
					"&:focus": { background: "@color.gray-800" },
					"&:active": { background: "@color.gray-750" },
					"&:dark": { color: "@color.text" },
					...on(edged(ON_LIGHT_FILL)),
				},
			},
			// Dark surface — fixed dark appearance; the `&:dark` block re-asserts the
			// surface so it stays dark in either theme.
			{
				match: { color: "dark" as const, variant: "solid" as const },
				css: {
					background: "@color.gray-900",
					color: "@color.white",
					borderColor: "@color.gray-800",
					"&:hover": { background: "@color.gray-800" },
					"&:focus": { background: "@color.gray-800" },
					"&:active": { background: "@color.gray-750" },
					"&:dark": {
						background: "@color.gray-900",
						color: "@color.white",
						borderColor: "@color.gray-800",
					},
					...on(ON_LIGHT_FILL),
				},
			},
			{
				match: { color: "dark" as const, variant: "outline" as const },
				css: {
					color: "@color.text",
					borderColor: "@color.gray-600",
					"&:hover": { background: "@color.gray-100" },
					"&:focus": { background: "@color.gray-100" },
					"&:active": { background: "@color.gray-200" },
					"&:dark": { color: "@color.text-inverted", borderColor: "@color.gray-600" },
					...on(edged(ON_DARK_FILL)),
				},
			},
			{
				match: { color: "dark" as const, variant: "ghost" as const },
				css: {
					color: "@color.text",
					"&:hover": { background: "@color.gray-100" },
					"&:focus": { background: "@color.gray-100" },
					"&:active": { background: "@color.gray-200" },
					"&:dark": { color: "@color.text-inverted" },
					...on(edged(ON_DARK_FILL)),
				},
			},
			// Neutral surface — adaptive. Light in light mode, dark in dark mode; the
			// `&:dark` block flips the surface and its hover/active fills.
			{
				match: { color: "neutral" as const, variant: "solid" as const },
				css: {
					background: "@color.white",
					color: "@color.text",
					borderColor: "@color.gray-200",
					"&:hover": { background: "@color.gray-100" },
					"&:focus": { background: "@color.gray-100" },
					"&:active": { background: "@color.gray-200" },
					"&:dark": {
						background: "@color.gray-900",
						color: "@color.white",
						borderColor: "@color.gray-800",
					},
					"&:dark:hover": { background: "@color.gray-800" },
					"&:dark:focus": { background: "@color.gray-800" },
					"&:dark:active": { background: "@color.gray-750" },
					...on(edged(ON_DARK_FILL), edged(ON_LIGHT_FILL)),
				},
			},
			{
				match: { color: "neutral" as const, variant: "outline" as const },
				css: {
					color: "@color.text",
					borderColor: "@color.gray-300",
					"&:hover": { background: "@color.gray-100" },
					"&:focus": { background: "@color.gray-100" },
					"&:active": { background: "@color.gray-200" },
					"&:dark": { color: "@color.gray-200", borderColor: "@color.gray-600" },
					"&:dark:hover": { background: "@color.gray-800" },
					"&:dark:focus": { background: "@color.gray-800" },
					"&:dark:active": { background: "@color.gray-750" },
					...on(edged(ON_DARK_FILL), edged(ON_LIGHT_FILL)),
				},
			},
			{
				match: { color: "neutral" as const, variant: "ghost" as const },
				css: {
					color: "@color.text",
					"&:hover": { background: "@color.gray-100" },
					"&:focus": { background: "@color.gray-100" },
					"&:active": { background: "@color.gray-200" },
					"&:dark": { color: "@color.gray-200" },
					"&:dark:hover": { background: "@color.gray-800" },
					"&:dark:focus": { background: "@color.gray-800" },
					"&:dark:active": { background: "@color.gray-750" },
					...on(edged(ON_DARK_FILL), edged(ON_LIGHT_FILL)),
				},
			},
		],
		defaultVariants: {
			color: "neutral",
			variant: "solid",
			size: "md",
		},
	},
	(s) => {
		const { modifier, selector } = s;

		// A radio's item is a `<label>`, so what it shows comes from the radio inside.
		modifier("has-checked", ({ declarations }) => ({ "&:has(:checked)": declarations }));
		modifier("has-focus-visible", ({ declarations }) => ({
			"&:has(:focus-visible)": declarations,
		}));

		selector(".toggle", {
			position: "relative",
			boxSizing: "border-box",
			// The least WCAG 2.5.8 asks of a target.
			minWidth: "1.5rem",
			minHeight: "1.5rem",
			maxWidth: "100%",
			textAlign: "center",
			// A word wider than the item breaks, so a long label never runs off the screen.
			overflowWrap: "anywhere",
		});
		// The radio covers its item and can't be seen, so the whole item is the target, for a finger that
		// explores the screen with a screen reader too.
		selector('.toggle [data-slot="control"]', {
			position: "absolute",
			inset: "0",
			width: "100%",
			height: "100%",
			margin: "0",
			opacity: "0",
			cursor: "inherit",
		});
		selector('.toggle [data-slot="leading"]', {
			display: "inline-flex",
			flex: "none",
			alignItems: "center",
		});
		selector('.toggle [data-slot="leading"] svg', { width: "1.25em", height: "1.25em" });
		selector('.toggle [data-slot="label"]', { minWidth: "0" });
		selector(".toggle:has(:disabled)", {
			cursor: "not-allowed",
			opacity: "0.75",
			pointerEvents: "none",
		});

		// Forced colors mode drops the fills, so what's on takes a pair of system colors. They're set here,
		// so it opts out, or the browser would put a backplate behind the label. `!important` puts one rule
		// over every color, variant and state.
		selector('.toggle[aria-pressed="true"], .toggle:has(:checked)', {
			"@media (forced-colors: active)": {
				forcedColorAdjust: "none",
				background: "Highlight !important",
				color: "HighlightText !important",
				borderColor: "Highlight !important",
			},
		});
		selector(".toggle:disabled, .toggle:has(:disabled)", {
			"@media (forced-colors: active)": {
				color: "GrayText !important",
				borderColor: "GrayText !important",
				opacity: "1",
			},
		});
		selector('.toggle[aria-pressed="true"]:disabled, .toggle:has(:checked:disabled)', {
			"@media (forced-colors: active)": {
				background: "GrayText !important",
				color: "Canvas !important",
			},
		});
	},
);
