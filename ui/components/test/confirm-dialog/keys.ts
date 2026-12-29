// A key held down, from the browser itself, since only its own events have `repeat` and do what a key does.
import { cdp } from "vitest/browser";

interface KeyEvent {
	type: "keyDown" | "keyUp";
	key: string;
	code: string;
	windowsVirtualKeyCode: number;
	text?: string;
	autoRepeat?: boolean;
}

/** The part of Chrome's own protocol these tests use, since the types name none of its methods. */
interface Protocol {
	send(method: "Input.dispatchKeyEvent", event: KeyEvent): Promise<void>;
}
const protocol = () => cdp() as Protocol;

const KEYS = {
	Enter: { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r" },
	Escape: { key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 },
} as const;
type Key = keyof typeof KEYS;

export const keyDown = (key: Key) =>
	protocol().send("Input.dispatchKeyEvent", { type: "keyDown", ...KEYS[key] });

/** What the browser sends while the key stays down. */
export async function keyRepeats(key: Key, times = 12): Promise<void> {
	for (let index = 0; index < times; index += 1) {
		await protocol().send("Input.dispatchKeyEvent", {
			type: "keyDown",
			...KEYS[key],
			autoRepeat: true,
		});
	}
}

export const keyUp = (key: Key) =>
	protocol().send("Input.dispatchKeyEvent", { type: "keyUp", ...KEYS[key], text: undefined });
