import { useNavbarRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The bar's own recipe, on its root. Its setup styles the parts inside by their `data-slot`, and the
// button that opens the search is an `IButton`, whose recipe its own file registers.
export const navbarRecipe = useNavbarRecipe(s);
