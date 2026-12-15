import { useTooltipArrowRecipe, useTooltipRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

export const tooltipRecipe = useTooltipRecipe(s);
export const tooltipArrowRecipe = useTooltipArrowRecipe(s);
