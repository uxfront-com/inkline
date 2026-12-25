import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, beforeEach, expect } from "vitest";

import { emulate } from "../slider/pointer";

import "./case.css";

declare global {
	interface Window {
		/** Finds text the way the browser's find in page does. TypeScript's library leaves it out. */
		find(text: string): boolean;
	}
}

/** What the Carousel's cases read from the page and do in it. */

export type Page = Pick<View, "container">;

export const pause = (ms: number) =>
	new Promise<void>((resolve) => {
		setTimeout(resolve, ms);
	});
/** Longer than a smooth scroll takes, with the pause that ends it and an announcement's wait. */
export const RESTED = 900;

const MOTION = "prefers-reduced-motion";
export const reduceMotion = (reduce: boolean) =>
	emulate({ name: MOTION, value: reduce ? "reduce" : "no-preference" });

/**
 * Gives each test of a spec file the recipe's stylesheet, which the test page leaves out, and a list that
 * slides, since the test page asks for reduced motion. Spec files share a page, so both go with the last
 * test. It also notes every message the page's live region is given.
 */
export function useCarouselPage() {
	const reduced = matchMedia(`(${MOTION}: reduce)`).matches;
	let sheet: Element | null = null;
	beforeAll(async () => {
		await import("virtual:styleframe.css");
		sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
		expect(sheet).not.toBeNull();
	});
	beforeEach(async () => {
		await reduceMotion(false);
		listen();
	});
	afterEach(() => {
		listener.disconnect();
		document.querySelector("[data-inkline-announcer]")?.replaceChildren();
	});
	afterAll(async () => {
		sheet?.remove();
		await reduceMotion(reduced);
	});
}

export const part = (view: Page, name: string) =>
	view.container.querySelector(`.carousel [data-slot="${name}"]`) as HTMLElement;
export const rootOf = (view: Page) => view.container.querySelector(".carousel") as HTMLElement;
export const list = (view: Page) => part(view, "list");
export const slides = (view: Page) => [...list(view).children] as Array<HTMLElement>;
export const count = (view: Page) => part(view, "count")?.textContent;
export const inSlide = (view: Page, index: number) =>
	slides(view)[index]?.querySelector("a, input, button") as HTMLElement;
export const control = (view: Page, name: string) =>
	view.container.querySelector(`[data-test="${name}"]`) as HTMLElement;
export const value = (view: Page) => control(view, "value").textContent;
export const changes = (view: Page) => control(view, "changes").textContent.trim();

/** The slides fully in view, from 1. */
export function seen(view: Page): string {
	const box = list(view).getBoundingClientRect();
	return slides(view)
		.flatMap((slide, index) => {
			const { left, right, width } = slide.getBoundingClientRect();
			return width > 0 && left >= box.left - 1 && right <= box.right + 1 ? [index + 1] : [];
		})
		.join();
}
/** The first slide in view, by what's in it. */
export const first = (view: Page) => {
	const index = Number(seen(view).split(",")[0]) - 1;
	return slides(view)[index]?.textContent.trim();
};

/** People move the list with their hand, a trackpad or the scrollbar. */
export function swipe(view: Page, slide: number) {
	const element = list(view);
	element.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
	const [start = 0, ...rest] = slides(view).map((one) => one.getBoundingClientRect().left);
	const target = [start, ...rest][slide - 1] ?? start;
	element.scrollTo({ left: target - start, behavior: "smooth" });
}

// Every message the page's live region was given in a test, noted as it arrives.
let messages: Array<string> = [];
const listener = new MutationObserver((records) => {
	for (const { target, addedNodes } of records) {
		if ((target as Element).matches("[data-inkline-announcer]")) {
			messages.push(...[...addedNodes].map((message) => message.textContent ?? ""));
		}
	}
});
export const heard = () => messages;
export function listen() {
	messages = [];
	listener.observe(document.body, { childList: true, subtree: true });
}
