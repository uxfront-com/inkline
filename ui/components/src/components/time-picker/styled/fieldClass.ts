import { comboboxRecipe, selectRecipe } from "virtual:styleframe";

import type { TimePickerProps } from "../types.ts";

/**
 * The Select's class with the Combobox's, for the part around the input, the button and the list. The
 * headless Time Picker owns that element, so the class goes to it as a prop. In `ITimePicker` a recipe
 * can only be called in a `class`, so the call is here.
 */
export const fieldClass = (props: Pick<TimePickerProps, "color" | "variant" | "size">) =>
	`${selectRecipe(props)} ${comboboxRecipe()}`;
