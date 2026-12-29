// Real presses and drags, from the browser itself, since a native slider ignores a synthetic pointer.
import { cdp } from "vitest/browser";

interface Point {
	x: number;
	y: number;
}

/** A media feature the page should see, like `forced-colors`. */
interface MediaFeature {
	name: string;
	value: string;
}

/** The parts of Chrome's own protocol these tests use, since the types name none of its methods. */
interface Protocol {
	send(method: "Input.dispatchMouseEvent", params: Record<string, string | number>): Promise<void>;
	send(
		method: "Emulation.setEmulatedMedia",
		params: { features: Array<MediaFeature> },
	): Promise<void>;
}
const protocol = () => cdp() as Protocol;

/** Sets what `@media` sees, or puts it back when called with nothing. */
export const emulate = (...features: Array<MediaFeature>) =>
	protocol().send("Emulation.setEmulatedMedia", { features });

/** Moves the mouse in the page's corner, which gets a browser that has stopped drawing to draw again. */
export const stir = () =>
	protocol().send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 0 });

/** Vitest scales the page it runs in to fit its window, so a point in the page needs the same scale. */
function onScreen({ x, y }: Point): Point {
	const frame = window.frameElement?.getBoundingClientRect();
	if (!frame) {
		return { x, y };
	}
	const scale = frame.width / window.innerWidth;
	return { x: frame.left + x * scale, y: frame.top + y * scale };
}

const mouse = (type: string, at: Point, buttons: number) =>
	protocol().send("Input.dispatchMouseEvent", {
		type,
		...onScreen(at),
		button: "left",
		buttons,
		clickCount: 1,
	});

/** Presses at the first point, moves through the others and lets go at the last. */
export async function drag(from: Point, ...rest: Array<Point>): Promise<void> {
	await mouse("mousePressed", from, 1);
	for (const point of rest) {
		await mouse("mouseMoved", point, 1);
	}
	await mouse("mouseReleased", rest.at(-1) ?? from, 0);
}

export const press = (at: Point) => drag(at);

/** The point that's `x` and `y` of the way across an element, from its left and its top. */
export function at(element: Element, x: number, y = 0.5): Point {
	const box = element.getBoundingClientRect();
	return { x: box.left + box.width * x, y: box.top + box.height * y };
}
