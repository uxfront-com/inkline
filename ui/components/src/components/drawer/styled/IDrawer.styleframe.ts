import { useDrawerRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Drawer's recipe styles the panel at its edge, and the parts inside it by their `data-slot`.
export const drawerRecipe = useDrawerRecipe(s);
