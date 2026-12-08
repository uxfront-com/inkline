import { useTextareaRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Textarea recipe, registered here (the styled ITextarea is its only consumer), so
// `virtual:styleframe` exports it and emits its `.textarea` rules, the count's among them. The
// Textarea's prefix and suffix recipes stay in `@inkline/theme`, unused: the standard gives a
// textarea no slots.
export const textareaRecipe = useTextareaRecipe(s);
