import { useOtpCellRecipe, useOtpInputRecipe, useOtpRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The row and its cells, and the text field over them, which come last.
export const otpRecipe = useOtpRecipe(s);
export const otpCellRecipe = useOtpCellRecipe(s);
export const otpInputRecipe = useOtpInputRecipe(s);
