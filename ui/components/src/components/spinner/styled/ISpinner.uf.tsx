import { spinnerCircleRecipe } from "virtual:styleframe";

import ISpinnerBase from "../headless/ISpinnerBase.uf.tsx";

/**
 * The styled Spinner: the headless Spinner with the theme's spinner circle recipe, which turns it,
 * or pulses it under reduced motion, and the `spinner` class a parent's recipe places it by. It's
 * `--spinner--size` wide, `1em` unless a class sets another size, and takes its color from the text
 * around it.
 */
export default function ISpinner() {
	return <ISpinnerBase class={["spinner", spinnerCircleRecipe({ size: "inherit" })]} />;
}
