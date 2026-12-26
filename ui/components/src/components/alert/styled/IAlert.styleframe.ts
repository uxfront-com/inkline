import { useAlertRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Alert's recipe styles the alert, and the parts inside it by their `data-slot`.
export const alertRecipe = useAlertRecipe(s);
