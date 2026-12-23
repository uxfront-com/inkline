import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { wcagContrast } from "culori";

import { avatarStatusColors } from "./avatarStatus";
import { useAvatarBadgeRecipe } from "./useAvatarBadgeRecipe";
import { useAvatarRecipe } from "./useAvatarRecipe";

/** The page's background, which the ring around every dot has. */
const RING = "@color.background";

/** What WCAG 1.4.3 asks of text, and 1.4.11 of a shape that means something. */
const TEXT = 4.5;
const SHAPE = 3;

/**
 * The badge recipe's dots that don't reach 3:1 against their ring, which a text label beside them has
 * to make up for. `IAvatar` uses none of the three: `avatarStatusColors` has its own.
 */
const FAINT_DOTS = new Set(["warning in light", "light in light", "dark in dark"]);

interface Colors {
	color?: string;
	background?: string;
}
interface ColorVariant {
	match: { color?: string | undefined; variant?: string | undefined };
	css?: unknown;
}

const s = styleframe();
useDesignTokensPreset(s);
useModifiersPreset(s);
useUtilitiesPreset(s);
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

const contrast = (a: string, b: string, dark: boolean) =>
	wcagContrast(resolve(a, dark), resolve(b, dark));

const themes = [
	{ theme: "light", dark: false },
	{ theme: "dark", dark: true },
] as const;

/** Each color variant of a recipe in each theme, with the colors it has there. */
function looks(variants: ReadonlyArray<ColorVariant>) {
	return variants.flatMap((variant) => {
		const { match } = variant;
		const css = variant.css as (Colors & { "&:dark"?: Colors }) | undefined;
		return themes.map(({ theme, dark }) => ({
			name: `${[match.color, match.variant].filter(Boolean).join(" ")} in ${theme}`,
			dark,
			color: (dark && css?.["&:dark"]?.color) || css?.color,
			background: (dark && css?.["&:dark"]?.background) || css?.background,
		}));
	});
}

describe("avatar contrast", () => {
	const pairs = looks(useAvatarRecipe(s).compoundVariants ?? []);
	const statuses = Object.entries(avatarStatusColors).flatMap(([status, colors]) =>
		themes.map(({ theme, dark }) => ({
			name: `${status} in ${theme}`,
			dark,
			color: dark ? colors.dark : colors.light,
		})),
	);
	const dots = looks(useAvatarBadgeRecipe(s).compoundVariants ?? []);

	it("covers every pair, status and dot in both themes", () => {
		expect([pairs.length, statuses.length, dots.length]).toEqual([16, 8, 18]);
	});

	it.each(pairs)(
		"avatar/initials-contrast: $name has 4.5:1 for the initials and the icon",
		({ color, background, dark }) => {
			expect(contrast(color!, background!, dark)).toBeGreaterThanOrEqual(TEXT);
		},
	);

	it.each(statuses)("avatar/status-contrast: $name has 3:1 against its ring", ({ color, dark }) => {
		expect(contrast(color, RING, dark)).toBeGreaterThanOrEqual(SHAPE);
	});

	it.each(dots)("the badge recipe's dot, $name, has 3:1 or is a known faint one", (dot) => {
		const faint = contrast(dot.background!, RING, dot.dark) < SHAPE;
		expect(faint).toBe(FAINT_DOTS.has(dot.name));
	});
});
