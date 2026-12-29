import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { useAlertRecipe } from "../alert";
import { useButtonRecipe } from "../button";
import { useDialogRecipe } from "../dialog";

type Slot = Record<string, unknown>;

const THEMES = ["light", "dark"] as const;
type Theme = (typeof THEMES)[number];

const DARK = ':is(.dark-theme, [data-theme="dark"])';

/** The buttons as `IConfirmDialog` draws them. */
const BUTTONS = [
	{ button: "no", color: "neutral", variant: "outline" },
	{ button: "yes", color: "primary", variant: "solid" },
	{ button: "destructive yes", color: "error", variant: "solid" },
] as const;

/** Each state's own rules. A busy button is disabled, at full opacity, and its Spinner takes the label's color. */
const STATES = [
	{ state: "at rest", key: undefined },
	{ state: "hovered", key: "&:hover-capable:hover" },
	{ state: "pressed", key: "&:active" },
	{ state: "busy", key: "&:aria-disabled" },
] as const;

/**
 * WCAG 1.4.3 asks for 4.5:1 between text and its background, and 1.4.11 for 3:1 between what marks a
 * control or a state and what's around it. The Confirm Dialog is drawn by the Dialog's, the Button's and
 * the Alert's recipes, so this checks the colors they give in the looks it uses: a neutral solid panel,
 * its three buttons and a subtle error.
 */
describe("confirm dialog contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const dialog = useDialogRecipe(s);
	const button = useButtonRecipe(s);
	useAlertRecipe(s);
	const darkTheme = s.root.themes.find((theme) => theme.name === "dark");

	function resolve(value: unknown, theme: Theme): string {
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${String(value.name)}`, theme);
		}
		const token = String(value);
		if (!token.startsWith("@")) {
			return token;
		}
		const name = token.slice(1);
		const variable =
			(theme === "dark" && darkTheme?.variables.find((v) => v.name === name)) ||
			s.root.variables.find((v) => v.name === name);
		if (!variable) {
			throw new Error(`Unknown token ${token}`);
		}
		return resolve(variable.value, theme);
	}

	/** What a recipe declares for a color and a variant, in a theme and a state, the last rule winning. */
	function look(
		recipe: typeof dialog | typeof button,
		match: { color: string; variant: string },
		theme: Theme,
		state?: string,
	): Slot {
		const looks: Slot = {};
		for (const compound of recipe.compoundVariants ?? []) {
			if (compound.match.color !== match.color || compound.match.variant !== match.variant) {
				continue;
			}
			const css = compound.css as Slot;
			Object.assign(looks, css, theme === "dark" && css["&:dark"]);
			if (state) {
				Object.assign(looks, css[state], theme === "dark" && css[state.replace("&:", "&:dark:")]);
			}
		}
		return looks;
	}

	const panelOf = (theme: Theme) => {
		const { color, background } = look(dialog, { color: "neutral", variant: "solid" }, theme);
		return { text: resolve(color, theme), background: resolve(background, theme) };
	};

	/** The error's tokens in a theme, the last rule winning. */
	function errorOf(theme: Theme) {
		const targets = [".alert", '.alert[data-type="error"]', ".alert.-variant-subtle"];
		const queries = new Set(
			targets.flatMap((target) => [
				`:where(${target})`,
				...(theme === "dark" ? [`:where(${DARK} ${target})`] : []),
			]),
		);
		const set = new Map<string, unknown>();
		for (const rule of s.root.children) {
			if (rule.type !== "selector" || !queries.has(rule.query)) {
				continue;
			}
			for (const { name, value } of rule.variables) {
				set.set(name, value);
			}
			for (const [name, value] of Object.entries(rule.declarations)) {
				set.set(name, value);
			}
		}
		const read = (name: string) => resolve(set.get(name), theme);
		return {
			text: read("color"),
			background: read("alert.background"),
			icon: read("alert.icon.color"),
			border: read("alert.border-color"),
		};
	}

	it.each(THEMES)(
		"confirm-dialog/contrast gives the title and the description 4.5:1 in the %s theme",
		(theme) => {
			// Both inherit the panel's text color.
			const { text, background } = panelOf(theme);
			expect(wcagContrast(text, background)).toBeGreaterThanOrEqual(4.5);
		},
	);

	it.each(THEMES)(
		"confirm-dialog/contrast gives the error 4.5:1, and its icon and border 3:1, in the %s theme",
		(theme) => {
			const { text, background, icon, border } = errorOf(theme);
			expect(wcagContrast(text, background), "text").toBeGreaterThanOrEqual(4.5);
			expect(wcagContrast(icon, background), "icon").toBeGreaterThanOrEqual(3);
			expect(wcagContrast(border, panelOf(theme).background), "border").toBeGreaterThanOrEqual(3);
		},
	);

	const cases = THEMES.flatMap((theme) =>
		BUTTONS.flatMap((entry) => STATES.map((state) => ({ theme, ...entry, ...state }))),
	);

	it.each(cases)(
		"confirm-dialog/contrast gives the $button button $state 4.5:1 in the $theme theme",
		({ color, variant, theme, key }) => {
			const { color: label, background } = look(button, { color, variant }, theme, key);
			expect(label).toBeDefined();
			const fill =
				background === undefined || background === "transparent"
					? panelOf(theme).background
					: resolve(background, theme);
			expect(wcagContrast(resolve(label, theme), fill)).toBeGreaterThanOrEqual(4.5);
		},
	);

	it.each(THEMES.flatMap((theme) => BUTTONS.map((entry) => ({ theme, ...entry }))))(
		"confirm-dialog/contrast gives the $button button's border 3:1 in the $theme theme",
		({ color, variant, theme }) => {
			const { borderColor } = look(button, { color, variant }, theme);
			expect(
				wcagContrast(resolve(borderColor, theme), panelOf(theme).background),
			).toBeGreaterThanOrEqual(3);
		},
	);

	it.each(THEMES)(
		"confirm-dialog/focus-visible gives the focus ring 3:1 against the panel in the %s theme",
		(theme) => {
			expect(
				wcagContrast(resolve("@color.focus", theme), panelOf(theme).background),
			).toBeGreaterThanOrEqual(3);
		},
	);

	it("confirm-dialog/destructive-look tells the two yes buttons apart", () => {
		for (const theme of THEMES) {
			const [, yes, destructive] = BUTTONS.map((entry) =>
				resolve(look(button, entry, theme).background ?? "transparent", theme),
			);
			expect(yes).not.toBe(destructive);
		}
	});
});
