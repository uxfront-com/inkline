import { useTagGroupRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The group's own recipe, on its root. Its tags are `ITag`s, whose recipe `ITag.styleframe.ts`
// registers. The recipe's setup styles the `list`, `item` and `empty` slots.
export const tagGroupRecipe = useTagGroupRecipe(s);
