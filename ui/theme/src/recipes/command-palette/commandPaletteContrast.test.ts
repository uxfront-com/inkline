import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";
import { formatHex, interpolate, wcagContrast } from "culori";

import { overlaySurfaceCompoundVariants } from "../dialog/createOverlayRecipes";
import { useCommandPaletteRecipe } from "./index";

type Slot = Record<string, unknown>;

/** WCAG 1.4.3's ratio for text, and 1.4.11's for what people need to see to use a control. */
const TEXT = 4.5;
const GRAPHIC = 3;

/**
 * `command-palette/contrast`, `buttons-visible` and `highlight-visible`: every color people need to see
 * is measured as the stylesheet sets it, on each of the Dialog's nine panels, in both themes.
 *
 * A disabled command isn't measured. WCAG 1.4.3 and 1.4.11 leave out what's inactive, and its opacity is
 * meant to set it apart.
 */
describe("useCommandPaletteRecipe contrast", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useCommandPaletteRecipe(s);
	const css = consumeCSS(s.root, s.options);
	const darkTheme = s.root.themes.find((theme) => theme.name === "dark");

	/** The declarations of the first rule for `selector`, media queries aside. */
	function rule(selector: string): Record<string, string> {
		const start = css.indexOf(`\n${selector} {`);
		expect(start, selector).toBeGreaterThan(-1);
		const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("\n}", start));
		return Object.fromEntries(
			body
				.split(";")
				.map((line) => line.trim())
				.filter((line) => line.includes(": "))
				.map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 2)]),
		);
	}

	const defaults = rule(":where(.command-palette)");

	function resolve(token: string, dark: boolean): string {
		const name = token.replace(/^@/, "");
		const value: unknown = ((dark && darkTheme?.variables.find((v) => v.name === name)) ||
			s.root.variables.find((v) => v.name === name))!.value;
		if (typeof value !== "string") {
			return resolve((value as { name: string }).name, dark);
		}
		return value.startsWith("@") ? resolve(value, dark) : value;
	}

	/** A declaration's color where the text is `text`, over `behind`. */
	function drawn(value: string | undefined, text: string, behind: string, dark: boolean): string {
		if (value === "inherit" || value === "currentColor") {
			return text;
		}
		const token = /^var\((--[\w-]+)\)$/.exec(value ?? "")?.[1];
		if (token) {
			return token in defaults
				? drawn(defaults[token], text, behind, dark)
				: resolve(token.slice(2).replaceAll("--", "."), dark);
		}
		const share = /^color-mix\(in srgb, currentColor (\d+)%, transparent\)$/.exec(value ?? "")?.[1];
		if (!share) {
			throw new Error(`Can't tell what color ${value} is`);
		}
		// A translucent color over another is the two mixed in sRGB.
		return formatHex(interpolate([behind, text], "rgb")(Number(share) / 100));
	}

	const slot = (name: string) => `.command-palette [data-slot="${name}"]`;
	const highlight = rule(`${slot("option")}[data-active="true"][role="option"]`);
	const buttons =
		'.dialog.command-palette.command-palette.command-palette.command-palette :is([data-slot="close"], [data-slot="back"])';
	/** What a media query's block sets for `selector`, past its own rule. */
	const hover = new RegExp(
		`${buttons.replaceAll(/[.()[\]]/g, String.raw`\$&`)}:hover \\{\\s*@media \\(hover: hover\\) \\{([^}]*)\\}`,
	).exec(css)?.[1];
	const declared = (block: string | undefined, property: string) =>
		new RegExp(`(?:^|\\s)${property}: ([^;]+);`).exec(block ?? "")?.[1];

	const panels = overlaySurfaceCompoundVariants.flatMap((compound) =>
		[false, true].map((dark) => {
			const own = compound.css as Slot;
			const colors = dark ? { ...own, ...(own["&:dark"] as Slot) } : own;
			return {
				name: `${compound.match.color} ${compound.match.variant} in the ${dark ? "dark" : "light"} theme`,
				dark,
				text: resolve(colors.color as string, dark),
				panel: resolve(colors.background as string, dark),
			};
		}),
	);

	it("covers the nine color × variant panels in both themes", () => {
		expect(panels).toHaveLength(18);
	});

	it("command-palette/contrast draws the shortcut on the panel, and not on a theme's fill for a `<kbd>`", () => {
		expect(rule(slot("shortcut"))).toMatchObject({ background: "transparent", padding: "0" });
	});

	it.each(panels)(
		"command-palette/contrast gives the text on $name 4.5:1, plain and on the highlight",
		({ dark, text, panel }) => {
			const active = drawn(highlight.background, text, panel, dark);
			const measured = {
				text: [text, panel],
				"text on the highlight": [text, active],
				placeholder: [
					drawn(rule(`${slot("control")}::placeholder`).color, text, panel, dark),
					panel,
				],
				shortcut: [drawn(rule(slot("shortcut")).color, text, panel, dark), panel],
				"shortcut on the highlight": [
					drawn(rule(slot("shortcut")).color, text, active, dark),
					active,
				],
				"group name": [drawn(rule(slot("group-label")).color, text, panel, dark), panel],
				"empty text": [drawn(rule(slot("empty")).color, text, panel, dark), panel],
			} as const;
			for (const [part, [color, behind]] of Object.entries(measured)) {
				expect(wcagContrast(color, behind), part).toBeGreaterThanOrEqual(TEXT);
			}
		},
	);

	it.each(panels)(
		"command-palette/highlight-visible gives the outline, the field's border and its ring on $name 3:1",
		({ dark, text, panel }) => {
			const active = drawn(highlight.background, text, panel, dark);
			const outline = drawn(highlight["outline-color"], text, active, dark);
			expect(wcagContrast(outline, active), "on the highlight").toBeGreaterThanOrEqual(GRAPHIC);
			expect(wcagContrast(outline, panel), "on the panel").toBeGreaterThanOrEqual(GRAPHIC);
			const border = drawn(rule(slot("control"))["border-color"], text, panel, dark);
			expect(wcagContrast(border, panel), "field's border").toBeGreaterThanOrEqual(GRAPHIC);
			const ring = rule(`${slot("control")}:focus-visible`).outline?.replace("2px solid ", "");
			const color = drawn(ring, text, panel, dark);
			expect(wcagContrast(color, panel), "field's ring").toBeGreaterThanOrEqual(GRAPHIC);
		},
	);

	it.each(panels)(
		"command-palette/buttons-visible gives the close and Back buttons on $name enough contrast",
		({ dark, text, panel }) => {
			const states = {
				// The ring is outside the button, over the panel, so focus keeps the colors at rest.
				"at rest and in focus": [rule(buttons).color, undefined],
				"on hover": [declared(hover, "color"), declared(hover, "background")],
				"as it's pressed": [rule(`${buttons}:active`).color, rule(`${buttons}:active`).background],
			} as const;
			for (const [state, [color, tint]] of Object.entries(states)) {
				const behind = tint ? drawn(tint, text, panel, dark) : panel;
				const label = drawn(color, text, behind, dark);
				// Back's text needs 4.5:1. The close icon needs 3:1, and takes the same color.
				expect(wcagContrast(label, behind), state).toBeGreaterThanOrEqual(TEXT);
			}
			// The Button's own ring, which this recipe leaves alone.
			const ring = resolve("@color.focus", dark);
			expect(wcagContrast(ring, panel), "focus ring").toBeGreaterThanOrEqual(GRAPHIC);
		},
	);
});
