import { styleframe } from "@styleframe/core";
import type { Selector } from "@styleframe/core";
import { useDesignTokensPreset, useModifiersPreset, useUtilitiesPreset } from "@styleframe/theme";

import { useConfirmDialogRecipe } from "./index";

function createInstance() {
	const s = styleframe();
	useDesignTokensPreset(s);
	useModifiersPreset(s);
	useUtilitiesPreset(s);
	return s;
}

describe("useConfirmDialogRecipe", () => {
	it("takes no place in a layout", () => {
		const recipe = useConfirmDialogRecipe(createInstance());

		expect(recipe.type).toBe("recipe");
		expect(recipe.name).toBe("confirm-dialog");
		expect(recipe.base).toEqual({ display: "contents" });
	});

	it("hides a body with no error in it, whatever is around the dialog", () => {
		const s = createInstance();
		useConfirmDialogRecipe(s);
		const body = s.root.children.find(
			(child): child is Selector =>
				child.type === "selector" &&
				child.query === '.confirm-dialog .dialog > [data-slot="body"]:not(:has(*))',
		);

		expect(body?.declarations).toEqual({ display: "none" });
	});
});
