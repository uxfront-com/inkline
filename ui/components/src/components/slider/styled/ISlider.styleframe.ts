import {
	useSliderRangeRecipe,
	useSliderRecipe,
	useSliderThumbRecipe,
	useSliderTrackRecipe,
} from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The root's recipe also lays the invisible native inputs over the parts, and draws the states and the
// marks. The other three draw the track, the fill and the thumbs.
export const sliderRecipe = useSliderRecipe(s);
export const sliderTrackRecipe = useSliderTrackRecipe(s);
export const sliderRangeRecipe = useSliderRangeRecipe(s);
export const sliderThumbRecipe = useSliderThumbRecipe(s);
