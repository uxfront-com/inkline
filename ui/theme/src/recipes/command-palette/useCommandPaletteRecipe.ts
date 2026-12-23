import { createUseRecipe } from "@styleframe/theme";

/** The height a finger needs on a touch screen. */
const TOUCH_TARGET = "2.75rem";

/** The panel's text color at `share`, over whatever is behind it. */
const mix = (share: number) => `color-mix(in srgb, currentColor ${share}%, transparent)`;

/**
 * The Open Components Command Palette's tokens. Three colors are stronger than the standard's, since
 * the Dialog's `soft` and `subtle` panels are nearer to their text: the field's border has 3:1 at 60%,
 * its placeholder 4.5:1 at 75%, and the highlight's outline takes the text's own color, where
 * `color.focus` falls to 2.69:1 on the highlight. `commandPaletteContrast.test.ts` measures them all.
 */
export const COMMAND_PALETTE_TOKENS = {
	offset: "min(10vh, 6rem)",
	gap: "0.5rem",
	"control.height": "2.5rem",
	"control.padding-inline": "0.75rem",
	"control.radius": "0.5rem",
	"control.font-size": "0.875rem",
	"control.border-color": mix(60),
	"control.placeholder-color": mix(75),
	"list.max-height": "24rem",
	"option.min-height": "2.25rem",
	"option.padding-block": "0.375rem",
	"option.padding-inline": "0.75rem",
	"option.gap": "0.75rem",
	"option.radius": "0.375rem",
	"option.hover.background": mix(6),
	"option.active.background": mix(10),
	"option.active.outline-color": "currentColor",
	"option.active.outline-width": "2px",
	"option.disabled.opacity": "0.5",
	"icon.size": "1rem",
	"shortcut.color": mix(85),
	"shortcut.font-size": "0.75rem",
	"group-label.color": mix(85),
	"group-label.font-size": "0.75rem",
	"empty.color": mix(85),
} as const;

/**
 * What the recipe gives the close and Back buttons, over the ghost Button's own colors, which follow
 * the page's theme and not the panel's: the panel's text color at rest, on hover and as they're
 * pressed, over a tint of it.
 */
export const COMMAND_PALETTE_BUTTONS = {
	rest: { color: "inherit" },
	hover: { color: "inherit", background: mix(10) },
} as const;

/**
 * Command Palette recipe: the text field and its Back button, the list, the groups, the commands and
 * the highlight, in a Dialog. It goes on a `<dialog>` that has the Dialog's recipe too, which draws the
 * panel, the title and the close button. It has no axes of its own, since `useDialogRecipe` has them.
 *
 * The panel opens near the top and stays there, so the text field never moves as the list grows and
 * shrinks under it. Only the list scrolls. The panel takes at most the room in
 * `--command-palette--room`, which the component sets to what an on-screen keyboard leaves.
 *
 * Its look is in the Open Components Command Palette's tokens, `--command-palette--…`, set at zero
 * specificity on `:where(.command-palette)`, so one class of yours that sets one wins:
 *
 * - `offset`: how far it opens from the top. `gap`: the space between its parts, and between groups.
 * - `control--…`: the text field's `height`, `padding-inline`, `radius`, `font-size`, `border-color` and
 *   `placeholder-color`.
 * - `list--max-height`: the tallest the list gets before it scrolls.
 * - `option--…`: a command's `min-height`, `padding-block`, `padding-inline`, `gap` and `radius`, its
 *   `hover--background`, its `active--background`, `active--outline-color` and `active--outline-width`
 *   while it's highlighted, and its `disabled--opacity`.
 * - `icon--size`, and the `color` and `font-size` of the `shortcut` and the `group-label`.
 * - `empty--color`: the color of the text shown when nothing matches, or while commands load.
 */
export const useCommandPaletteRecipe = createUseRecipe("command-palette", { base: {} }, (s) => {
	const { selector, variable } = s;

	const tokens = Object.entries(COMMAND_PALETTE_TOKENS).map(
		([name, value]) =>
			[variable(`command-palette.${name}`, value, { default: true }), value] as const,
	);
	const root = ":where(.command-palette)";
	selector(root, ({ variable }) => {
		for (const [token, value] of tokens) {
			variable(token, value);
		}
	});
	// A finger needs 44px, and iOS zooms in on a field with text smaller than 16px.
	selector(root, {
		"@media (any-pointer: coarse)": {
			"--command-palette--control--height": TOUCH_TARGET,
			"--command-palette--control--font-size": "max(1rem, 16px)",
			"--command-palette--option--min-height": TOUCH_TARGET,
		},
	});
	selector(root, {
		"@media (prefers-contrast: more)": {
			"--command-palette--control--border-color": "currentColor",
		},
	});

	// Both classes, to win over the Dialog's own place and height in either order.
	selector(".dialog.command-palette", {
		marginBlock: "@command-palette.offset auto",
		maxHeight: "calc(var(--command-palette--room, 100dvh) - @command-palette.offset - 1rem)",
	});
	// The list scrolls in place of the Dialog's body, so the text field stays on screen.
	selector('.dialog.command-palette > [data-slot="body"]', {
		display: "flex",
		flexDirection: "column",
		overflow: "visible",
	});
	selector('.command-palette [data-slot="palette"]', {
		display: "flex",
		flex: "1 1 auto",
		flexDirection: "column",
		gap: "@command-palette.gap",
		minWidth: "0",
		minHeight: "0",
	});

	// The buttons outrank the Button's own state rules, up to the dark theme's.
	const buttons = `.dialog${".command-palette".repeat(4)} :is([data-slot="close"], [data-slot="back"])`;
	selector(buttons, COMMAND_PALETTE_BUTTONS.rest);
	selector(`${buttons}:active`, COMMAND_PALETTE_BUTTONS.hover);
	selector(`${buttons}:hover`, {
		"@media (hover: hover)": COMMAND_PALETTE_BUTTONS.hover,
	});
	// The arrow points to where people came from.
	selector('.command-palette [data-slot="back"]:dir(rtl) svg', {
		scale: "-1 1",
	});

	selector('.command-palette [data-slot="search"]', {
		display: "flex",
		flexShrink: "0",
		alignItems: "center",
		gap: "@command-palette.gap",
	});
	const control = '.command-palette [data-slot="control"]';
	selector(control, {
		boxSizing: "border-box",
		flex: "1 1 auto",
		minWidth: "0",
		minHeight: "@command-palette.control.height",
		margin: "0",
		paddingBlock: "0",
		paddingInline: "@command-palette.control.padding-inline",
		borderWidth: "@border-width.thin",
		borderStyle: "@border-style.solid",
		borderColor: "@command-palette.control.border-color",
		borderRadius: "@command-palette.control.radius",
		background: "transparent",
		color: "inherit",
		font: "inherit",
		fontSize: "@command-palette.control.font-size",
		letterSpacing: "inherit",
		textAlign: "inherit",
	});
	selector(`${control}::placeholder`, {
		color: "@command-palette.control.placeholder-color",
		opacity: "1",
	});
	selector(`${control}:focus-visible`, {
		outline: "2px solid @color.focus",
		outlineOffset: "0",
	});

	selector('.command-palette [data-slot="list"]', {
		flex: "0 1 auto",
		minHeight: "0",
		maxHeight: "@command-palette.list.max-height",
		overflowY: "auto",
		overscrollBehavior: "contain",
	});
	selector('.command-palette [data-slot="list"] > :not(:first-child)', {
		marginBlockStart: "@command-palette.gap",
	});
	selector('.command-palette [data-slot="group-label"]', {
		paddingBlock: "0.25rem",
		paddingInline: "@command-palette.option.padding-inline",
		color: "@command-palette.group-label.color",
		fontSize: "@command-palette.group-label.font-size",
		fontWeight: "@font-weight.medium",
	});

	const option = '.command-palette [data-slot="option"]';
	selector(option, {
		display: "flex",
		alignItems: "center",
		gap: "@command-palette.option.gap",
		boxSizing: "border-box",
		// A minimum, so it grows with larger text and a long name.
		minHeight: "@command-palette.option.min-height",
		paddingBlock: "@command-palette.option.padding-block",
		paddingInline: "@command-palette.option.padding-inline",
		borderRadius: "@command-palette.option.radius",
		fontSize: "@font-size.sm",
		cursor: "pointer",
		userSelect: "none",
	});
	selector(`${option}:hover:not([aria-disabled="true"])`, {
		"@media (hover: hover)": {
			background: "@command-palette.option.hover.background",
		},
	});
	// It stands in for focus, which never leaves the text, so it's drawn like it. A tint alone is too
	// faint to find. The outline is inside, since the list would cut it off at its edges.
	selector(`${option}[data-active="true"][role="option"]`, {
		background: "@command-palette.option.active.background",
		outlineWidth: "@command-palette.option.active.outline-width",
		outlineStyle: "solid",
		outlineColor: "@command-palette.option.active.outline-color",
		outlineOffset: "calc(-1 * @command-palette.option.active.outline-width)",
	});
	selector(`${option}[aria-disabled="true"]`, {
		opacity: "@command-palette.option.disabled.opacity",
		cursor: "not-allowed",
	});

	const icon = '.command-palette [data-slot="icon"]';
	selector(icon, {
		display: "inline-flex",
		flexShrink: "0",
		width: "@command-palette.icon.size",
		height: "@command-palette.icon.size",
	});
	// Some frameworks draw its holder for a command with no icon too.
	selector(`${icon}:empty`, {
		display: "none",
	});
	selector(`${icon} > svg`, {
		width: "100%",
		height: "100%",
	});
	selector('.command-palette [data-slot="option-label"]', {
		flex: "1 1 auto",
		minWidth: "0",
	});
	// It's a `<kbd>`, which a theme draws as a key cap in a fill of its own, too dark for this color.
	selector('.command-palette [data-slot="shortcut"]', {
		flexShrink: "0",
		maxWidth: "50%",
		padding: "0",
		borderWidth: "0",
		borderRadius: "0",
		background: "transparent",
		color: "@command-palette.shortcut.color",
		fontFamily: "inherit",
		fontSize: "@command-palette.shortcut.font-size",
	});
	selector('.command-palette [data-slot="empty"]', {
		flexShrink: "0",
		paddingBlock: "0.5rem",
		paddingInline: "@command-palette.option.padding-inline",
		color: "@command-palette.empty.color",
		fontSize: "@font-size.sm",
	});

	// Forced colors mode drops backgrounds and opacity cues, so each state takes a system color.
	selector(`${control}:focus-visible, ${option}[data-active="true"][role="option"]`, {
		"@media (forced-colors: active)": {
			outlineColor: "Highlight",
		},
	});
	selector(`${option}[aria-disabled="true"]`, {
		"@media (forced-colors: active)": {
			color: "GrayText",
			opacity: "1",
		},
	});
});
