import { useProgressBarRecipe, useProgressRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The track, which is the bar's root, and the fill inside it.
export const progressRecipe = useProgressRecipe(s);
export const progressBarRecipe = useProgressBarRecipe(s);
