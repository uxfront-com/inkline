import { useFieldRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Field's recipe styles only its own label, hint and error, and how they sit around the
// control, whose own recipes paint it.
export const fieldRecipe = useFieldRecipe(s);
