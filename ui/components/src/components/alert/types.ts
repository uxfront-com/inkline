import type { AlertRecipeProps } from "../../recipes.ts";

/**
 * What an alert is about, in the Toast's four types. `info` is the default, and the rest are said
 * before the text as well as drawn, so they never rest on color alone.
 */
export type AlertType = "info" | "success" | "warning" | "error";

export interface AlertBaseProps {
	/** What it's about, which picks its icon and the word screen readers hear first. */
	type?: AlertType;
	/**
	 * A short first line in strong text, like "Payment failed". It isn't `title`, which is an HTML
	 * attribute that shows a tooltip.
	 */
	heading?: string;
	/** Makes `heading` a real heading, at the level that fits the page. Without it, it's a paragraph. */
	headingLevel?: 2 | 3 | 4 | 5 | 6;
	/**
	 * Tells screen readers about an alert that has just appeared: `polite` waits its turn, and
	 * `assertive` interrupts, so it's only for what can't wait and for an error summary you move
	 * focus to. Leave it out of an alert that's there when the page loads.
	 */
	announce?: "polite" | "assertive";
	/** Adds a close button. The app removes the alert on `close`. */
	closable?: boolean;
	/** The close button's label, for other languages or to say which alert it closes. */
	closeLabel?: string;
	/** What each type is called, said before the text, like "Error: Payment failed". `info` isn't said. */
	typeLabels?: { success?: string; warning?: string; error?: string };
}

export interface AlertProps extends AlertBaseProps, Pick<AlertRecipeProps, "variant" | "size"> {}
