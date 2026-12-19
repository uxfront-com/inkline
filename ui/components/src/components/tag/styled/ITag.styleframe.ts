import { useTagRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Tag's recipe styles the tag, and its parts by their `data-slot`.
export const tagRecipe = useTagRecipe(s);
