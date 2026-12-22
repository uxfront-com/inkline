import { createUseRecipe } from "@styleframe/theme";

/** The smallest press WCAG 2.5.8 allows, and the height a finger needs on a touch screen. */
const MIN_TARGET = "1.5rem";
const MIN_TOUCH_TARGET = "2.75rem";

/** The three tokens of the text shown when nothing matches, which the Select has no part for. */
export const COMBOBOX_EMPTY = {
	"padding-block": "0.375rem",
	"padding-inline": "0.5rem",
	color: "color-mix(in srgb, currentColor 70%, transparent)",
} as const;

/**
 * Combobox recipe: the text field, the toggle button, the tags' row under the text and the text shown
 * when nothing matches. It goes on a root that has the Select's recipe too, which draws the field, the
 * panel, the options, the groups, the separators and the tags from its `--select--…` tokens, so one
 * class restyles a Select and a Combobox alike. It has no axes of its own, since `useSelectRecipe`
 * has them.
 *
 * Its own tokens are the Open Components Combobox's three, set at zero specificity on
 * `:where(.combobox)`, so one class of yours that sets one wins:
 *
 * - `--combobox--empty--padding-block`: the space above and below the text shown when nothing matches.
 * - `--combobox--empty--padding-inline`: the space at its sides.
 * - `--combobox--empty--color`: its color.
 *
 * The Select's tokens are read as plain `var()`s, since its recipe may be registered after this one.
 * A part the Select's recipe places elsewhere is selected through both classes, `.select.combobox`, so
 * this one wins in either order.
 */
export const useComboboxRecipe = createUseRecipe("combobox", { base: {} }, (s) => {
	const { selector, variable } = s;

	const tokens = Object.entries(COMBOBOX_EMPTY).map(
		([name, value]) =>
			[variable(`combobox.empty.${name}`, value, { default: true }), value] as const,
	);
	selector(":where(.combobox)", ({ variable }) => {
		for (const [token, value] of tokens) {
			variable(token, value);
		}
	});

	selector(".combobox", {
		cursor: "text",
	});

	// The text field, on the field's first row, under the icons, with room for the toggle. The row is
	// as tall as an Input of the same size, less the border, which the root draws.
	selector(".combobox > input", {
		gridArea: "1 / 1",
		boxSizing: "border-box",
		width: "100%",
		minWidth: "0",
		minHeight: "calc(var(--select--height) - 2px)",
		margin: "0",
		paddingBlock: "0",
		paddingInline: "var(--select--padding-start) var(--select--padding-end)",
		border: "0",
		// So the browser's autofill color follows the field's rounded corners.
		borderRadius: "calc(var(--select--radius) - 1px)",
		background: "transparent",
		color: "inherit",
		font: "inherit",
		letterSpacing: "inherit",
		textAlign: "inherit",
		// The root draws the focus ring, around the whole field.
		outline: "none",
	});
	selector(".combobox > input::placeholder", {
		color: "var(--select--value--placeholder-color)",
		opacity: "1",
	});
	selector(".combobox > input:disabled", {
		cursor: "inherit",
	});

	// The picked option's icon, after the leading icon, if there's one, and before the text.
	selector('.combobox > [data-slot="icon"]', {
		gridArea: "1 / 1",
		alignSelf: "center",
		justifySelf: "start",
		marginInlineStart: "var(--select--padding-start)",
		pointerEvents: "none",
	});
	selector('.combobox:has(> [data-slot="icon"]:not(:empty)) > input', {
		paddingInlineStart:
			"calc(var(--select--padding-start) + var(--select--icon--size) + var(--select--gap))",
	});

	// The toggle takes a press of its own, at least 24 × 24px, and 44px tall on touch screens.
	selector('.select.combobox > [data-slot="arrow"]', {
		position: "relative",
		marginBlock: "0",
		padding: "0",
		border: "0",
		background: "transparent",
		font: "inherit",
		cursor: "pointer",
		pointerEvents: "auto",
	});
	selector('.select.combobox > [data-slot="arrow"]:disabled', {
		cursor: "inherit",
	});
	selector('.combobox > [data-slot="arrow"]::before', {
		content: '""',
		position: "absolute",
		inset: `min(0px, (var(--select--arrow--size) - ${MIN_TARGET}) / 2)`,
	});
	selector('.combobox > [data-slot="arrow"]::before', {
		"@media (any-pointer: coarse)": {
			insetBlock: `min(0px, (var(--select--arrow--size) - ${MIN_TOUCH_TARGET}) / 2)`,
		},
	});

	// The tags go on a row under the text, the field's whole width, where the Select has them in the
	// control's own cell. A leading icon stays on the first row, so it doesn't push them in.
	const tags =
		'.select.combobox > [data-slot="tags"], .select.combobox:has(> [data-slot="leading"]:not(:empty)) > [data-slot="tags"]';
	selector(tags, {
		gridArea: "2 / 1",
		paddingBlock: "0 0.25rem",
		paddingInline: "calc(var(--select--padding) / 2)",
	});
	// The first row of tags sits far enough under the text that a remove button's target, which reaches
	// past the tag on a touch screen, doesn't cover it.
	selector('.select.combobox > [data-slot="tags"]', {
		"@media (any-pointer: coarse)": {
			paddingBlock: `max(0px, (${MIN_TOUCH_TARGET} - var(--select--tag--height)) / 2)`,
		},
	});

	// The text shown when nothing matches. It isn't an option, so nothing highlights it.
	selector('.combobox [data-slot="empty"]', {
		paddingBlock: "@combobox.empty.padding-block",
		paddingInline: "@combobox.empty.padding-inline",
		color: "@combobox.empty.color",
	});
	selector('.combobox [data-slot="empty"]', {
		"@media (forced-colors: active)": {
			color: "GrayText",
		},
	});
});
