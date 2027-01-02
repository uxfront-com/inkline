import { useToggleGroupRecipe, useToggleGroupItemRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// `toggle-group` lays the items out, and `toggle` is the look of each one.
export const toggleGroupRecipe = useToggleGroupRecipe(s);
export const toggleRecipe = useToggleGroupItemRecipe(s);
