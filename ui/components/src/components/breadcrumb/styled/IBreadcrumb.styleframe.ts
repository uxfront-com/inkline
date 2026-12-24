import { useBreadcrumbRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The trail's own recipe, on its root. Its steps are `ILink`s, whose recipe `ILink.styleframe.ts`
// registers. The recipe's setup styles the parts inside by their `data-slot`.
export const breadcrumbRecipe = useBreadcrumbRecipe(s);
