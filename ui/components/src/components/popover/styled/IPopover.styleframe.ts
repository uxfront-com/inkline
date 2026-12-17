import {
	usePopoverArrowRecipe,
	usePopoverBodyRecipe,
	usePopoverHeaderRecipe,
	usePopoverRecipe,
} from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

export const popoverRecipe = usePopoverRecipe(s);
export const popoverHeaderRecipe = usePopoverHeaderRecipe(s);
export const popoverBodyRecipe = usePopoverBodyRecipe(s);
export const popoverArrowRecipe = usePopoverArrowRecipe(s);
