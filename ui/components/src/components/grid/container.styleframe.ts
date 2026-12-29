import { useContainerRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Container has no component: its class goes on whatever element the content needs.
export const containerRecipe = useContainerRecipe(s);
