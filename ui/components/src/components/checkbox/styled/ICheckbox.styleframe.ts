import { useCheckboxRecipe, useCheckboxFieldRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// Both Checkbox-family recipes are registered here (the single styled ICheckbox is the only
// consumer), so `virtual:styleframe` exports each recipe and emits its rules. `checkboxRecipe` owns
// the `<label>` wrapper (size + the `:has(.checkbox-field:disabled)` label-dim rule via its own
// setup); `checkboxFieldRecipe` owns the `<input>` box (color + size, plus the
// `:checked`/`:indeterminate`/`:focus-visible`/`:disabled` pseudo-class states) and, via its own
// setup, the indicator's check and dash.
export const checkboxRecipe = useCheckboxRecipe(s);
export const checkboxFieldRecipe = useCheckboxFieldRecipe(s);

// ICheckbox always renders its text wrapper, so a box with no label would otherwise keep a trailing
// gap from the wrapper's flex layout. Collapsing the empty wrapper removes it, on every target.
const { selector } = s;

selector(".checkbox-label:empty", {
	display: "none",
});
