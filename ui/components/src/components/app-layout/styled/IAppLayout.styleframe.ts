import { useAppLayoutRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The frame's own recipe, on its root. Its setup places the parts inside by their `data-slot`.
export const appLayoutRecipe = useAppLayoutRecipe(s);
