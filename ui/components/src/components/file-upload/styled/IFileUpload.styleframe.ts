import { useFileUploadRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// Only what the File Upload draws itself. Its Buttons and its Progress take the recipes of `IButton` and
// `IProgress`, in `partClasses.ts`.
export const fileUploadRecipe = useFileUploadRecipe(s);
