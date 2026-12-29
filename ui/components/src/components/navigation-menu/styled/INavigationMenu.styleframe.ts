import { useNavigationMenuRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The navigation's own recipe, on its root. Its setup styles the parts inside by their `data-slot`, and
// the button that opens the folded list is an `IHamburgerMenu`, whose recipe its own file registers.
export const navigationMenuRecipe = useNavigationMenuRecipe(s);
