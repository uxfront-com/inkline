import { useListRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The List's recipe styles the list, and the parts of each row by their `data-slot`.
export const listRecipe = useListRecipe(s);
