import { useFieldGroupRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The recipe owns every seam, so there are none here: which controls join, what's on top, the ring's
// band and the line between two solid buttons.
export const fieldGroupRecipe = useFieldGroupRecipe(s);
