import { buttonRecipe, progressBarRecipe, progressRecipe } from "virtual:styleframe";

import { rowSize } from "../state";
import type { FileUploadClasses, FileUploadProps } from "../types.ts";

/** The Button that stands out on each area: the Button's `light` is for a dark background, and its `dark` for a light one. */
const CHOOSE_COLORS = { light: "dark", dark: "light", neutral: "neutral" } as const;

/**
 * The classes of the Buttons and the Progress. They're inside the headless File Upload, so their classes
 * go there as a prop, and a component can call a recipe only in a `class` (`UF5006`).
 */
export const partClasses = (
	color: NonNullable<FileUploadProps["color"]>,
	size: NonNullable<FileUploadProps["size"]>,
): FileUploadClasses => ({
	choose: buttonRecipe({ color: CHOOSE_COLORS[color], variant: "outline", size }),
	retry: buttonRecipe({ color: "neutral", variant: "outline", size: rowSize(size) }),
	remove: buttonRecipe({ color: "neutral", variant: "ghost", size: rowSize(size) }),
	progress: progressRecipe({ size: "sm" }),
	indicator: progressBarRecipe({ color: "primary", size: "sm" }),
});
