import type { NotAFunction, Props, View } from "@unframework.dev/testing";
import { currentTarget, mount } from "@unframework.dev/testing";
import type {} from "@vitest/browser-playwright";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { cdp, page } from "vitest/browser";

/** What the Navbar's cases read from the page and do in it. */

export const SCREEN = { width: 1000, height: 700 };
export const PHONE = { width: 320, height: 640 };
/** A phone on its side, or a page at 400%, where a bar never stays. */
export const SHORT = { width: 320, height: 256 };
export const interactive = { requires: ["interactivity"] } as const;

/** Astro runs no script, so the browser alone opens, closes and moves focus there. */
export const scripted = () => currentTarget() !== "astro";

/** Two frames, enough for what a script or a scroll changed to be on the screen. */
export const frames = () =>
	new Promise((resolve) => {
		requestAnimationFrame(() => requestAnimationFrame(resolve));
	});

export async function resize({ width, height }: { width: number; height: number }) {
	await page.viewport(width, height);
	await expect.poll(() => [innerWidth, innerHeight]).toEqual([width, height]);
	await frames();
}

/**
 * Gives each test of a spec file the recipe's stylesheet, which the test page leaves out. Spec files
 * share a page, so it goes with the last test, and each test leaves the page as it was.
 */
export function useNavbarPage() {
	let sheet: Element | null = null;
	beforeAll(async () => {
		await import("virtual:styleframe.css");
		sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
		expect(sheet).not.toBeNull();
	});
	afterAll(() => sheet?.remove());
	afterEach(async () => {
		document.documentElement.removeAttribute("dir");
		history.replaceState(null, "", location.pathname + location.search);
		scrollTo(0, 0);
		await resize(SCREEN);
	});
}

/** Mounts it from edge to edge, as in a page, since the test page's own box grows with what's in it. */
export async function mountPage<P extends Props>(
	component: NotAFunction<unknown> | ((props: P) => unknown),
	props?: P,
): Promise<View> {
	const view = await mount(component as never, props ? ({ props } as never) : undefined);
	Object.assign(view.container.style, {
		display: "block",
		width: "auto",
		padding: "0",
		margin: "0",
	});
	document.body.style.margin = "0";
	await frames();
	return view;
}

export const find = (selector: string) => document.querySelector<HTMLElement>(selector)!;
export const findAll = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
export const bar = () => find("header");
/** One part of a bar. */
export const part = (slot: string, of = bar()) =>
	of.querySelector<HTMLElement>(`:scope > [data-slot="${slot}"]`)!;
export const searchButton = (of = bar()) => part("search-toggle", of).querySelector("button")!;
export const field = (of = bar()) => part("search", of).querySelector("input")!;
export const isOpen = (of = bar()) => part("search", of).matches(":popover-open");
export const shows = (element: Element) => element.checkVisibility({ visibilityProperty: true });
export const nameOf = (element: Element | null) =>
	element?.getAttribute("aria-label") ?? element?.textContent.trim() ?? "";
/** Everything in `of` that `Tab` reaches, in the markup's order. */
export const stops = (of: ParentNode = bar()) =>
	[
		...of.querySelectorAll<HTMLElement>(
			"a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]",
		),
	].filter(
		(element) =>
			shows(element) &&
			(element.tabIndex >= 0 || element.isContentEditable) &&
			!element.closest("[inert]"),
	);

// The browser's debugging protocol makes a real touch. It counts from the outer page's corner, and
// the test page is in a frame, which can be scaled.
export async function tap(element: HTMLElement) {
	element.scrollIntoView({ block: "nearest" });
	// The browser finds what a finger is on in the last frame it drew.
	await frames();
	const { left, top, width, height } = element.getBoundingClientRect();
	const seen = document.elementFromPoint(left + width / 2, top + height / 2);
	expect(element.contains(seen), `${nameOf(element)} is under the finger`).toBe(true);
	const frame = window.frameElement as HTMLElement | null;
	const box = frame?.getBoundingClientRect();
	const scale = frame && box ? box.width / frame.offsetWidth : 1;
	const point = {
		x: (box?.left ?? 0) + (left + width / 2) * scale,
		y: (box?.top ?? 0) + (top + height / 2) * scale,
	};
	await cdp().send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
	await cdp().send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
	await frames();
}
export async function withTouch(run: () => Promise<void>) {
	await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: true });
	try {
		await run();
	} finally {
		await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false });
	}
}
