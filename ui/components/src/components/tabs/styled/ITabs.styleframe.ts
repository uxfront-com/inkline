import { useTabsRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Tabs' recipe styles the root, and every part by its `data-slot`: the list, its tabs and the
// panels. The list, trigger and content recipes are for markup of your own.
export const tabsRecipe = useTabsRecipe(s);
