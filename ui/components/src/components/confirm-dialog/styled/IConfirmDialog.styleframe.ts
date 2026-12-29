import { useConfirmDialogRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Dialog's, the Button's, the Spinner's and the Alert's recipes draw the parts, so their files go with
// this one. This one draws what they don't: the element around the Dialog, and a question with no error.
export const confirmDialogRecipe = useConfirmDialogRecipe(s);
