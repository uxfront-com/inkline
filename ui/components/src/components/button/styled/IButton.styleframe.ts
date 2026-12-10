import { useButtonRecipe, useSpinnerCircleRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

export const buttonRecipe = useButtonRecipe(s);
export const spinnerCircleRecipe = useSpinnerCircleRecipe(s);

// `block` is Inkline's prop, and the theme has no full-width style.
s.selector(".button--block", { width: "100%" });
