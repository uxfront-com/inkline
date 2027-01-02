import { useOtpInputCellRecipe, useOtpInputRecipe, useOtpInputRowRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The row and its cells, and the text field over them, which come last.
export const otpRecipe = useOtpInputRowRecipe(s);
export const otpCellRecipe = useOtpInputCellRecipe(s);
export const otpInputRecipe = useOtpInputRecipe(s);
