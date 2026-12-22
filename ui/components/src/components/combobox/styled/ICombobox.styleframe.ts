import { useComboboxRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// Only what a Select doesn't have: the text field, the toggle, the tags' row and the empty text. The
// field, the panel, the options and the tags are the Select's recipe, which its own file registers.
export const comboboxRecipe = useComboboxRecipe(s);
