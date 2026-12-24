import { useTableRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The table's own recipe, on its root. Its setup styles every part by `data-slot`. The checkboxes
// wear the Checkbox's recipes, which `ICheckbox.styleframe.ts` registers.
export const tableRecipe = useTableRecipe(s);
