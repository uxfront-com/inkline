import { createMenuItemRecipe } from "./createMenuRecipe";

/**
 * Dropdown Menu item recipe for clickable menu options inside a Dropdown Menu panel.
 * Supports color (light, dark, neutral), variant (solid, soft, subtle), and size axes.
 * Color and variant should match the parent Dropdown Menu so hover/focus states
 * render coherently against the panel's surface.
 *
 * Its setup styles the parts an item renders, by their `data-slot`: the `mark` a checkbox or
 * radio item draws its check in, the `icon`, the `label` and the `shortcut`. Each state reads
 * the attribute that exposes it, like `aria-checked`, `aria-disabled` and `data-destructive`.
 *
 * Built on the shared menu-surface builder (see `createMenuRecipe.ts`).
 */
export const useDropdownMenuItemRecipe = createMenuItemRecipe("dropdown-menu-item", {}, (s) => {
	const { selector } = s;

	// Written as `var()`, since a setup resolves an `@` reference at once, and a project that
	// replaces the default colors may not define `color.focus`.
	const focusColor = "var(--color--focus, var(--color--primary))";
	const item = ".dropdown-menu .dropdown-menu-item";
	// The dark theme, nested in a selector, as Styleframe's dark modifier writes it.
	const dark = ':is(.dark-theme, [data-theme="dark"]) &';
	const checkable = '.dropdown-menu:has([role="menuitemcheckbox"], [role="menuitemradio"])';

	// 2rem tall, past the 24px WCAG 2.5.8 asks for, and 2.75rem with a coarse pointer. A long
	// label wraps, from the inline start.
	selector(item, {
		boxSizing: "border-box",
		minHeight: "2rem",
		margin: "0",
		whiteSpace: "normal",
		textAlign: "start",
		touchAction: "manipulation",
		"@media (any-pointer: coarse)": {
			minHeight: "2.75rem",
		},
	});
	// Hover moves focus too, so the ring shows for `:focus` and not only `:focus-visible`. It's
	// drawn inside the item, so the panel's edge never cuts it off.
	selector(`${item}:focus`, {
		outlineWidth: "2px",
		outlineStyle: "solid",
		outlineColor: focusColor,
		outlineOffset: "-2px",
	});
	// An action that deletes or overwrites, in the error color, as the Context Menu draws one.
	selector(`${item}[data-destructive]`, {
		color: "var(--color--error)",
		[dark]: {
			color: "var(--color--error-400)",
		},
	});
	selector(`${item}[data-destructive]:is(:focus, :hover)`, {
		background: "var(--color--error-100)",
		[dark]: {
			background: "var(--color--error-900)",
		},
	});
	selector(`${item}[aria-disabled="true"]`, {
		cursor: "not-allowed",
		opacity: "0.75",
	});

	selector(`${item} > [data-slot="label"]`, {
		flex: "1 1 auto",
		minWidth: "0",
	});
	selector(`${item} > [data-slot="icon"]`, {
		display: "inline-flex",
		flex: "none",
	});
	selector(`${item} > [data-slot="icon"] > svg`, {
		width: "1rem",
		height: "1rem",
	});
	// Set here, since a bare `<kbd>` takes the browser's monospace font, a server render with no
	// reset shows it at another size, and a theme's `kbd` styles draw it as a key cap, in a fill of
	// its own.
	selector(`${item} > [data-slot="shortcut"]`, {
		flex: "none",
		marginInlineStart: "auto",
		padding: "0",
		paddingInlineStart: "1rem",
		border: "0",
		borderRadius: "0",
		background: "transparent",
		fontFamily: "inherit",
		fontSize: "0.875em",
		// The text color at 70%, which has 4.5:1 against the panel.
		color: "color-mix(in srgb, currentColor 70%, transparent)",
	});

	// The mark: a check drawn with two borders and a dot drawn with one, in `currentColor`, so
	// forced colors draw them too. It only takes room in a menu with something to check, where
	// every item keeps it, so the labels line up.
	selector(`${item} > [data-slot="mark"]`, {
		display: "none",
		flex: "none",
		boxSizing: "border-box",
		width: "1rem",
		height: "1rem",
	});
	selector(`${checkable} .dropdown-menu-item > [data-slot="mark"]`, {
		display: "inline-block",
	});
	selector(`${item}[role="menuitemcheckbox"][aria-checked="true"] > [data-slot="mark"]::before`, {
		content: '""',
		display: "block",
		width: "35%",
		height: "65%",
		margin: "5% auto 0",
		borderStyle: "solid",
		borderColor: "currentColor",
		borderWidth: "0 2px 2px 0",
		rotate: "45deg",
	});
	selector(`${item}[role="menuitemradio"][aria-checked="true"] > [data-slot="mark"]::before`, {
		content: '""',
		display: "block",
		width: "0",
		height: "0",
		margin: "50% auto 0",
		border: "0.1875rem solid currentColor",
		borderRadius: "50%",
		translate: "0 -50%",
	});

	// Forced colors drop backgrounds, so the item with focus sets a system color pair itself,
	// and opts out, or the browser puts a backplate behind its label and shortcut.
	selector(item, {
		"@media (forced-colors: active)": {
			"&:focus": {
				forcedColorAdjust: "none",
				outlineColor: "Highlight",
				background: "Highlight",
				color: "HighlightText",
			},
			'&:focus > [data-slot="shortcut"]': {
				color: "HighlightText",
			},
			'&[aria-disabled="true"]': {
				color: "GrayText",
				opacity: "1",
			},
		},
	});
});
