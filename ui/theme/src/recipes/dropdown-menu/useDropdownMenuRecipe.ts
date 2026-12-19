import { createMenuPanelRecipe } from "./createMenuRecipe";

/**
 * Dropdown Menu container recipe for menu-style floating panels.
 * Supports color (light, dark, neutral), variant (solid, soft, subtle), and size axes.
 *
 * On an element with the `popover` attribute it opens in the top layer, below its trigger and
 * lined up with the trigger's start edge, or on the side `data-placement` names, and flips when
 * there's no room. Once a script has placed it and set `data-side`, the script's position wins.
 * Its items scroll when it's short of room.
 *
 * Built on the shared menu-surface builder (see `createMenuRecipe.ts`), which the
 * Select and Context Menu families also use.
 */
export const useDropdownMenuRecipe = createMenuPanelRecipe("dropdown-menu", {}, (s) => {
	const { selector, atRule, variable } = s;

	variable("dropdown-menu.offset", "4px", { default: true });
	variable("dropdown-menu.min-width", "12rem", { default: true });
	variable("dropdown-menu.max-width", "20rem", { default: true });
	variable("dropdown-menu.max-height", "24rem", { default: true });

	// What's left of the screen once the space kept from its edges is taken out.
	const screenWidth = "100vw - 2rem";

	selector(".dropdown-menu[popover]", {
		position: "fixed",
		inset: "auto",
		boxSizing: "border-box",
		minWidth: `min(@dropdown-menu.min-width, ${screenWidth})`,
		maxWidth: `min(@dropdown-menu.max-width, ${screenWidth})`,
		// Never taller than half the screen, less the gaps, so it fits on the side of its trigger
		// with more room, down to 320 × 256, and its items scroll.
		maxHeight: "min(@dropdown-menu.max-height, 50dvh - 2rem)",
		margin: "@dropdown-menu.offset 0",
		overflowY: "auto",
		overscrollBehavior: "contain",
		overflowWrap: "anywhere",
		// Below its trigger, from its start edge towards its end, in its own direction.
		positionArea: "self-block-end span-self-inline-end",
		positionTryFallbacks:
			"flip-block, flip-inline, flip-block flip-inline, --dropdown-menu-below, --dropdown-menu-above",
	});
	selector(".dropdown-menu[popover]:not(:popover-open)", {
		display: "none",
	});
	selector('.dropdown-menu[popover][data-placement="top"]', {
		positionArea: "self-block-start span-self-inline-end",
	});
	selector('.dropdown-menu[popover]:is([data-placement="start"], [data-placement="end"])', {
		margin: "0 @dropdown-menu.offset",
		positionArea: "self-inline-start span-self-block-end",
		positionTryFallbacks: "flip-inline, --dropdown-menu-below, --dropdown-menu-above",
	});
	selector('.dropdown-menu[popover][data-placement="end"]', {
		positionArea: "self-inline-end span-self-block-end",
	});

	// A script placed it, and keeps it inside the room it has, so the half-screen limit goes and
	// people see more items on a short screen.
	selector(".dropdown-menu[popover][data-side]", {
		positionArea: "none",
		positionTryFallbacks: "none",
		maxHeight: `min(@dropdown-menu.max-height, 100dvh - 2rem)`,
	});

	selector(".dropdown-menu[popover]:popover-open", {
		"@media (prefers-reduced-motion: no-preference)": {
			transition: "opacity var(--duration--fast) var(--easing--ease-out)",
			"@starting-style": {
				opacity: "0",
			},
		},
	});

	// With more contrast the border is drawn in the text color, and forced colors drop the
	// shadow, so the border takes a system color.
	selector(".dropdown-menu", {
		"@media (prefers-contrast: more)": {
			borderColor: "currentColor",
		},
		"@media (forced-colors: active)": {
			borderColor: "CanvasText",
		},
	});

	// Its last resorts, across the screen's width, below its trigger or above it: for a narrow
	// screen, and for `start` and `end` with room on neither side.
	atRule("position-try", "--dropdown-menu-below", {
		margin: "@dropdown-menu.offset 0",
		positionArea: "self-block-end span-all",
	});
	atRule("position-try", "--dropdown-menu-above", {
		margin: "@dropdown-menu.offset 0",
		positionArea: "self-block-start span-all",
	});
});
