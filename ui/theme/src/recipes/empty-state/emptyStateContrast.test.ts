import { styleframe } from "@styleframe/core";
import type { Selector } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { formatHex, interpolate, wcagContrast } from "culori";

import { useCardRecipe } from "../card/useCardRecipe";
import { useEmptyStateRecipe } from "./useEmptyStateRecipe";

type Slot = Record<string, unknown>;

const SIZES = ["sm", "md", "lg"] as const;
const THEMES = [
	{ theme: "light", values: colorValues as Slot },
	{ theme: "dark", values: darkModeColorValues as Slot },
] as const;

/**
 * WCAG 1.4.3 asks for 4.5:1 between text and what's behind it, and 1.4.11 for 3:1 around the focus
 * ring. The picture is decoration, which WCAG asks nothing of, and its 3:1 is the standard's own. An
 * empty state has no background, and takes its text color from where it is, so each size is checked on
 * the page and on every Card, in both themes. It has no color or variant.
 */
describe("empty state contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useEmptyStateRecipe(s);
	const card = useCardRecipe(s);

	function resolve(value: unknown, theme: Slot): string {
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${String(value.name)}`, theme);
		}
		const token = String(value);
		if (!token.startsWith("@")) {
			return token;
		}
		const name = token.slice(1);
		const own = name.startsWith("color.") ? theme[name.slice("color.".length)] : undefined;
		const found = own ?? s.root.variables.find((v) => v.name === name)?.value;
		if (found === undefined) {
			throw new Error(`Unknown token ${token}`);
		}
		return resolve(found, theme);
	}

	const rules = (query: string) =>
		s.root.children.filter(
			(child): child is Selector => child.type === "selector" && child.query === query,
		);
	/** What the last rule at `query` declares for `property`. */
	const declared = (query: string, property: string) =>
		rules(query)
			.map((rule) => (rule.declarations as Slot)[property])
			.filter((value) => value !== undefined)
			.at(-1);
	/** The picture's color at a size, whose rule comes after the default's. */
	const pictureColor = (size: string) =>
		[":where(.empty-state)", `:where(.empty-state.-size-${size})`]
			.flatMap((query) => rules(query).flatMap((rule) => rule.variables))
			.filter(({ name }) => name === "empty-state.media.color")
			.at(-1)!.value;

	/** A color the recipe sets, where `around` is the color of the text around it. */
	function paint(value: unknown, around: string, background: string, theme: Slot): string {
		const color = resolve(value, theme);
		if (color === "inherit") {
			return around;
		}
		const strength = /^color-mix\(in srgb, currentColor (\d+)%, transparent\)$/.exec(color)?.[1];
		return strength === undefined
			? color
			: formatHex(interpolate([background, around], "rgb")(Number(strength) / 100));
	}

	const cases = THEMES.flatMap(({ theme, values }) => [
		{
			place: `the ${theme} page`,
			theme: values,
			text: "@color.text",
			background: "@color.background",
		},
		...card.compoundVariants!.map(({ match, css }) => {
			const look = (theme === "dark" ? (css as Slot)["&:dark"] : css) as Slot;
			return {
				place: `a ${match.color} ${match.variant} Card in the ${theme} theme`,
				theme: values,
				text: look.color,
				background: look.background,
			};
		}),
	]).flatMap((entry) => SIZES.map((size) => ({ ...entry, size })));

	it("covers the three sizes on the page and the nine Cards, in both themes", () => {
		expect(cases).toHaveLength(60);
	});

	it.each(cases)(
		"empty-state/contrast and empty-state/picture-contrast hold for $size on $place",
		({ size, theme, ...place }) => {
			const background = resolve(place.background, theme);
			const text = paint(
				declared(".empty-state", "color"),
				resolve(place.text, theme),
				background,
				theme,
			);
			const heading = paint(
				declared('.empty-state > [data-slot="content"] > [data-slot="heading"]', "color"),
				text,
				background,
				theme,
			);
			const picture = paint(pictureColor(size), text, background, theme);

			expect(wcagContrast(text, background), "text").toBeGreaterThanOrEqual(4.5);
			expect(wcagContrast(heading, background), "heading").toBeGreaterThanOrEqual(4.5);
			expect(wcagContrast(picture, background), "picture").toBeGreaterThanOrEqual(3);
		},
	);

	it.each(cases)(
		"empty-state/focus-visible gives the heading's ring 3:1 for $size on $place",
		({ theme, background }) => {
			expect(
				wcagContrast(resolve("@color.focus", theme), resolve(background, theme)),
			).toBeGreaterThanOrEqual(3);
		},
	);

	it("empty-state/focus-visible draws the ring in the focus color", () => {
		const heading = rules('.empty-state > [data-slot="content"] > [data-slot="heading"]')[0]!;
		const focused = heading.children.find(
			(child): child is Selector => child.type === "selector" && child.query === "&:focus-visible",
		);
		expect(JSON.stringify(focused?.declarations.outline)).toContain("color.focus");
	});
});
