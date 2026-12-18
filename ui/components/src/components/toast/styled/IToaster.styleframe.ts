import { useToastRecipe, useToasterRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The stack's recipe places it in the corner, and the toast's styles each toast's parts by their
// `data-slot` and its look by its `data-type`.
export const toasterRecipe = useToasterRecipe(s);
export const toastRecipe = useToastRecipe(s);
