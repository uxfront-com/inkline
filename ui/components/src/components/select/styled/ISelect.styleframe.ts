import { useSelectRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Select's recipe styles the field, and every part by its `data-slot`: the panel, the options and
// the tags, which are Tags and take the Select's tag tokens.
export const selectRecipe = useSelectRecipe(s);
