import { useDatePickerRecipe, useDatePickerFieldRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The field's recipe draws the field, and the Date Picker's the button, a range's labels, the line and
// how they're laid out.
export const inputDateRecipe = useDatePickerFieldRecipe(s);
export const datePickerRecipe = useDatePickerRecipe(s);
