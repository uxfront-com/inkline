import {
	colorPickerRecipe,
	colorPickerSelectorRecipe,
	colorPickerThumbRecipe,
	colorPickerTrackRecipe,
	inputRecipe,
} from "virtual:styleframe";

import type { ColorPickerClasses, ColorPickerPanelClasses, ColorPickerProps } from "../types.ts";

/**
 * The classes of the parts inside the headless Color Picker and its panel, which go there as a prop,
 * since a component can call a recipe only in a `class` (`UF5006`).
 */
export const fieldClasses = (
	props: Pick<ColorPickerProps, "color" | "variant" | "size">,
): ColorPickerClasses => ({ field: inputRecipe(props) });

export const panelClasses = (size: ColorPickerProps["size"]): ColorPickerPanelClasses => ({
	surfaces: colorPickerRecipe({ size }),
	square: colorPickerSelectorRecipe({ size }),
	track: colorPickerTrackRecipe({ size }),
	thumb: colorPickerThumbRecipe({}),
});
