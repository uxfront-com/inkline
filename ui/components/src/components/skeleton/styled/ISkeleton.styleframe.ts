import { useSkeletonRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The recipe styles the root by its `data-shape`, and each line inside it by its `data-slot`.
export const skeletonRecipe = useSkeletonRecipe(s);
