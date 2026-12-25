import { createUseRecipe } from "@styleframe/theme";

import { thumbShadow } from "./colorPickerLook";

/**
 * Color picker thumb recipe — the draggable handle shared by both the
 * saturation/value selector and the hue track.
 *
 * A fixed-size circle with a white ring and a black one around it, so one of the
 * two has 3:1 or more against any color (WCAG 1.4.11). White alone is lost on
 * white and on yellow. The rings stay in forced colors. Size is constant across picker sizes (matches Nuxt UI).
 * Positioning (`top`/`left`/`transform`) is the consumer's responsibility since
 * it is runtime data.
 */
export const useColorPickerThumbRecipe = createUseRecipe(
	"color-picker-thumb",
	{
		base: {
			position: "absolute",
			width: "@1",
			height: "@1",
			borderRadius: "@border-radius.full",
			cursor: "pointer",
		},
	},
	(s) => {
		s.selector(".color-picker-thumb", {
			boxShadow: thumbShadow.rest,
			forcedColorAdjust: "none",
		});
		s.selector(".color-picker-thumb[data-disabled]", {
			cursor: "not-allowed",
		});
	},
);
