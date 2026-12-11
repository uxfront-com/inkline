import { useButtonRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

export const buttonRecipe = useButtonRecipe(s);

// `block` is Inkline's prop, and the theme has no full-width style.
s.selector(".button--block", { width: "100%" });
