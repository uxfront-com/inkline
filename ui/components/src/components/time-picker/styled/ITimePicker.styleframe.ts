import { useTimePickerRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// Only what the Select and the Combobox don't have: the line under the field, a taken time's look and
// the browser's own time field. Their files register the recipes that draw the rest.
export const timePickerRecipe = useTimePickerRecipe(s);
