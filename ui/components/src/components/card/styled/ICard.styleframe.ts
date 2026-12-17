import { useCardRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Card's recipe styles the card, and the parts inside it by their `data-slot`.
export const cardRecipe = useCardRecipe(s);
