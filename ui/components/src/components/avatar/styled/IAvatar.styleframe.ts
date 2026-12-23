import { useAvatarRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Avatar's recipe styles the avatar, and its parts by their `data-slot`.
export const avatarRecipe = useAvatarRecipe(s);
