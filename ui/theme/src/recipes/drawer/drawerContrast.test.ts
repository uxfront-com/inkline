import { styleframe } from "@styleframe/core";
import type { AtRule, Selector } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { formatHex, interpolate, wcagContrast } from "culori";

import { useButtonRecipe } from "../button/useButtonRecipe";
import { useDrawerRecipe } from "./useDrawerRecipe";

type Slot = Record<string, unknown>;

/** What WCAG 1.4.3 asks of text, and 1.4.11 of an icon and of a focus ring. */
const TEXT = 4.5;
const SHAPE = 3;

const CLOSE = 'dialog.drawer > [data-slot="header"] [data-slot="close"]';

const s = styleframe();
useDesignTokensPreset(s);
useModifiersPreset(s);
useUtilitiesPreset(s);
const drawer = useDrawerRecipe(s);
const button = useButtonRecipe(s);
const darkTheme = s.root.themes.find((theme) => theme.name === "dark");

function resolve(token: string, dark: boolean): string {
	const name = token.slice(1);
	const variable =
		(dark && darkTheme?.variables.find((v) => v.name === name)) ||
		s.root.variables.find((v) => v.name === name);
	if (!variable) {
		throw new Error(`Unknown token ${token}`);
	}
	const value = variable.value as unknown;
	if (typeof value === "object" && value !== null && "name" in value) {
		return resolve(`@${(value as { name: string }).name}`, dark);
	}
	return String(value);
}

/** What the recipe sets on the close button in a state, in and out of a media query. */
function closeStyles(state: string): Slot {
	const rules = s.root.children.filter(
		(child): child is Selector => child.type === "selector" && child.query === CLOSE + state,
	);
	const nested = rules
		.flatMap((rule) => rule.children)
		.filter((child): child is AtRule => child.type === "at-rule");
	return Object.assign({}, ...[...rules, ...nested].map((rule) => rule.declarations)) as Slot;
}

/** The close button is a ghost Button, whose own colors show where the drawer sets none. */
const ghost = button.compoundVariants!.find(
	({ match }) => match.color === "neutral" && match.variant === "ghost",
)!.css as Slot;
const ring = (button.base!["&:focus-visible"] as Slot).outlineColor as string;

const states = [
	{ state: "at rest", selector: "", own: ghost, ownDark: ghost["&:dark"] },
	{
		state: "hovered",
		selector: ":hover",
		own: ghost["&:hover-capable:hover"],
		ownDark: ghost["&:dark:hover-capable:hover"],
	},
	{
		state: "pressed",
		selector: ":active",
		own: ghost["&:active"],
		ownDark: ghost["&:dark:active"],
	},
];

/** The styles of the light theme, with the dark theme's over them when it's on. */
function themed(light: unknown, darkOnes: unknown, dark: boolean): Slot {
	return dark ? { ...(light as Slot), ...(darkOnes as Slot) } : (light as Slot);
}

const panels = drawer
	.compoundVariants!.filter(({ match }) => match.color)
	.flatMap(({ match, css }) =>
		[false, true].map((dark) => {
			const { color, background } = themed(css, css?.["&:dark"], dark) as {
				color: string;
				background: string;
			};
			return {
				name: `${match.color} ${match.variant} in the ${dark ? "dark" : "light"} theme`,
				dark,
				text: resolve(color, dark),
				panel: resolve(background, dark),
			};
		}),
	);

const icons = panels.flatMap((panel) =>
	states.map(({ state, selector, own, ownDark }) => {
		const set = closeStyles(selector);
		const fallback = themed(own, ownDark, panel.dark);
		const color =
			set.color === "inherit" ? panel.text : resolve(String(fallback.color), panel.dark);
		// How much of the icon's color its background has, in percent.
		const mixed = /currentColor (\d+)%, transparent/.exec(String(set.background))?.[1];
		return {
			...panel,
			name: `${panel.name}, ${state}`,
			color,
			background: formatHex(interpolate([panel.panel, color], "rgb")(Number(mixed ?? 0) / 100)),
		};
	}),
);

describe("drawer contrast", () => {
	it("covers three colors, three variants and both themes, in every state", () => {
		expect(panels).toHaveLength(18);
		expect(icons).toHaveLength(54);
	});

	it.each(panels)("drawer/contrast: $name has 4.5:1 for its text", ({ text, panel }) => {
		expect(wcagContrast(text, panel)).toBeGreaterThanOrEqual(TEXT);
	});

	it.each(icons)("drawer/contrast: $name has 3:1 for the close icon", ({ color, background }) => {
		expect(wcagContrast(color, background)).toBeGreaterThanOrEqual(SHAPE);
	});

	it("drawer/contrast mixes the close button's background only while it's used", () => {
		expect(closeStyles("").background).toBeUndefined();
		expect(closeStyles(":hover").background).toContain("currentColor");
		expect(closeStyles(":active").background).toContain("currentColor");
	});

	it.each(panels)("drawer/contrast: $name has 3:1 for the focus ring", ({ dark, panel }) => {
		expect(wcagContrast(resolve(ring, dark), panel)).toBeGreaterThanOrEqual(SHAPE);
	});
});
