import { styleframe } from "@styleframe/core";
import type { Selector } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { formatHex, interpolate, wcagContrast } from "culori";

import { useCardRecipe } from "../card/useCardRecipe";
import { useListRecipe } from "./useListRecipe";

type Slot = Record<string, unknown>;

const SIZES = ["sm", "md", "lg"] as const;
const STATES = ["rest", "hovered", "pressed"] as const;
const THEMES = [
	{ theme: "light", values: colorValues as Slot },
	{ theme: "dark", values: darkModeColorValues as Slot },
] as const;

const ROW = '.list > [data-slot="item"]';
const CONTENT = `${ROW} > [data-slot="content"]`;
const LABEL = `${CONTENT} > [data-slot="label"]`;
const LINK_IN = '> [data-slot="content"] > [data-slot="label"] :is(a[href], button:enabled)';

/**
 * WCAG 1.4.3 asks for 4.5:1 between text and what's behind it, and 1.4.11 for 3:1 around the focus
 * ring and the current row's bar. A list has no background, and takes its text color from where it is,
 * so each size is checked on the page and on every Card, in both themes. A hovered and a pressed row
 * have a tint, and a current row can have either.
 */
describe("list contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useListRecipe(s);
	const card = useCardRecipe(s);

	/** A declared value as it was written, with each token as `@name`. */
	function written(value: unknown): string {
		if (Array.isArray(value)) {
			return value.map(written).join("");
		}
		if (typeof value === "object" && value !== null) {
			return "name" in value ? `@${String(value.name)}` : written((value as Slot).value);
		}
		return String(value);
	}
	function resolve(value: unknown, theme: Slot): string {
		const token = written(value);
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
	const flat = (rule: Selector): Array<Slot> => [
		rule.declarations,
		...rule.children.flatMap((child) =>
			"declarations" in child ? [child.declarations as Slot] : [],
		),
	];
	/** What the rules at `query` declare for `property`, a media query's included. */
	const declared = (query: string, property: string) =>
		rules(query)
			.flatMap(flat)
			.map((declarations) => declarations[property])
			.filter((value) => value !== undefined)
			.at(-1);
	/** A token's value at a size, whose rule comes after the default's. */
	const token = (name: string, size: string) =>
		[":where(.list)", `:where(.list.-size-${size})`]
			.flatMap((query) => rules(query).flatMap((rule) => rule.variables))
			.filter((variable) => variable.name === name)
			.at(-1)!.value;
	/** The token a declaration reads, at a size, or the declaration itself. */
	const own = (value: unknown, size: string) => {
		const name = /(?<=@)list\.[a-z.-]+/.exec(written(value))?.[0];
		return name === undefined ? value : token(name, size);
	};

	/** A color the recipe sets, where `around` is the color of the text around it. */
	function paint(value: unknown, around: string, background: string, theme: Slot): string {
		const color = resolve(value, theme);
		if (color === "inherit") {
			return around;
		}
		const mixed = /^color-mix\(in srgb, (@[\w.-]+) (\d+)%, currentColor\)$/.exec(color);
		if (mixed) {
			const [, name, share] = mixed;
			return formatHex(interpolate([around, resolve(name, theme)], "rgb")(Number(share) / 100));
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
	]).flatMap((entry) =>
		SIZES.flatMap((size) => STATES.map((state) => ({ ...entry, size, state }))),
	);

	/** What's behind a row in a state, and the text's color there. */
	function behind({ theme, state, ...place }: (typeof cases)[number]) {
		const page = resolve(place.background, theme);
		const text = resolve(place.text, theme);
		if (state === "rest") {
			return { background: page, text };
		}
		const tint = declared(
			`${ROW}:has(${LINK_IN}${state === "hovered" ? ":hover" : ":active"})`,
			"background",
		);
		return { background: paint(tint, text, page, theme), text };
	}

	/** The color in the outline the link draws when it has focus. */
	function ringColor(): string {
		const focused = rules(`${LABEL} :is(a[href], button)`)
			.flatMap((rule) => rule.children)
			.find(
				(child): child is Selector =>
					child.type === "selector" && child.query === "&:focus-visible::after",
			);
		return written(focused?.declarations.outline).replace("2px solid ", "");
	}

	it("covers three sizes and three states on the page and the nine Cards, in both themes", () => {
		expect(cases).toHaveLength(180);
	});

	it.each(cases)("list/contrast holds for a $state $size row on $place", (entry) => {
		const { size, theme } = entry;
		const { background, text } = behind(entry);
		const label = paint(own(declared(".list", "color"), size), text, background, theme);
		const link = paint(
			declared(`${LABEL} :is(a[href], button)`, "color"),
			label,
			background,
			theme,
		);
		const description = paint(
			own(declared(`${CONTENT} > [data-slot="description"]`, "color"), size),
			label,
			background,
			theme,
		);
		const detail = paint(
			own(declared(`${ROW} > [data-slot="meta"]`, "color"), size),
			label,
			background,
			theme,
		);

		expect(wcagContrast(label, background), "label").toBeGreaterThanOrEqual(4.5);
		expect(wcagContrast(link, background), "link").toBeGreaterThanOrEqual(4.5);
		expect(wcagContrast(description, background), "description").toBeGreaterThanOrEqual(4.5);
		expect(wcagContrast(detail, background), "detail").toBeGreaterThanOrEqual(4.5);
	});

	it.each(cases)(
		"list/current-visible and list/focus-visible give the bar and the ring 3:1 for a $state $size row on $place",
		(entry) => {
			const { size, theme } = entry;
			const { background, text } = behind(entry);
			const drawn = declared(`${ROW}[data-current]::before`, "borderInlineStart");
			const bar = paint(own(drawn, size), text, background, theme);
			const ring = paint(ringColor(), text, background, theme);

			expect(wcagContrast(bar, background), "bar").toBeGreaterThanOrEqual(3);
			expect(wcagContrast(ring, background), "ring").toBeGreaterThanOrEqual(3);
		},
	);
});
