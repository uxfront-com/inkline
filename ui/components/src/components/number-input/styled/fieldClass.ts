import { inputPrefixRecipe, inputRecipe, inputSuffixRecipe } from "virtual:styleframe";

import type { NumberInputClasses, NumberInputProps } from "../types.ts";

/**
 * The classes of the field and of the unit on each side, which are the Input's. The parts are inside
 * the headless Number Input, so their classes go there as a prop, and a component can call a recipe
 * only in a `class` (`UF5006`).
 */
export const fieldClasses = ({
	color,
	variant,
	size,
}: Pick<NumberInputProps, "color" | "variant" | "size">): NumberInputClasses => ({
	field: inputRecipe({ color, variant, size }),
	leading: inputPrefixRecipe({ size }),
	trailing: inputSuffixRecipe({ size }),
});
