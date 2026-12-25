import { useCarouselRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Carousel's recipe styles the root, and every part by its `data-slot`.
export const carouselRecipe = useCarouselRecipe(s);
