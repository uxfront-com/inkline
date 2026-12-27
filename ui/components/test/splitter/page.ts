import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect, vi } from "vitest";
import { cdp, page } from "vitest/browser";

import { at } from "../slider/pointer";

import "./case.css";

/** What the Splitter's cases read from the page and do in it. */

export type Page = Pick<View, "container">;
export type Orientation = "horizontal" | "vertical";

/** The side of the square people need to press, with a mouse and with a finger. */
export const FINE = 24;
export const COARSE = 44;

interface Point {
	x: number;
	y: number;
}

/** Chrome's own protocol makes a real touch, which the types here name no method of. */
interface Protocol {
	send(method: "Emulation.setTouchEmulationEnabled", params: { enabled: boolean }): Promise<void>;
	send(
		method: "Input.dispatchTouchEvent",
		params: { type: string; touchPoints: Array<Point> },
	): Promise<void>;
	send(
		method: "Input.dispatchKeyEvent",
		params: {
			type: string;
			key: string;
			code: string;
			windowsVirtualKeyCode: number;
			autoRepeat?: boolean;
		},
	): Promise<void>;
}
const protocol = () => cdp() as Protocol;

/** A phone's touch screen, or a mouse again. */
export async function touchScreen(enabled: boolean) {
	await protocol().send("Emulation.setTouchEmulationEnabled", { enabled });
	await vi.waitFor(() => expect(matchMedia("(any-pointer: coarse)").matches).toBe(enabled));
}

/**
 * Gives each test of a spec file the recipe's stylesheet, which the test page leaves out. Spec files share
 * a page, so it goes with the last test, and the page's own size and pointer come back after each one.
 */
export function useSplitterPage() {
	let sheet: Element | null = null;
	const { innerWidth, innerHeight } = window;
	beforeAll(async () => {
		await import("virtual:styleframe.css");
		sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
		expect(sheet).not.toBeNull();
	});
	afterEach(async () => {
		document.documentElement.style.fontSize = "";
		if (matchMedia("(any-pointer: coarse)").matches) {
			await touchScreen(false);
		}
		if (window.innerWidth !== innerWidth) {
			await page.viewport(innerWidth, innerHeight);
		}
	});
	afterAll(() => sheet?.remove());
}

/** Gives the case this much room, since the test page shrinks it to fit. */
export function widen(view: Page, width: number) {
	view.container.style.display = "block";
	view.container.style.width = `${width}px`;
}

/** Starts the Splitter on a whole pixel, or two parts would share the one their edge is in. */
export function align(root: HTMLElement) {
	const { top } = root.getBoundingClientRect();
	root.style.marginTop = `${Math.ceil(top) - top}px`;
}

export const rootOf = (view: Page, index = 0) =>
	[...view.container.querySelectorAll('[data-orientation]:has(> [data-slot="panels"])')][
		index
	] as HTMLElement;
/** A part of one Splitter, and never of one inside it. */
export const part = <T extends HTMLElement = HTMLElement>(root: HTMLElement, name: string) => {
	const panels = root.querySelector(':scope > [data-slot="panels"]') as HTMLElement;
	return (
		name === "panels"
			? panels
			: panels.querySelector(
					`:scope > [data-slot="${name}"], :scope > [data-slot="handle"] > [data-slot="${name}"]`,
				)
	) as T;
};
export const inputOf = (root: HTMLElement) => part<HTMLInputElement>(root, "control");
/** The start panel's share, from what lays the panels out. */
export const share = (root: HTMLElement) =>
	Number(root.style.getPropertyValue("--splitter--start"));
/** What people hear. */
export const said = (root: HTMLElement) => inputOf(root).getAttribute("aria-valuetext");
export const hasButtons = (root: HTMLElement) => part(root, "increase") !== null;

/** How long the start panel is, as a share of the room, from its box in the page. */
export function seen(root: HTMLElement) {
	const side = root.dataset.orientation === "vertical" ? "height" : "width";
	const long = (name: string) => part(root, name).getBoundingClientRect()[side];
	return Math.round((long("start") / (long("panels") - long("handle"))) * 100);
}

/** Moves the pointer this far in percent of the room, from the middle of the grip. */
export function along<Percents extends Array<number>>(root: HTMLElement, ...percents: Percents) {
	const from = at(part(root, "grip"), 0.5);
	const vertical = root.dataset.orientation === "vertical";
	const side = vertical ? "height" : "width";
	const room =
		part(root, "panels").getBoundingClientRect()[side] -
		part(root, "handle").getBoundingClientRect()[side];
	return [
		from,
		...percents.map((percent) => ({
			x: from.x + (vertical ? 0 : (room * percent) / 100),
			y: from.y + (vertical ? (room * percent) / 100 : 0),
		})),
	] as [Point, ...{ [Index in keyof Percents]: Point }];
}

/** Puts a finger on the first point, moves it through the others and lifts it at the last. */
export async function touch(...points: ReadonlyArray<Point>) {
	const frame = window.frameElement?.getBoundingClientRect();
	const scale = frame ? frame.width / window.innerWidth : 1;
	const send = (type: string, touchPoints: Array<Point>) =>
		protocol().send("Input.dispatchTouchEvent", { type, touchPoints });
	for (const [index, { x, y }] of points.entries()) {
		await send(index ? "touchMove" : "touchStart", [
			{ x: (frame?.left ?? 0) + x * scale, y: (frame?.top ?? 0) + y * scale },
		]);
	}
	await send("touchEnd", []);
}

/** The whole square takes a press, its corners included, and none of it passes the Splitter's edge. */
export function expectPressable(root: HTMLElement, name: string, size: number) {
	const element = part(root, name);
	const box = element.getBoundingClientRect();
	const edge = root.getBoundingClientRect();
	expect(Math.min(box.width, box.height), name).toBeGreaterThanOrEqual(size - 0.01);
	expect(box.left, name).toBeGreaterThanOrEqual(edge.left - 0.5);
	expect(box.right, name).toBeLessThanOrEqual(edge.right + 0.5);
	expect(box.top, name).toBeGreaterThanOrEqual(edge.top - 0.5);
	expect(box.bottom, name).toBeLessThanOrEqual(edge.bottom + 0.5);
	// The browser looks for a hit by whole pixels, so these are the first and the last one in the box.
	for (const x of [Math.ceil(box.left), Math.ceil(box.right) - 1]) {
		for (const y of [Math.ceil(box.top), Math.ceil(box.bottom) - 1]) {
			const hit = document.elementFromPoint(x, y);
			expect(element.contains(hit), `${name} at ${x}, ${y}`).toBe(true);
		}
	}
}

const ARROW_LEFT = { key: "ArrowLeft", code: "ArrowLeft", windowsVirtualKeyCode: 37 };
/** Holds the left arrow down while it repeats this many times, as often as a keyboard does. */
export async function holdLeft(repeats: number) {
	for (let time = 0; time <= repeats; time += 1) {
		await protocol().send("Input.dispatchKeyEvent", {
			type: "rawKeyDown",
			...ARROW_LEFT,
			autoRepeat: time > 0,
		});
		await new Promise((resolve) => {
			setTimeout(resolve, 30);
		});
	}
	await protocol().send("Input.dispatchKeyEvent", { type: "keyUp", ...ARROW_LEFT });
}
