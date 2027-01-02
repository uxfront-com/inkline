import { styleframe } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";

import { useToggleGroupItemRecipe } from "./useToggleGroupItemRecipe";
import { useToggleGroupRecipe } from "./useToggleGroupRecipe";

type Slot = Record<string, unknown>;

/** What the recipes declare in a media query that a browser test can't turn on. */
describe("toggle in forced colors and on touch screens", () => {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	useToggleGroupItemRecipe(s);
	useToggleGroupRecipe(s);

	/** The declarations of `query` in `media`, merged over every rule that has both. */
	function declared(query: string, media: string): Slot {
		const found: Array<Slot> = [];
		for (const rule of s.root.children) {
			if (rule.type !== "selector" || rule.query !== query) {
				continue;
			}
			for (const child of rule.children) {
				if (child.type === "at-rule" && `@${child.identifier} ${child.rule}` === media) {
					found.push(child.declarations);
				}
			}
		}
		return Object.assign({}, ...found) as Slot;
	}
	const FORCED = "@media (forced-colors: active)";

	it("toggle-group/forced-colors marks what's on with a pair of system colors, over every look", () => {
		expect(declared('.toggle[aria-pressed="true"], .toggle:has(:checked)', FORCED)).toEqual({
			forcedColorAdjust: "none",
			background: "Highlight !important",
			color: "HighlightText !important",
			borderColor: "Highlight !important",
		});
	});

	it("toggle-group/forced-colors shows a disabled item as one, on or off", () => {
		expect(declared(".toggle:disabled, .toggle:has(:disabled)", FORCED)).toMatchObject({
			color: "GrayText !important",
			opacity: "1",
		});
		expect(
			declared('.toggle[aria-pressed="true"]:disabled, .toggle:has(:checked:disabled)', FORCED),
		).toEqual({ background: "GrayText !important", color: "Canvas !important" });
	});

	it("gives each item of a group 44px on a touch screen", () => {
		expect(declared(".toggle-group .toggle", "@media (any-pointer: coarse)")).toEqual({
			minWidth: "2.75rem",
			minHeight: "2.75rem",
		});
	});
});
