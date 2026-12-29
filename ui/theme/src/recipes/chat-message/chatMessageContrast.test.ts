import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { colorValues, darkModeColorValues } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { formatHex, interpolate, wcagContrast } from "culori";

import { useChatMessageContentRecipe } from "./useChatMessageContentRecipe";
import { useChatMessageRecipe } from "./useChatMessageRecipe";

type Slot = Record<string, unknown>;

const COLORS = ["light", "dark", "neutral"] as const;
const VARIANTS = ["solid", "outline", "soft", "subtle", "ghost"] as const;
const THEMES = [
	{ theme: "light", values: colorValues as Slot },
	{ theme: "dark", values: darkModeColorValues as Slot },
] as const;

const MIN_TEXT = 4.5;
const MIN_RING = 3;

const DARK = ':is(.dark-theme, [data-theme="dark"]) ';
const BODY = '.chat-message > [data-slot="body"]';
const HEADER = `${BODY} > [data-slot="header"]`;
const STATUS = `${BODY} > [data-slot="status"]`;
const QUIET = `${HEADER} > [data-slot="time"], ${HEADER} > [data-slot="edited"], ${STATUS}`;
const FAILED = '.chat-message[data-status="failed"] > [data-slot="body"] > [data-slot="status"]';

/**
 * WCAG 1.4.3 asks for 4.5:1 between text and what's behind it, and 1.4.11 for 3:1 around the focus
 * ring. This measures both in the CSS the recipes write. The words sit on the bubble, and the author,
 * the time, the edit and the status on the page. `ghost` has no bubble, so its words sit on the page.
 */
describe("chat message contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useChatMessageRecipe(s);
	const content = useChatMessageContentRecipe(s);
	const css = consumeCSS(s.root, s.options);

	/** The declarations of the rule at `selector`, by property. */
	function rule(selector: string): Record<string, string> {
		const start = css.indexOf(`\n${selector} {`);
		if (start === -1) {
			throw new Error(`No rule for ${selector}`);
		}
		const text = css.slice(start, css.indexOf("\n}", start));
		return Object.fromEntries(
			[...text.matchAll(/^\t([\w-]+): ([^;]+);/gm)].map(
				([, name = "", value = ""]) => [name, value] as const,
			),
		);
	}

	function resolve(value: unknown, theme: Slot): string {
		if (typeof value === "object" && value !== null && "name" in value) {
			return resolve(`@${String(value.name)}`, theme);
		}
		// `var(--color--gray-200)` in the CSS is `@color.gray-200` in a recipe.
		const token = String(value).replace(/^var\(--([\w-]+?)--([\w-]+)\)$/, "@$1.$2");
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

	/** The `--chat-message--` tokens in effect for a look, by the last rule that sets each one. */
	function look(color: string, variant: string, theme: string): Record<string, string> {
		const at = `.chat-message.-color-${color}.-variant-${variant}`;
		const inTheme = theme === "dark" ? DARK : "";
		// In the light theme, the second one is the first again.
		return {
			...rule(":where(.chat-message)"),
			...rule(`:where(${inTheme}.chat-message)`),
			...(variant === "ghost"
				? rule(":where(.chat-message.-variant-ghost)")
				: rule(`:where(${inTheme}${at})`)),
		};
	}

	const cases = THEMES.flatMap(({ theme, values }) =>
		COLORS.flatMap((color) =>
			VARIANTS.map((variant) => ({
				name: `${color} ${variant} in the ${theme} theme`,
				color,
				variant,
				theme,
				values,
				tokens: look(color, variant, theme),
				page: resolve("@color.background", values),
				text: resolve("@color.text", values),
			})),
		),
	);

	it("covers 3 colors × 5 variants × 2 themes", () => {
		expect(cases).toHaveLength(30);
	});

	it.each(cases)("chat-message/contrast gives the words of $name at least 4.5:1", (entry) => {
		const background = entry.tokens["--chat-message--content--background"];
		const color = entry.tokens["--chat-message--content--color"];
		expect(
			wcagContrast(
				color === "inherit" ? entry.text : resolve(color, entry.values),
				background === "transparent" ? entry.page : resolve(background, entry.values),
			),
		).toBeGreaterThanOrEqual(MIN_TEXT);
	});

	it.each(cases)("chat-message/contrast gives the content recipe's $name the same", (entry) => {
		const compound = content.compoundVariants!.find(
			({ match }) => match.color === entry.color && match.variant === entry.variant,
		);
		const paint = (
			entry.theme === "dark" ? (compound?.css as Slot | undefined)?.["&:dark"] : compound?.css
		) as Slot | undefined;
		// With no fill or color of its own, a bubble shows the page's.
		const background = paint?.background ?? "@color.background";
		const color = paint?.color ?? "@color.text";
		expect(
			wcagContrast(resolve(color, entry.values), resolve(background, entry.values)),
		).toBeGreaterThanOrEqual(MIN_TEXT);
	});

	it.each(cases)(
		"chat-message/contrast gives the author, the time and each status of $name at least 4.5:1",
		(entry) => {
			const quiet = /^color-mix\(in srgb, currentColor (\d+)%, transparent\)$/i.exec(
				rule(QUIET).color!,
			)![1];
			const soft = formatHex(interpolate([entry.page, entry.text], "rgb")(Number(quiet) / 100));
			const failed = resolve(entry.tokens["--chat-message--failed--color"], entry.values);

			expect(rule(`${HEADER} > [data-slot="author"]`).color).toBe("inherit");
			expect(rule(FAILED).color).toBe("var(--chat-message--failed--color)");
			expect(wcagContrast(entry.text, entry.page), "author").toBeGreaterThanOrEqual(MIN_TEXT);
			expect(wcagContrast(soft, entry.page), "time and status").toBeGreaterThanOrEqual(MIN_TEXT);
			expect(wcagContrast(failed, entry.page), "failed").toBeGreaterThanOrEqual(MIN_TEXT);
		},
	);

	it.each(THEMES)(
		"chat-message/focus-contrast gives the ring at least 3:1 on the $theme page",
		({ values }) => {
			expect(rule(".chat-message:focus-visible").outline).toBe("2px solid var(--color--focus)");
			expect(
				wcagContrast(resolve("@color.focus", values), resolve("@color.background", values)),
			).toBeGreaterThanOrEqual(MIN_RING);
		},
	);

	it("paints the bubble with the tokens that are measured", () => {
		expect(rule(`${BODY} > [data-slot="content"]`)).toMatchObject({
			background: "var(--chat-message--content--background)",
			color: "var(--chat-message--content--color)",
		});
	});
});
