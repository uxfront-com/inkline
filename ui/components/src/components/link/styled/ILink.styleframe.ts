import { useLinkRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Link's recipe styles the link, and its icons by their `data-slot`.
export const linkRecipe = useLinkRecipe(s);
