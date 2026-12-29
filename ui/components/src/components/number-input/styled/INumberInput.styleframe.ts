import { useNumberInputRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Input's recipes draw the field and the unit on each side, so `IInput.styleframe.ts` goes with
// this file. This one draws the two buttons, their place in the field and the error.
export const numberInputRecipe = useNumberInputRecipe(s);
