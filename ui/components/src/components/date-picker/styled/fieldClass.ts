import { inputDateRecipe } from "virtual:styleframe";

import type { DatePickerProps } from "../types.ts";

/**
 * The class of the Date Picker's field. The field is inside the headless Date Picker, so its class goes
 * there as a prop, and a component can call a recipe only in a `class` (`UF5006`).
 */
export const fieldClass = (props: Pick<DatePickerProps, "color" | "variant" | "size">) =>
	inputDateRecipe(props);
