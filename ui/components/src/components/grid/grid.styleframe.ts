import { useGridRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Grid has no component: its class goes on whatever element the content needs, like a `<ul>`.
export const gridRecipe = useGridRecipe(s);
