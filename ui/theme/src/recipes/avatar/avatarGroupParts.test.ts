import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";
import { consumeCSS } from "@styleframe/transpiler";

import { useAvatarGroupRecipe } from "./index";

// The styles of the parts `IAvatarGroup` renders that depend on the device, which the component's
// browser cases can't set. `useAvatarGroupRecipe.test.ts` has the recipe's axis and markup of your own.
const s = styleframe();
useDesignTokensPreset(s);
useModifiersPreset(s);
useUtilitiesPreset(s);
useAvatarGroupRecipe(s);
const css = consumeCSS(s.root, s.options);

const PRESSABLE_COUNT = '.avatar-group > :is(a, button)[data-slot="count"]';
const DARK = ':is(.dark-theme, [data-theme="dark"])';

/** The block of one top-level rule, up to its closing brace. */
function block(selector: string): string {
	const start = css.indexOf(`\n${selector} {`);
	expect(start, selector).toBeGreaterThan(-1);
	return css.slice(start, css.indexOf("\n}", start));
}

describe("avatar group parts", () => {
	it.each([
		["light", `${PRESSABLE_COUNT}:hover`, "200"],
		["dark", `${DARK} ${PRESSABLE_COUNT}:hover`, "700"],
	])("shows the count's hover only where a pointer hovers, in %s", (_theme, selector, shade) => {
		// Without the guard, a tap would leave it looking hovered.
		expect(block(selector)).toMatch(
			new RegExp(
				`^\\n[^\\n]+\\{\\s*@media \\(hover: hover\\) \\{\\s*--avatar-group--count--background: var\\(--color--gray-${shade}\\);\\s*\\}$`,
			),
		);
	});

	it("avatar-group/forced-colors draws each edge and focus ring in system colors", () => {
		expect(
			block('.avatar-group [data-slot="item"] .avatar, .avatar-group > [data-slot="count"]'),
		).toMatch(/@media \(forced-colors: active\) \{\s*border-color: CanvasText;/);
		expect(css).toMatch(
			/\[data-slot="count"\]:focus-visible, [^{]+\{\s*@media \(forced-colors: active\) \{\s*outline-color: Highlight;/,
		);
	});
});
