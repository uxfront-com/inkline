import { useChatMessageRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Chat Message's root recipe styles the message, and the parts inside it by their `data-slot`.
export const chatMessageRecipe = useChatMessageRecipe(s);
