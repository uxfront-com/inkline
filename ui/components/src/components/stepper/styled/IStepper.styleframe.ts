import { useStepperRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Stepper's own recipe, on its root. The recipe's setup styles the parts inside by their
// `data-slot`.
export const stepperRecipe = useStepperRecipe(s);
