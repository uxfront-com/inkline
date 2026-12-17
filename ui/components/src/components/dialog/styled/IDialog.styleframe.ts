import { useDialogRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Dialog's recipe styles the panel, and the parts inside it by their `data-slot`.
export const dialogRecipe = useDialogRecipe(s);
