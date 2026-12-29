import {
	useColorPickerFieldRecipe,
	useColorPickerRecipe,
	useColorPickerSelectorRecipe,
	useColorPickerThumbRecipe,
	useColorPickerTrackRecipe,
} from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Input's recipe, which `IInput` registers, draws the field. These draw the rest.
export const colorPickerFieldRecipe = useColorPickerFieldRecipe(s);
export const colorPickerRecipe = useColorPickerRecipe(s);
export const colorPickerSelectorRecipe = useColorPickerSelectorRecipe(s);
export const colorPickerTrackRecipe = useColorPickerTrackRecipe(s);
export const colorPickerThumbRecipe = useColorPickerThumbRecipe(s);
