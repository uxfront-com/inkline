import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { wcagContrast } from "culori";

import { calendarVariants } from "./calendarLook";
import { useCalendarDayRecipe } from "./useCalendarDayRecipe";
import { useCalendarRecipe } from "./useCalendarRecipe";

type Theme = Record<string, unknown>;
type Slot = Record<string, unknown>;

const MIN_TEXT = 4.5;
const MIN_MARK = 3;

/**
 * WCAG 1.4.3 asks for 4.5:1 between a day's number and what's under it, and 1.4.11 for
 * 3:1 between what shows a day's state and what's around it. So this measures each day
 * in each variant and theme, twice: in the CSS `useCalendarRecipe` writes for the parts
 * `ICalendar` renders, and in the day recipe, for markup of your own.
 */
describe("calendar contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	const calendar = useCalendarRecipe(s);
	const css = consumeCSS(s.root, s.options);
	const day = useCalendarDayRecipe(s);

	function resolve(value: unknown, theme: Theme): string {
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

	/** The `--calendar--` tokens the rule at `selector` sets, by their CSS names, or none. */
	function setBy(selector: string): Record<string, string> {
		const start = css.indexOf(`\n${selector} {`);
		if (start === -1) {
			return {};
		}
		const block = css.slice(start, css.indexOf("\n}", start));
		return Object.fromEntries(
			[...block.matchAll(/--calendar--([a-z-]+): ([^;]+);/g)].map(
				([, name = "", value = ""]) => [name, value] as const,
			),
		);
	}

	/** The color in a CSS value, as a token of the theme's. */
	function themeColor(value: unknown): string {
		const name = /var\(--(color--[^)]+)\)/.exec(String(value))?.[1]?.replace("--", ".");
		return name ? `@${name}` : String(value);
	}

	const DARK = ':is(.dark-theme, [data-theme="dark"]) ';

	const cases = calendarVariants.flatMap((variant) =>
		(["light", "dark"] as const).map((theme) => {
			const values = (theme === "light" ? colorValues : darkModeColorValues) as Theme;
			const base = calendar.base as Slot;
			const surface = theme === "light" ? base.background : (base["&:dark"] as Slot).background;
			return {
				name: `${variant} in the ${theme} theme`,
				variant,
				theme,
				values,
				surface: resolve(surface, values),
			};
		}),
	);
	type Case = (typeof cases)[number];

	/** What the parts of an `ICalendar` are painted with, from the CSS. */
	function partColors({ variant, theme }: Case) {
		const target = `.calendar.-variant-${variant}`;
		const tokens: Record<string, string> = {
			...setBy(":where(.calendar)"),
			...(theme === "dark" && setBy(`:where(${DARK}.calendar)`)),
			...setBy(`:where(${target})`),
			...(theme === "dark" && setBy(`:where(${DARK}${target})`)),
		};
		const read = (name: string) => themeColor(tokens[`day--${name}`]);
		const picked = {
			text: read("selected--color"),
			fill: read("selected--background"),
			mark: read(variant === "solid" ? "selected--background" : "selected--box-shadow"),
		};
		return {
			today: read("today--color"),
			hoverFill: read("hover--background"),
			booked: read("booked--color"),
			picked,
			start: picked,
			end: picked,
			middle: {
				text: read("in-range--color"),
				fill: read("in-range--background"),
				mark: read("in-range--border-color"),
			},
			// A range's own text wins over today's there.
			todayInRange: read("in-range--color"),
		};
	}

	/** What the day recipe paints, from its variants and compound variants. */
	function recipeColors({ variant, theme }: Case): ReturnType<typeof partColors> {
		const variants = day.variants as Record<string, Record<string, Slot>>;
		const themed = (part: Slot): Slot => ({
			...part,
			...(theme === "dark" ? (part["&:dark"] as Slot | undefined) : undefined),
		});
		const fill = (axis: string, value: string) => {
			const part = themed(
				day.compoundVariants!.find(
					(cv) =>
						cv.match.variant === variant &&
						(cv.match as Slot)[axis] === value &&
						Object.keys(cv.match).length === 2,
				)?.css ?? {},
			);
			return {
				text: String(part.color),
				fill: String(part.background),
				mark: themeColor(variant === "solid" ? part.background : part.boxShadow),
			};
		};
		const middle = themed(variants.range!.middle!);
		const today = String(themed(variants.today!.true!).color);
		const hover = (day.base as Slot)[theme === "dark" ? "&:dark:hover" : "&:hover"] as Slot;
		return {
			today,
			hoverFill: String(hover.background),
			booked: String(variants.booked!.true!.color),
			picked: fill("selected", "true"),
			start: fill("range", "start"),
			end: fill("range", "end"),
			middle: {
				text: String(middle.color),
				fill: String(middle.background),
				mark: themeColor(middle.boxShadow),
			},
			todayInRange: today,
		};
	}

	const measured = [
		{ source: "the parts", colors: partColors },
		{ source: "the day recipe", colors: recipeColors },
	].flatMap(({ source, colors }) =>
		cases.map((entry) => ({
			...entry,
			name: `${entry.name}, in ${source}`,
			colors: colors(entry),
		})),
	);
	type Measured = (typeof measured)[number];

	const over = (fill: string, { surface, values }: Case) =>
		fill === "transparent" ? surface : resolve(fill, values);

	function expectContrast(
		entry: Measured,
		state: string,
		color: string,
		fill: string,
		minimum: number,
	) {
		expect(
			wcagContrast(resolve(color, entry.values), over(fill, entry)),
			`${state}: ${color} on ${fill}`,
		).toBeGreaterThanOrEqual(minimum);
	}

	it("covers 4 variants × 2 themes, in both", () => {
		expect(measured).toHaveLength(16);
	});

	it.each(measured)("calendar/contrast gives $name text of at least 4.5:1", (entry) => {
		const { today, hoverFill, booked, picked, start, end, middle, todayInRange } = entry.colors;
		for (const [state, text, fill] of [
			["a day", "@color.text", "transparent"],
			["a hovered day", "@color.text", hoverFill],
			["today", today, "transparent"],
			["today, hovered", today, hoverFill],
			["today, in a range", todayInRange, middle.fill],
			["picked", picked.text, picked.fill],
			["a range's start", start.text, start.fill],
			["a range's end", end.text, end.fill],
			["a range's middle", middle.text, middle.fill],
			["booked", booked, "transparent"],
		] as const) {
			expectContrast(entry, state, text, fill, MIN_TEXT);
		}
	});

	it.each(measured)("calendar/contrast gives $name marks of at least 3:1", (entry) => {
		const { today, hoverFill, booked, picked, start, end, middle, todayInRange } = entry.colors;
		for (const [state, mark, fill] of [
			["today's bar", today, "transparent"],
			["today's bar, hovered", today, hoverFill],
			["today's bar, in a range", todayInRange, middle.fill],
			["today's bar, picked", picked.text, picked.fill],
			["picked", picked.mark, "transparent"],
			["a range's start", start.mark, "transparent"],
			["a range's end", end.mark, "transparent"],
			["a range's lines", middle.mark, "transparent"],
			["a range's lines, against its fill", middle.mark, middle.fill],
			["booked, its line and its frame", booked, "transparent"],
			["the focus ring", "@color.focus", "transparent"],
		] as const) {
			expectContrast(entry, state, mark, fill, MIN_MARK);
		}
	});
});
