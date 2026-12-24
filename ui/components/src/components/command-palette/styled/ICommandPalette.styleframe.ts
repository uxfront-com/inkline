import { useCommandPaletteRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// Only what a Dialog doesn't have: the text field, the list and what's in it. The panel, the title and
// the close button are the Dialog's recipe, which its own file registers.
export const commandPaletteRecipe = useCommandPaletteRecipe(s);
