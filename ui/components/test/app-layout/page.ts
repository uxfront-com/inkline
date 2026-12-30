import { currentTarget } from "@unframework.dev/testing";
import { expect } from "vitest";
import { cdp, userEvent } from "vitest/browser";

import { find, frames, nameOf, shows, stops } from "../navbar/page";

/** What the App Layout's cases read from the page and do in it. The page itself is the Navbar's. */

export {
	fillPage,
	find,
	findAll,
	frames,
	interactive,
	nameOf,
	PHONE,
	resize,
	SCREEN,
	scripted,
	SHORT,
	shows,
	stops,
	useNavbarPage as useAppLayoutPage,
	withTouch,
} from "../navbar/page";

/** A desktop's width, which the standard's checks name. */
export const DESKTOP = { width: 1280, height: 700 };
/** Where the frame is one column, and where nothing stays under. */
export const ONE_COLUMN = 768;
export const TALL = 480;

export const frame = (of: ParentNode = document) => find("[data-scroll]", of);
/** One part of a frame. */
export const slot = (name: string, of = frame()) => find(`:scope > [data-slot="${name}"]`, of);
export const hasSlot = (name: string, of = frame()) =>
	of.querySelector(`:scope > [data-slot="${name}"]`) !== null;
export const slots = (of = frame()) =>
	[...of.children].map((child) => (child as HTMLElement).dataset.slot);
export const main = (of = frame()) => slot("main", of);
export const skipLink = (of = frame()) => slot("skip-link", of) as HTMLAnchorElement;
export const focused = () => document.activeElement as HTMLElement;
export const box = (element: Element) => element.getBoundingClientRect();
export const press = async (keys: string) => {
	await userEvent.keyboard(keys);
	await frames();
};

/** Angular puts a host element with no box around a component, so its markup has one more level. */
export const hosts = () => currentTarget() === "angular";

/**
 * The middle of the first line of `element`. A link that wraps has a box around both of its lines, whose
 * middle can be on other text.
 */
function middle(element: Element) {
	const { left, top, width, height } = element.getClientRects()[0] ?? box(element);
	return { x: left + width / 2, y: top + height / 2 };
}

/** Whether `element` is the top thing at its middle, so no part that stays is over it. */
export function uncovered(element: Element): boolean {
	const { x, y } = middle(element);
	return element.contains(document.elementFromPoint(x, y));
}

// The browser's debugging protocol makes a real touch. It counts from the outer page's corner, and
// the test page is in a frame, which can be scaled.
export async function tap(element: HTMLElement) {
	element.scrollIntoView({ block: "nearest" });
	// The browser finds what a finger is on in the last frame it drew.
	await frames();
	expect(uncovered(element), `${nameOf(element)} is under the finger`).toBe(true);
	const { x, y } = middle(element);
	const outer = window.frameElement as HTMLElement | null;
	const edges = outer?.getBoundingClientRect();
	const scale = outer && edges ? edges.width / outer.offsetWidth : 1;
	const point = { x: (edges?.left ?? 0) + x * scale, y: (edges?.top ?? 0) + y * scale };
	await cdp().send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
	await cdp().send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
	await frames();
}

/**
 * Uses the skip link. A script follows it on the targets that run one. On Astro, and in a copy of the
 * markup, the browser does: the test page stops a link from going anywhere, so this sets the address
 * the link has, which is what following it does.
 */
export async function skip(of = frame(), script = true) {
	skipLink(of).focus();
	await frames();
	if (script) {
		await press("{Enter}");
		return;
	}
	location.hash = new URL(skipLink(of).href).hash;
	await frames();
}

/** `Tab` from the top of `of`, through everything it reaches there. */
export async function tabThrough(of: HTMLElement = frame()): Promise<Array<HTMLElement>> {
	const all = stops(of);
	const seen: Array<HTMLElement> = [];
	all[0]?.focus();
	for (let step = 0; step < all.length; step++) {
		seen.push(focused());
		await press("{Tab}");
		if (!of.contains(focused())) {
			break;
		}
	}
	return seen;
}

/** Nothing scrolls sideways, and every part of the frame is inside a screen `width` wide. */
export function fits(of: HTMLElement, width: number, what: string) {
	expect(document.documentElement.scrollWidth, what).toBeLessThanOrEqual(width);
	for (const part of of.children) {
		if (!shows(part) || (part as HTMLElement).dataset.slot === "skip-link") {
			continue;
		}
		expect(box(part).left, what).toBeGreaterThanOrEqual(0);
		expect(box(part).right, what).toBeLessThanOrEqual(width);
	}
}
