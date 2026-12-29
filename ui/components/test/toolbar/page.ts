import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, beforeEach, expect, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

/** What the Toolbar's cases read from the page and do in it. */

type Page = Pick<View, "container">;

/** Each menu, list and popover that opened, even one that closed again. */
export const opened: Array<string> = [];
const count = (event: Event) => {
	if ((event as ToggleEvent).newState === "open") {
		opened.push((event.target as HTMLElement).getAttribute("role") ?? "popover");
	}
};

/** Resizes the page, and waits until it's laid out at that width. */
export async function resize(width: number) {
	await page.viewport(width, 800);
	await vi.waitFor(() => expect(window.innerWidth).toBe(width));
}

/**
 * Gives each test of a spec file the recipe's stylesheet, which the test page leaves out. Spec files share
 * a page, so it goes with the last test, and the page's own size comes back after each one.
 */
export function useToolbarPage() {
	let sheet: Element | null = null;
	const { innerWidth } = window;
	beforeAll(async () => {
		await import("virtual:styleframe.css");
		sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
		expect(sheet).not.toBeNull();
		document.addEventListener("beforetoggle", count, true);
	});
	beforeEach(() => {
		opened.length = 0;
	});
	afterEach(async () => {
		if (window.innerWidth !== innerWidth) {
			await resize(innerWidth);
		}
	});
	afterAll(() => {
		sheet?.remove();
		document.removeEventListener("beforetoggle", count, true);
	});
}

export const barOf = (view: Page) =>
	view.container.querySelector('[role="toolbar"], [role="group"][data-orientation]') as HTMLElement;
/** The bar, once its keys work. */
export async function ready(view: Page) {
	await expect.poll(() => view.container.querySelector('[role="toolbar"]')).not.toBeNull();
	return barOf(view);
}

/** What has focus, by its name. */
export function at() {
	const { activeElement } = document;
	if (!activeElement || activeElement === document.body) {
		return "nothing";
	}
	return (
		activeElement.getAttribute("aria-label") ??
		(activeElement.closest("label") ?? activeElement).textContent.replaceAll(/\s+/g, " ").trim()
	);
}

export async function press(key: string) {
	await userEvent.keyboard(key === " " ? " " : `{${key}}`);
	return at();
}
export const tabBack = () => press("Shift>}{Tab}{/Shift");
/** Presses a key a number of times, and says where focus was after each one. */
export async function pressEach(key: string, times: number) {
	const seen: Array<string> = [];
	for (let time = 0; time < times; time += 1) {
		seen.push(await press(key));
	}
	return seen;
}

/** Presses one of the case's own buttons, which moves no focus. */
export const act = (view: Page, name: string) =>
	(view.container.querySelector(`[data-test="${name}"]`) as HTMLElement).click();
/** Moves focus to one of the case's own buttons. */
export const focusOn = (view: Page, name: string) =>
	(view.container.querySelector(`[data-test="${name}"]`) as HTMLElement).focus();
/** Hides one of the case's own elements with `hidden`, or shows it again. */
export function hide(view: Page, name: string, isHidden = true) {
	(view.container.querySelector(`[data-test="${name}"]`) as HTMLElement).hidden = isHidden;
}
