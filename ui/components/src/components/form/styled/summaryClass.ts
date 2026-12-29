import { alertRecipe } from "virtual:styleframe";

/**
 * The class of the summary, which is an Alert. It's inside the headless Form, so its class goes there as
 * a prop, and a component can call a recipe only in a `class` (`UF5006`).
 */
export const summaryClass = () => alertRecipe({ variant: "subtle", size: "md" });
