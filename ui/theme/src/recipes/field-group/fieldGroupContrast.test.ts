import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { formatHex, interpolate, wcagContrast } from "culori";

import { useButtonRecipe } from "../button/useButtonRecipe";
import { useFieldGroupRecipe } from "./useFieldGroupRecipe";

type Slot = Record<string, unknown>;

const states = [
	{ state: "at rest", key: undefined },
	{ state: "hovered", key: "&:hover-capable:hover" },
	{ state: "pressed", key: "&:active" },
] as const;

const SIDES = [
	"borderInlineStartColor",
	"borderInlineEndColor",
	"borderBlockStartColor",
	"borderBlockEndColor",
] as const;

/**
 * WCAG 1.4.11 asks for 3:1 between what tells two controls apart and what's
 * beside it. Two solid buttons that touch have only the group's line for that:
 * a share of the label's color, painted over the button's own border. So the
 * line is mixed at the strength the group's recipe gives it, over the border
 * the button's recipe gives it, and checked against the button's fill at rest,
 * hovered and pressed, in the light and dark themes.
 */
describe("field group contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const button = useButtonRecipe(s);
	useFieldGroupRecipe(s);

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

	/** How much of the label's color the line keeps, from 0 to 1, on the side it's weakest. */
	function strength(): number {
		const rule = s.root.children.find(
			(child) =>
				child.type === "selector" &&
				(child as { query: string }).query.endsWith("::after") &&
				SIDES[0] in (child as { declarations: Slot }).declarations,
		) as { declarations: Slot } | undefined;
		const shares = SIDES.map((side) => {
			const color = String(rule?.declarations[side]);
			const match = /currentColor calc\(var\(--field-group--line--strength, (\d+)%\)/.exec(color);
			expect(match, `${side}: ${color}`).not.toBeNull();
			return Number(match![1]) / 100;
		});
		return Math.min(...shares);
	}

	const solids = button.compoundVariants!.filter(
		(cv) => cv.match.color && cv.match.variant === "solid" && "background" in (cv.css as Slot),
	);
	const cases = solids.flatMap((cv) => {
		const css = cv.css as Slot;
		return [
			{ theme: "light", values: colorValues, dark: false },
			{ theme: "dark", values: darkModeColorValues, dark: true },
		].flatMap(({ theme, values, dark }) =>
			states.map(({ state, key }) => {
				const inState = { ...css };
				if (dark) {
					Object.assign(inState, css["&:dark"]);
				}
				if (key) {
					Object.assign(inState, css[key], dark && css[key.replace("&", "&:dark")]);
				}
				return {
					name: `${cv.match.color} button ${state} in the ${theme} theme`,
					values,
					label: inState.color,
					border: inState.borderColor,
					fill: inState.background,
				};
			}),
		);
	});

	it("covers the nine solid buttons, in three states and both themes", () => {
		expect(new Set(solids.map((cv) => cv.match.color)).size).toBe(9);
		expect(cases).toHaveLength(54);
	});

	it.each(cases)(
		"field-group/seam-contrast gives the line at least 3:1 on a $name",
		({ values, label, border, fill }) => {
			const colors = [resolve(border, values), resolve(label, values)];
			const line = formatHex(interpolate(colors, "rgb")(strength()));
			const background = resolve(fill, values);
			expect(wcagContrast(line, background), `${line} on ${background}`).toBeGreaterThanOrEqual(3);
		},
	);
});
