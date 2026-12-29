import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, beforeEach, expect } from "vitest";

/** What the Chat Message's cases read from the page and do in it. */

export type Page = Pick<View, "container">;

/** For a test with a click, a key or a message to hear, which Astro has none of. */
export const interactive = { requires: ["interactivity"] } as const;
/** Longer than a message waits for a region that was just added. */
export const SETTLED = 200;

export const pause = (ms: number) =>
	new Promise<void>((resolve) => {
		setTimeout(resolve, ms);
	});

export const messages = (view: Page) => [
	...view.container.querySelectorAll<HTMLElement>("article"),
];
/** One of a message's own parts, or `null`. */
export const part = (message: HTMLElement, name: string) =>
	message.querySelector<HTMLElement>(`[data-slot="${name}"]`);
/** The names of a message's own parts that aren't hidden, in the order they're read. */
export const parts = (message: HTMLElement) =>
	[...message.querySelectorAll<HTMLElement>("[data-slot]")].flatMap((element) =>
		element.closest("[hidden]") ||
		element.parentElement?.closest('[data-slot="avatar"], [data-slot="actions"]')
			? []
			: [element.dataset.slot],
	);
export const find = (view: Page, selector: string) =>
	view.container.querySelector(selector) as HTMLElement;
export const nameOf = (element: Element | null) =>
	element?.getAttribute("aria-label") ?? element?.textContent.trim();
export const button = (view: Page, name: string) =>
	[...view.container.querySelectorAll("button")].find(
		(element) => nameOf(element) === name,
	) as HTMLButtonElement;
/** The buttons in the messages' actions, and none in a menu one of them opens. */
export const actions = (view: Page) =>
	[...view.container.querySelectorAll<HTMLElement>('[data-slot="actions"] button')].filter(
		(element) => !element.closest('[role="menu"]'),
	);

/**
 * Every message the page's live region is given in each test of a spec file. The region leaves with
 * the last component that uses it, and takes its messages along, so they're noted as they arrive.
 */
export function useHeard() {
	let heard: Array<string> = [];
	const listener = new MutationObserver((changes) => {
		for (const { target, addedNodes } of changes) {
			if ((target as Element).matches("[data-inkline-announcer]")) {
				heard.push(...[...addedNodes].map((message) => message.textContent ?? ""));
			}
		}
	});
	beforeEach(() => {
		heard = [];
		listener.observe(document.body, { childList: true, subtree: true });
	});
	afterEach(async () => {
		await pause(SETTLED);
		listener.disconnect();
	});
	return () => heard;
}

/**
 * Gives each test of a spec file the recipe's stylesheet, which the test page leaves out. Spec files
 * share a page, so it goes with the last test.
 */
export function useRecipes() {
	let sheet: Element | null = null;
	beforeAll(async () => {
		await import("virtual:styleframe.css");
		sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
		expect(sheet).not.toBeNull();
	});
	afterAll(() => sheet?.remove());
}
