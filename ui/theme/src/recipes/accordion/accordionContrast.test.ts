import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { useAccordionItemRecipe } from "./useAccordionItemRecipe";
import { useAccordionRecipe } from "./useAccordionRecipe";
import { useAccordionTriggerRecipe } from "./useAccordionTriggerRecipe";

type Slot = Record<string, unknown>;

/**
 * WCAG 1.4.3 asks for 4.5:1 between text and its background, and 1.4.11 for 3:1 between the icon or
 * the focus ring and what it sits on. The heading, the body and the icon all take the Accordion's
 * text color. `solid` paints its own surface, so its text is checked against that. `ghost` paints
 * none and takes the page's text color, so it's checked on the page its color is made for: `light` on
 * a light one, `dark` on a dark one and `neutral` on both.
 */
describe("accordion contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const root = useAccordionRecipe(s);
	const trigger = useAccordionTriggerRecipe(s);
	useAccordionItemRecipe(s);

	function resolve(value: unknown, theme: Slot): string {
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${(value as { name: string }).name}`, theme);
		}
		const token = String(value);
		if (!token.startsWith("@")) {
			return token;
		}
		const name = token.slice(1);
		const themed = name.startsWith("color.") ? theme[name.slice("color.".length)] : undefined;
		if (themed !== undefined) {
			return resolve(themed, theme);
		}
		const variable = s.root.variables.find((v) => v.name === name);
		if (!variable) {
			throw new Error(`Unknown token ${token}`);
		}
		return resolve(variable.value, theme);
	}

	const themes = { light: colorValues, dark: darkModeColorValues };
	type Theme = keyof typeof themes;

	/** What `IAccordionItem`'s header reads: the item recipe's token, on the last selector to set it. */
	function headerToken(name: string, color: string, theme: Theme): string {
		const queries = new Set([
			":where(.accordion, .accordion-item:not(.accordion .accordion-item))",
			...(theme === "dark"
				? [
						':where(:is(.dark-theme, [data-theme="dark"]) :is(.accordion, .accordion-item:not(.accordion .accordion-item)))',
					]
				: []),
			`:where(.accordion[data-color="${color}"])`,
		]);
		const value = s.root.children
			.filter((child) => child.type === "selector" && queries.has(child.query))
			.flatMap((child) => ("variables" in child ? child.variables : []))
			.filter((variable) => variable.name === `accordion.${name}`)
			.at(-1)?.value;
		return resolve(value, themes[theme]);
	}

	/** The tint the trigger recipe gives markup of your own. */
	function triggerTint(state: "hover" | "active", color: string, theme: Theme): string {
		const css = trigger.compoundVariants!.find((cv) => cv.match.color === color)!.css as Slot;
		const { background } = css[theme === "dark" ? `&:dark:${state}` : `&:${state}`] as Slot;
		return resolve(background, themes[theme]);
	}

	const cases = (["light", "dark", "neutral"] as const).flatMap((color) =>
		(["solid", "ghost"] as const).flatMap((variant) =>
			(["light", "dark"] as const)
				// A `ghost` color that stays as it is belongs on a page of the same lightness.
				.filter((theme) => variant === "solid" || color === "neutral" || color === theme)
				.map((theme) => ({
					name: `${color} ${variant} in the ${theme} theme`,
					color,
					variant,
					theme,
				})),
		),
	);

	/** The text's color, and each background it's read on. */
	function surfaces({ color, variant, theme }: (typeof cases)[number]) {
		const values = themes[theme];
		const css = root.compoundVariants!.find(
			(cv) => cv.match.color === color && cv.match.variant === variant,
		)?.css as Slot | undefined;
		const own = theme === "dark" ? (css?.["&:dark"] as Slot | undefined) : css;
		return {
			text: resolve(own?.color ?? "@color.text", values),
			rest: resolve(own?.background ?? "@color.background", values),
			tints: {
				"the header's hover": headerToken("trigger.hover.background", color, theme),
				"the header's press": headerToken("trigger.active.background", color, theme),
				"the trigger recipe's hover": triggerTint("hover", color, theme),
				"the trigger recipe's press": triggerTint("active", color, theme),
			},
		};
	}

	it("covers the six color and variant pairs", () => {
		expect(new Set(cases.map(({ color, variant }) => `${color} ${variant}`)).size).toBe(6);
		expect(cases).toHaveLength(10);
	});

	it.each(cases)("accordion/contrast gives $name text of at least 4.5:1", (entry) => {
		const { text, rest, tints } = surfaces(entry);
		expect(wcagContrast(text, rest), `${text} on ${rest}`).toBeGreaterThanOrEqual(4.5);
		for (const [name, tint] of Object.entries(tints)) {
			expect(wcagContrast(text, tint), `${text} on ${name}, ${tint}`).toBeGreaterThanOrEqual(4.5);
		}
	});

	it.each(cases)("accordion/contrast gives $name an icon of at least 3:1", (entry) => {
		const { text, rest, tints } = surfaces(entry);
		// The icon is drawn in `currentColor`, the text's.
		for (const background of [rest, ...Object.values(tints)]) {
			expect(wcagContrast(text, background), `${text} on ${background}`).toBeGreaterThanOrEqual(3);
		}
	});

	it.each(cases)("accordion/contrast gives $name a focus ring of at least 3:1", (entry) => {
		const { rest, tints } = surfaces(entry);
		const ring = resolve("@color.focus", themes[entry.theme]);
		for (const background of [rest, tints["the header's hover"]]) {
			expect(wcagContrast(ring, background), `${ring} on ${background}`).toBeGreaterThanOrEqual(3);
		}
	});
});
