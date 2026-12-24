import { useTreeViewRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Tree View's recipe styles the root, and every part by its `data-slot`. It draws the chevron, the
// box and the selected mark too.
export const treeViewRecipe = useTreeViewRecipe(s);
