import { useEmptyStateRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Empty State's recipe styles the empty state, and the parts inside it by their `data-slot`.
export const emptyStateRecipe = useEmptyStateRecipe(s);
