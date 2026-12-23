import { styleframe } from "@styleframe/core";
import {
	useDarkModifier,
	useDesignTokensPreset,
	useModifiersPreset,
	useUtilitiesPreset,
} from "@styleframe/theme";

import { useAccordionContentRecipe } from "./useAccordionContentRecipe";
import { useAccordionItemRecipe } from "./useAccordionItemRecipe";
import { useAccordionTriggerRecipe } from "./useAccordionTriggerRecipe";

interface Rule {
	type: string;
	query?: string;
	rule?: string;
	declarations: Record<string, unknown>;
	children: Array<Rule>;
	variables: Array<{ name: string; value: unknown }>;
}

const REDUCED_MOTION_OFF = "(prefers-reduced-motion: no-preference)";
const ITEM = "details.accordion-item";
const TRIGGER = `${ITEM} > [data-slot="trigger"]`;

// The parts `IAccordionItem` renders, which the item recipe styles by their `data-slot`, and what
// the trigger and content recipes do for markup of your own.
describe("accordion parts", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useAccordionItemRecipe(s);
	const trigger = useAccordionTriggerRecipe(s);
	useAccordionContentRecipe(s);
	const rules = s.root.children as Array<Rule>;

	const find = (query: string): Rule => {
		const rule = rules.find((child) => child.query === query);
		if (!rule) {
			throw new Error(`No rule for ${query}`);
		}
		return rule;
	};
	/** The declarations of `query` inside the at-rule whose condition holds `condition`. */
	const inside = (query: string, condition: string) =>
		find(query).children.find((child) => child.rule?.includes(condition))?.declarations;
	/** Every rule of the item's, with the at-rules it's in, its own included. */
	const flat = (
		list: Array<Rule>,
		at: Array<string> = [],
	): Array<{ rule: Rule; at: Array<string> }> =>
		list.flatMap((rule) => {
			const own = rule.rule ? [...at, rule.rule] : at;
			return [{ rule, at: own }, ...flat(rule.children, own)];
		});
	const parts = flat(rules.filter((rule) => rule.query?.includes("details.")));

	it("accordion/tokens reads the standard's eight tokens, set at zero specificity", () => {
		const roots = find(":where(.accordion, .accordion-item:not(.accordion .accordion-item))");
		const names = roots.variables.map(({ name }) => name);
		for (const name of [
			"border-color",
			"padding-inline",
			"trigger.min-height",
			"trigger.padding-block",
			"trigger.hover.background",
			"icon.size",
			"body.padding-block",
			"duration",
		]) {
			expect(names).toContain(`accordion.${name}`);
		}
		const setters = rules.filter((rule) =>
			rule.variables?.some(({ name }) => name.startsWith("accordion.")),
		);
		expect(setters.every(({ query }) => query?.startsWith(":where("))).toBe(true);
	});

	it("accordion/reduced-motion moves the height and the icon only with no preference for less motion", () => {
		const moving = parts.filter(({ rule }) => "transition" in rule.declarations);
		expect(moving).toHaveLength(3);
		for (const { at } of moving) {
			expect(at.join(" ")).toContain(REDUCED_MOTION_OFF);
		}
		const own = inside(".accordion-content.accordion-content", "prefers-reduced-motion: reduce");
		expect(own).toEqual({ transitionProperty: "none" });
	});

	it("accordion/header-in-view never animates the height of a section with a name", () => {
		const moving = parts.filter(
			({ rule }) =>
				rule.query?.includes("::details-content") &&
				rule.children.some((child) => "transition" in child.declarations),
		);
		expect(moving).toHaveLength(2);
		for (const { rule } of moving) {
			expect(rule.query).toContain("[name]");
		}
	});

	it("accordion/prints-open shows every section on paper", () => {
		expect(inside(`${ITEM}::details-content`, "print")).toEqual({
			gridTemplateRows: "1fr",
			contentVisibility: "visible",
		});
	});

	it("accordion/more-contrast draws the dividers at full strength", () => {
		expect(inside(`${ITEM}.accordion-item`, "prefers-contrast: more")).toEqual({
			borderBottomColor: "currentColor",
		});
	});

	it("accordion/forced-colors draws the focus ring in the system's color", () => {
		const focus = find(TRIGGER).children.find(({ query }) => query === "&:focus-visible");
		expect(focus?.declarations).toMatchObject({ outlineWidth: "2px", outlineStyle: "solid" });
		expect(focus?.children[0]?.declarations).toEqual({ outlineColor: "Highlight" });
	});

	it("accordion/hover-capable tints the header on hover only where a pointer hovers", () => {
		const hovers = parts.filter(({ rule }) => rule.query === "&:hover");
		expect(hovers).toHaveLength(1);
		expect(hovers[0]?.at.join(" ")).toContain("(hover: hover)");
	});

	it("accordion/mirrors-in-rtl names no left or right side", () => {
		for (const { rule } of parts) {
			for (const [name, value] of Object.entries(rule.declarations)) {
				expect(`${name}: ${String(value)}`).not.toMatch(/left|right/i);
			}
		}
		expect(trigger.base?.textAlign).toBe("start");
	});

	it("accordion/resizable fixes no height but the icon's", () => {
		const fixed = parts.filter(({ rule }) => "height" in rule.declarations);
		expect(fixed.map(({ rule }) => rule.query)).toEqual([`${TRIGGER} > [data-slot="icon"]`]);
	});

	it("accordion/hides-closed hides a closed panel of your own markup, once it has closed", () => {
		expect(find('.accordion-content:not([data-state="open"])').declarations).toEqual({
			visibility: "hidden",
		});
		expect(find(".accordion-content.accordion-content").declarations).toEqual({
			transitionProperty: "grid-template-rows, visibility",
		});
	});

	it("leaves the parts out where the design tokens they read aren't defined", () => {
		const bare = styleframe();
		for (const name of ["borderBottomWidth", "borderBottomStyle", "borderBottomColor"]) {
			bare.utility(name, ({ value }) => ({ [name]: value }));
		}
		useDarkModifier(bare);
		useAccordionItemRecipe(bare);
		const queries = (bare.root.children as Array<Rule>).map(({ query }) => query ?? "");
		expect(queries.some((query) => query.includes("data-slot"))).toBe(false);
		expect(queries.some((query) => query.includes(":last-child"))).toBe(true);
	});
});
