import { useFormRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Form's recipe sets the space between its parts. The summary is an Alert, with the Alert's recipe.
export const formRecipe = useFormRecipe(s);
