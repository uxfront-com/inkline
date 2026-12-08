import { useCheckboxGroupRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The group's own recipe, on its `<fieldset>`. Its boxes are `ICheckbox`es, whose recipes
// `ICheckbox.styleframe.ts` registers. The recipe's setup styles the `<legend>` and the
// `select-all` and `options` slots.
export const checkboxGroupRecipe = useCheckboxGroupRecipe(s);
