import { styleframe } from "@styleframe/core";
import type { AtRule, Selector } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { wcagContrast } from "culori";

import {
	useContextMenuItemRecipe,
	useContextMenuLabelRecipe,
	useContextMenuRecipe,
	useContextMenuShortcutRecipe,
	useContextMenuSubTriggerRecipe,
} from "./index";

/** What a recipe writes for a color: a token, like `@color.gray-500`. */
type Value = string | undefined;
type Css = { [property: string]: Value | Css };

/** A value as text: a reference to a token is the token's name. */
const textOf = (value: Value | Css) => {
	if (typeof value === "string") {
		return value;
	}
	return (value as { name?: string } | undefined)?.name ?? "";
};

const MIN_TEXT_CONTRAST = 4.5;
const MIN_MARK_CONTRAST = 3;

const COLORS = ["light", "dark", "neutral"] as const;
const VARIANTS = ["solid", "soft", "subtle"] as const;
const THEMES = ["light", "dark"] as const;
/** An item's states, with the modifier each one's fill is under. At rest it shows the panel. */
const STATES = { highlighted: ["hover", "focus"], pressed: ["active"] } as const;

const s = styleframe();
useDesignTokensPreset(s);
useModifiersPreset(s);
useUtilitiesPreset(s);

const panel = useContextMenuRecipe(s);
const item = useContextMenuItemRecipe(s);
const label = useContextMenuLabelRecipe(s);
const shortcut = useContextMenuShortcutRecipe(s);
const subTrigger = useContextMenuSubTriggerRecipe(s);

/** A token's color in a theme, by its name or as `@color.name`. */
function resolve(value: string, isDark: boolean): string {
	const name = value.replace(/^@/, "");
	const dark = s.root.themes.find((theme) => theme.name === "dark");
	const variable =
		(isDark && dark?.variables.find((v) => v.name === name)) ||
		s.root.variables.find((v) => v.name === name);
	if (!variable) {
		throw new Error(`Unresolved token ${value}`);
	}
	if (typeof variable.value !== "string") {
		// A token that names another one, like `color.primary`.
		const { name: target } = variable.value as { name: string };
		return resolve(target, isDark);
	}
	return variable.value;
}

/** The value a recipe's compounds end up with, the last one winning, as they do on the page. */
function valueOf(
	recipe: { compoundVariants?: Array<{ match: Css; css?: object }> },
	match: Css,
	property: "background" | "color",
	isDark: boolean,
	modifier?: string,
): string {
	const slot = [isDark && "dark", modifier].filter(Boolean).join(":");
	let found = "";
	for (const compound of recipe.compoundVariants ?? []) {
		if (Object.entries(compound.match).every(([axis, value]) => match[axis] === value)) {
			const css = (compound.css ?? {}) as Css;
			found = textOf((slot ? (css[`&:${slot}`] as Css | undefined) : css)?.[property]) || found;
		}
	}
	return found;
}

/** What the panel's setup gives the Dropdown Menu's items inside it, outside forced colors. */
function sharedValue(color: string, isDark: boolean, part: string, property: string): string {
	const own = `.context-menu.dropdown-menu.-color-${color} .dropdown-menu-item${part}`;
	const themed = `:is(.dark-theme, [data-theme="dark"]) ${own}`;
	const rules = s.root.children.filter((child): child is Selector => child.type === "selector");
	const rule =
		(isDark && rules.find(({ query }) => query === themed)) ||
		rules.find(({ query }) => query === own);
	const media = rule?.children.find((child): child is AtRule => child.type === "at-rule");
	return textOf((media?.declarations as Css | undefined)?.[property]);
}

interface Pair {
	name: string;
	text: string;
	background: string;
}

const pairs: Array<Pair> = [];
const marks: Array<Pair> = [];

for (const color of COLORS) {
	for (const variant of VARIANTS) {
		for (const theme of THEMES) {
			const isDark = theme === "dark";
			const where = `on ${color} ${variant} in the ${theme} theme`;
			const surface = resolve(valueOf(panel, { color, variant }, "background", isDark), isDark);
			const add = (name: string, text: string, background: string) =>
				pairs.push({ name: `${name} ${where}`, text: resolve(text, isDark), background });

			add("a label", valueOf(label, { color }, "color", isDark), surface);
			marks.push({
				name: `the focus ring ${where}`,
				text: resolve("color.primary", isDark),
				background: surface,
			});

			for (const destructive of ["false", "true"]) {
				const match = { color, variant, destructive };
				const kind = destructive === "true" ? "a destructive item" : "an item";
				const texts = {
					[kind]: valueOf(item, match, "color", isDark),
					[`${kind}'s shortcut`]: valueOf(shortcut, { color }, "color", isDark),
					// The Dropdown Menu's items inside the panel, which draw the same states.
					[`${kind}'s shared shortcut`]: sharedValue(
						color,
						isDark,
						' > [data-slot="shortcut"]',
						"color",
					),
				};
				for (const [name, text] of Object.entries(texts)) {
					add(`${name}, at rest,`, text, surface);
					for (const [state, modifiers] of Object.entries(STATES)) {
						for (const modifier of modifiers) {
							const fill = valueOf(item, match, "background", isDark, modifier);
							add(`${name}, ${state} (${modifier}),`, text, resolve(fill, isDark));
						}
					}
				}
			}

			const open = valueOf(subTrigger, { color, variant, open: "true" }, "background", isDark);
			const trigger = valueOf(subTrigger, { color, variant }, "color", isDark);
			add("a sub-trigger, at rest,", trigger, surface);
			add("a sub-trigger, open,", trigger, resolve(open, isDark));

			const shared = "[data-destructive]";
			const text = sharedValue(color, isDark, shared, "color");
			add("a shared destructive item, at rest,", text, surface);
			for (const [state, part] of [
				["highlighted", `${shared}:is(:focus, :hover)`],
				["pressed", `${shared}:active`],
			]) {
				const fill = sharedValue(color, isDark, String(part), "background");
				add(`a shared destructive item, ${state},`, text, resolve(fill, isDark));
			}
		}
	}
}

describe("context menu contrast", () => {
	it("should check every color and variant in both themes", () => {
		// A label, 6 texts in 4 states, a sub-trigger in 2 and a shared destructive item in 3.
		expect(pairs).toHaveLength(3 * 3 * 2 * (1 + 6 * 4 + 2 + 3));
		expect(marks).toHaveLength(3 * 3 * 2);
	});

	it.each(pairs)("context-menu/contrast $name has 4.5:1", ({ text, background }) => {
		expect(wcagContrast(text, background)).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
	});

	it.each(marks)("context-menu/highlight-visible $name has 3:1", ({ text, background }) => {
		expect(wcagContrast(text, background)).toBeGreaterThanOrEqual(MIN_MARK_CONTRAST);
	});
});
