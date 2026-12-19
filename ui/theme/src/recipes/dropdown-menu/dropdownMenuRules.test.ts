import { styleframe } from "@styleframe/core";
import type { AtRule, Selector } from "@styleframe/core";
import {
	useActiveModifier,
	useDarkModifier,
	useDisabledModifier,
	useFocusModifier,
	useFocusVisibleModifier,
	useHoverModifier,
} from "@styleframe/theme";

import {
	useDropdownMenuItemRecipe,
	useDropdownMenuLabelRecipe,
	useDropdownMenuRecipe,
	useDropdownMenuSeparatorRecipe,
} from "./index";

// The rules the Dropdown Menu adds in each recipe's setup, beyond the shared menu surface. They
// run without the theme's utilities, as the other recipe tests do.
function createInstance() {
	const s = styleframe();
	for (const name of [
		"alignItems",
		"background",
		"borderColor",
		"borderRadius",
		"borderStyle",
		"borderWidth",
		"boxShadow",
		"color",
		"cursor",
		"display",
		"flexBasis",
		"flexDirection",
		"fontSize",
		"fontWeight",
		"gap",
		"height",
		"justifyContent",
		"letterSpacing",
		"lineHeight",
		"marginBottom",
		"marginTop",
		"minWidth",
		"opacity",
		"outline",
		"outlineColor",
		"outlineOffset",
		"outlineStyle",
		"outlineWidth",
		"paddingBottom",
		"paddingLeft",
		"paddingRight",
		"paddingTop",
		"pointerEvents",
		"textAlign",
		"textDecoration",
		"textTransform",
		"transitionDuration",
		"transitionProperty",
		"transitionTimingFunction",
		"userSelect",
		"whiteSpace",
		"width",
		"zIndex",
	]) {
		s.utility(name, ({ value }) => ({ [name]: value }));
	}
	useDarkModifier(s);
	useHoverModifier(s);
	useFocusModifier(s);
	useFocusVisibleModifier(s);
	useActiveModifier(s);
	useDisabledModifier(s);
	return s;
}

function findSelector(s: ReturnType<typeof createInstance>, query: string): Selector {
	const found = s.root.children.find(
		(child): child is Selector => child.type === "selector" && child.query === query,
	);
	expect(found, query).toBeDefined();
	return found!;
}

function findMedia(rule: Selector | AtRule, query: string): AtRule {
	const found = rule.children.find(
		(child): child is AtRule => child.type === "at-rule" && child.rule === query,
	);
	expect(found, query).toBeDefined();
	return found!;
}

function findPositionTry(s: ReturnType<typeof createInstance>, name: string): AtRule | undefined {
	return s.root.children.find(
		(child): child is AtRule =>
			child.type === "at-rule" && child.identifier === "position-try" && child.rule === name,
	);
}

/** A declaration's value as text, with the references it holds. */
const text = (value: unknown) => JSON.stringify(value);

const item = ".dropdown-menu .dropdown-menu-item";
const checkable = '.dropdown-menu:has([role="menuitemcheckbox"], [role="menuitemradio"])';

describe("the Dropdown Menu's panel", () => {
	it("dropdown-menu/native-popover opens in the top layer, below its trigger's start edge", () => {
		const s = createInstance();
		useDropdownMenuRecipe(s);
		expect(findSelector(s, ".dropdown-menu[popover]").declarations).toMatchObject({
			position: "fixed",
			inset: "auto",
			overflowY: "auto",
			positionArea: "self-block-end span-self-inline-end",
		});
		expect(findSelector(s, ".dropdown-menu[popover]:not(:popover-open)").declarations).toEqual({
			display: "none",
		});
		expect(findPositionTry(s, "--dropdown-menu-below")).toBeDefined();
		expect(findPositionTry(s, "--dropdown-menu-above")).toBeDefined();
	});

	it("dropdown-menu/fits-screen keeps it to half the screen until a script places it", () => {
		const s = createInstance();
		useDropdownMenuRecipe(s);
		const closed = findSelector(s, ".dropdown-menu[popover]").declarations;
		const placed = findSelector(s, ".dropdown-menu[popover][data-side]").declarations;
		expect(text(closed.maxHeight)).toContain("dropdown-menu.max-height");
		expect(text(closed.maxHeight)).toContain("50dvh - 2rem");
		expect(placed).toMatchObject({ positionArea: "none", positionTryFallbacks: "none" });
		expect(text(placed.maxHeight)).toContain("dropdown-menu.max-height");
		expect(text(placed.maxHeight)).not.toContain("50dvh");
	});

	it("is 12 to 20rem wide, and never wider than the screen", () => {
		const s = createInstance();
		useDropdownMenuRecipe(s);
		const panel = findSelector(s, ".dropdown-menu[popover]").declarations;
		expect(text(panel.minWidth)).toContain("dropdown-menu.min-width");
		expect(text(panel.maxWidth)).toContain("dropdown-menu.max-width");
		expect(text(panel.maxWidth)).toContain("100vw - 2rem");
		expect(s.root.variables.find((v) => v.name === "dropdown-menu.min-width")?.value).toBe("12rem");
		expect(s.root.variables.find((v) => v.name === "dropdown-menu.max-width")?.value).toBe("20rem");
	});

	it("opens on the side data-placement names", () => {
		const s = createInstance();
		useDropdownMenuRecipe(s);
		expect(
			findSelector(s, '.dropdown-menu[popover][data-placement="top"]').declarations.positionArea,
		).toBe("self-block-start span-self-inline-end");
		expect(
			findSelector(s, '.dropdown-menu[popover][data-placement="end"]').declarations.positionArea,
		).toBe("self-inline-end span-self-block-end");
	});

	it("fades in only when people haven't asked for less motion", () => {
		const s = createInstance();
		useDropdownMenuRecipe(s);
		const open = findSelector(s, ".dropdown-menu[popover]:popover-open");
		expect(open.declarations.transition).toBeUndefined();
		findMedia(open, "(prefers-reduced-motion: no-preference)");
	});

	it("draws its border in the text color with more contrast, and in CanvasText in forced colors", () => {
		const s = createInstance();
		useDropdownMenuRecipe(s);
		const panel = findSelector(s, ".dropdown-menu");
		expect(findMedia(panel, "(prefers-contrast: more)").declarations).toEqual({
			borderColor: "currentColor",
		});
		expect(findMedia(panel, "(forced-colors: active)").declarations).toEqual({
			borderColor: "CanvasText",
		});
	});
});

describe("the Dropdown Menu's items", () => {
	it("dropdown-menu/target-size is 2rem tall, and 2.75rem with a coarse pointer", () => {
		const s = createInstance();
		useDropdownMenuItemRecipe(s);
		const rule = findSelector(s, item);
		expect(rule.declarations).toMatchObject({ minHeight: "2rem", whiteSpace: "normal" });
		expect(findMedia(rule, "(any-pointer: coarse)").declarations).toEqual({ minHeight: "2.75rem" });
	});

	it("dropdown-menu/focus-visible draws the ring inside the item on :focus", () => {
		const s = createInstance();
		useDropdownMenuItemRecipe(s);
		expect(findSelector(s, `${item}:focus`).declarations).toEqual({
			outlineWidth: "2px",
			outlineStyle: "solid",
			outlineColor: "var(--color--focus, var(--color--primary))",
			outlineOffset: "-2px",
		});
	});

	it("draws a destructive item in the error color, in both themes", () => {
		const s = createInstance();
		useDropdownMenuItemRecipe(s);
		const rule = findSelector(s, `${item}[data-destructive]`);
		expect(rule.declarations.color).toBe("var(--color--error)");
		// The dark theme is the class or the attribute Styleframe's dark modifier reads, which a page
		// sets whatever the system's own preference.
		const dark = (of: Selector) =>
			of.children.find(
				(child): child is Selector =>
					child.type === "selector" && child.query === ':is(.dark-theme, [data-theme="dark"]) &',
			);
		expect(dark(rule)?.declarations.color).toBe("var(--color--error-400)");
		const active = findSelector(s, `${item}[data-destructive]:is(:focus, :hover)`);
		expect(active.declarations.background).toBe("var(--color--error-100)");
		expect(dark(active)?.declarations.background).toBe("var(--color--error-900)");
	});

	it("keeps a disabled item focusable, and dims it", () => {
		const s = createInstance();
		useDropdownMenuItemRecipe(s);
		const rule = findSelector(s, `${item}[aria-disabled="true"]`);
		expect(rule.declarations).toEqual({ cursor: "not-allowed", opacity: "0.75" });
		expect(rule.declarations.pointerEvents).toBeUndefined();
	});

	it("dropdown-menu/checked-state shows the mark's room only in a menu with something to check", () => {
		const s = createInstance();
		useDropdownMenuItemRecipe(s);
		expect(findSelector(s, `${item} > [data-slot="mark"]`).declarations.display).toBe("none");
		expect(
			findSelector(s, `${checkable} .dropdown-menu-item > [data-slot="mark"]`).declarations,
		).toEqual({ display: "inline-block" });
	});

	it("draws the check and the dot with borders in currentColor, never a background", () => {
		const s = createInstance();
		useDropdownMenuItemRecipe(s);
		const check = findSelector(
			s,
			`${item}[role="menuitemcheckbox"][aria-checked="true"] > [data-slot="mark"]::before`,
		);
		const dot = findSelector(
			s,
			`${item}[role="menuitemradio"][aria-checked="true"] > [data-slot="mark"]::before`,
		);
		expect(check.declarations).toMatchObject({ borderColor: "currentColor" });
		expect(dot.declarations).toMatchObject({ border: "0.1875rem solid currentColor" });
		expect(check.declarations.background).toBeUndefined();
		expect(dot.declarations.background).toBeUndefined();
	});

	it("sets the shortcut's font, and puts it at the inline end", () => {
		const s = createInstance();
		useDropdownMenuItemRecipe(s);
		expect(findSelector(s, `${item} > [data-slot="shortcut"]`).declarations).toMatchObject({
			marginInlineStart: "auto",
			fontFamily: "inherit",
			fontSize: "0.875em",
		});
	});

	it("draws the shortcut as text, without a theme's key cap behind it", () => {
		const s = createInstance();
		useDropdownMenuItemRecipe(s);
		expect(findSelector(s, `${item} > [data-slot="shortcut"]`).declarations).toMatchObject({
			padding: "0",
			paddingInlineStart: "1rem",
			border: "0",
			borderRadius: "0",
			background: "transparent",
		});
	});

	it("dropdown-menu/forced-colors gives the item with focus a system color pair", () => {
		const s = createInstance();
		useDropdownMenuItemRecipe(s);
		const forced = findMedia(
			s.root.children
				.filter((child): child is Selector => child.type === "selector" && child.query === item)
				.at(-1)!,
			"(forced-colors: active)",
		);
		const focus = forced.children.find(
			(child): child is Selector => child.type === "selector" && child.query === "&:focus",
		);
		expect(focus?.declarations).toEqual({
			forcedColorAdjust: "none",
			outlineColor: "Highlight",
			background: "Highlight",
			color: "HighlightText",
		});
	});
});

describe("the Dropdown Menu's group labels and separators", () => {
	it("lines a group label up with the items' labels in a menu with something to check", () => {
		const s = createInstance();
		useDropdownMenuLabelRecipe(s);
		expect(findSelector(s, `${checkable} .dropdown-menu-label`).declarations).toEqual({
			paddingInlineStart: "calc(var(--spacing) * 1.125 + 1rem)",
		});
	});

	it("draws a separator as a border in forced colors", () => {
		const s = createInstance();
		useDropdownMenuSeparatorRecipe(s);
		const rule = findSelector(s, ".dropdown-menu-separator");
		expect(findMedia(rule, "(forced-colors: active)").declarations).toEqual({
			borderTop: "1px solid CanvasText",
		});
	});
});
