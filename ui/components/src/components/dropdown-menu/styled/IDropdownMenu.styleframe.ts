import {
	useDropdownMenuItemRecipe,
	useDropdownMenuLabelRecipe,
	useDropdownMenuRecipe,
	useDropdownMenuSeparatorRecipe,
} from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

export const dropdownMenuRecipe = useDropdownMenuRecipe(s);
export const dropdownMenuItemRecipe = useDropdownMenuItemRecipe(s);
export const dropdownMenuLabelRecipe = useDropdownMenuLabelRecipe(s);
export const dropdownMenuSeparatorRecipe = useDropdownMenuSeparatorRecipe(s);
