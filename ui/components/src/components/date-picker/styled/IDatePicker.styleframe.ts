import { useDatePickerRecipe, useInputDateRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Input Date's recipe draws the field, and the Date Picker's the button, a range's labels, the
// line and how they're laid out.
export const inputDateRecipe = useInputDateRecipe(s);
export const datePickerRecipe = useDatePickerRecipe(s);
