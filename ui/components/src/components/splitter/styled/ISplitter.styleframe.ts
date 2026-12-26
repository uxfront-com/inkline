import { useSplitterRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Splitter's recipe styles the root, and every part by its `data-slot`.
export const splitterRecipe = useSplitterRecipe(s);
