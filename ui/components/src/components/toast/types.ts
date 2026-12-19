/**
 * What a toast is about. `info` is the default, and the rest are said out loud before the message as
 * well as drawn, so they never rest on color alone.
 */
export type ToastType = "info" | "success" | "warning" | "error";

export interface ToasterProps {
	/**
	 * Names the stack, a landmark screen readers list, with the hotkey after it, like
	 * "Notifications (F8)".
	 */
	label?: string;
	/**
	 * The key that moves focus to the newest toast, so keyboard users reach its buttons. `null` turns it
	 * off. `F8` when it's left out.
	 */
	hotkey?: string | null;
	/** How many toasts show at once. The rest wait their turn, in order. */
	max?: number;
	/**
	 * The least time, in milliseconds, a toast with no action shows before it closes on its own, longer
	 * for longer text. `6000` when it's left out. `null` keeps every toast until people close it: give
	 * people a setting for it, or for a time at least ten times as long.
	 */
	duration?: number | null;
	/** The close button's label, which screen readers read and voice control users say. */
	closeLabel?: string;
	/**
	 * What each type is called, said before the message, like "Error: Couldn't sync". `info` isn't
	 * said.
	 */
	typeLabels?: { success?: string; warning?: string; error?: string };
	/**
	 * The hint screen readers hear after a toast with an action, since they don't hear its button.
	 * `{action}` stands for the action's label.
	 */
	actionHint?: string;
}

/** A toast as the Toaster shows it: only text, since the action's callback stays in `toast.ts`. */
export interface ToastView {
	id: string;
	message: string;
	type: ToastType;
	/** What its type is called, said before the message, or empty for `info`. */
	typeLabel: string;
	/** The action's label, or empty when it has none. */
	action: string;
}
