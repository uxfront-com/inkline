import { useAccordionItemRecipe, useAccordionRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The item's recipe styles the section, and the parts inside it by their `data-slot`.
export const accordionRecipe = useAccordionRecipe(s);
export const accordionItemRecipe = useAccordionItemRecipe(s);
