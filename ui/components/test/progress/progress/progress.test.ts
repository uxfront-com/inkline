import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, beforeAll, expect } from "vitest";

import ProgressCase from "./ProgressCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles. Spec files share a page, so the stylesheet leaves with the last test.
let sheet: HTMLStyleElement | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

type Page = Pick<View, "container">;
const bars = (view: Page) => [...view.container.querySelectorAll<HTMLElement>(".progress")];
const bar = (view: Page) => bars(view)[0]!;
const fillOf = (root: HTMLElement) => root.querySelector<HTMLElement>('[data-slot="indicator"]')!;
const box = (element: HTMLElement) => element.getBoundingClientRect();
/** The text of the stylesheet's first rule for a selector, among those that mention `text`. */
const rule = (selector: string, text = "") =>
	[...sheet!.sheet!.cssRules]
		.filter((each) => "selectorText" in each && each.selectorText === selector)
		.map((each) => each.cssText)
		.find((css) => css.includes(text));
const UNKNOWN_FILL = '.progress[data-indeterminate] .progress-bar[data-slot="indicator"]';

describeTargets("progress/progress", () => {
	it("progress/deterministic-dom: renders the same on every target", async () => {
		for (const scenario of ["known", "unknown", "restyled", "sizes", "colors", "directions"]) {
			const view = await mountScenario(ProgressCase, scenario);
			await view.expectParity(scenario);
			expect(bar(view).classList.contains("progress")).toBe(true);
			await view.unmount();
		}
	});

	it("progress/accessible-name: exposes its name and passes axe, with a value and without one", async () => {
		for (const scenario of ["known", "unknown"]) {
			const view = await mountScenario(ProgressCase, scenario);
			await expect
				.element(view.getByRole("progressbar", { name: "Uploading files" }))
				.toBeInTheDocument();
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("progress/data-attributes: is primary and md by default, on the root", async () => {
		const view = await mountScenario(ProgressCase, "known");
		expect(bar(view).dataset["color"]).toBe("primary");
		expect(bar(view).dataset["size"]).toBe("md");
		expect(fillOf(bar(view)).classList.contains("progress-bar")).toBe(true);
	});

	it("progress/root-attributes: keeps the page's class and id beside the recipe's", async () => {
		const view = await mountScenario(ProgressCase, "restyled");
		expect(bar(view).id).toBe("mine");
		expect(bar(view).classList.contains("extra")).toBe(true);
		expect(bar(view).getAttribute("role")).toBe("progressbar");
	});

	it("progress/fills-container: is as wide as its container, and its size sets its height", async () => {
		const view = await mountScenario(ProgressCase, "sizes");
		expect(bars(view).map((each) => box(each).width)).toEqual([200, 200, 200, 200, 200]);
		expect(bars(view).map((each) => box(each).height)).toEqual([4, 6, 8, 12, 16]);
	});

	it("progress/value: draws the fill as wide as the value", async () => {
		const view = await mountScenario(ProgressCase, "known");
		expect(box(fillOf(bar(view))).width).toBeCloseTo(90, 0);
		expect(box(fillOf(bar(view))).left).toBeCloseTo(box(bar(view)).left, 0);
	});

	it("progress/contrast: draws each of the nine colors in a shade of its own", async () => {
		const view = await mountScenario(ProgressCase, "colors");
		const shades = bars(view).map((each) => getComputedStyle(fillOf(each)).backgroundColor);
		expect(new Set(shades).size).toBe(9);
	});

	it(
		"progress/becomes-known: the same bar stops moving once a value arrives",
		interactive,
		async () => {
			// `undefined` rather than left out: the harness's Svelte props miss a key that's added later.
			const view = await mount(ProgressCase, { props: { value: undefined } });
			const root = bar(view);
			const movement = () => getComputedStyle(fillOf(root)).animationName;
			expect(movement()).toBe("progress-fade");
			await view.rerender({ value: 45 });
			await view.expectParity("becomes-known");
			// Qwik draws a slotted fill anew, so only the bar itself is the same element everywhere.
			expect(bar(view)).toBe(root);
			expect(movement()).toBe("none");
			expect(box(fillOf(root)).width).toBeCloseTo(90, 0);
		},
	);

	it("progress/unknown-look: an unknown length is half as wide as the track, and travels along it", () => {
		// The test browser asks for reduced motion, so this reads the rules that apply without it.
		expect(rule(UNKNOWN_FILL)).toMatch(/^[^@]*width: 50%/);
		expect(rule(`:where(${UNKNOWN_FILL})`)).toMatch(/progress-carousel/);
	});

	it("progress/reduced-motion: an unknown length fills the track and fades for as long as it takes", async () => {
		const view = await mountScenario(ProgressCase, "unknown");
		const fill = fillOf(bar(view));
		expect(box(fill).width).toBeCloseTo(box(bar(view)).width, 0);
		expect(getComputedStyle(fill).animationName).toBe("progress-fade");
		// The test page stops every animation, so this reads the rule that keeps the fade going. It
		// needs the `data-slot`, so a fill of the page's own, which has no fade, can stop.
		const loop = rule(
			':where(.progress[data-indeterminate]) .progress-bar:where([data-slot="indicator"])',
			"prefers-reduced-motion",
		);
		expect(loop).toMatch(/animation-duration: 1\.6s !important/);
		expect(loop).toMatch(/animation-iteration-count: infinite !important/);
	});

	it("progress/reduced-motion: the stylesheet shows a new value at once", () => {
		// The test page has no transitions either.
		expect(rule(".progress .progress-bar", "prefers-reduced-motion")).toMatch(
			/transition-duration: 0s/,
		);
	});

	it("progress/mirrors-in-rtl: the fill starts from the right, and every movement mirrors in the closest dir", async () => {
		const view = await mountScenario(ProgressCase, "directions");
		const [known, unknown, nested] = bars(view);
		expect(box(fillOf(known!)).right).toBeCloseTo(box(known!).right, 0);

		// The test page stops every animation, so the fill gets each movement by hand. Every keyframe is
		// at one of these steps, and the last is just short of the end.
		const offsets = (root: HTMLElement, movement: string) => {
			const fill = fillOf(root);
			fill.style.animationName = movement;
			fill.style.setProperty("animation-duration", "1s", "important");
			const [animation] = fill.getAnimations();
			animation!.pause();
			return [0, 250, 500, 750, 999].map((time) => {
				animation!.currentTime = time;
				return new DOMMatrix(getComputedStyle(fill).transform).e;
			});
		};
		for (const movement of ["carousel", "carousel-inverse", "swing", "elastic"]) {
			const leftToRight = offsets(nested!, `progress-${movement}`);
			const rightToLeft = offsets(unknown!, `progress-${movement}`);
			expect(Math.abs(leftToRight[0]!), movement).toBeGreaterThan(100);
			for (const [step, offset] of leftToRight.entries()) {
				expect(rightToLeft[step], `${movement}, step ${step}`).toBeCloseTo(-offset, 1);
			}
		}
	});

	it("progress/forced-colors: the stylesheet outlines the track and fills the bar in system colors", () => {
		// The test browser has no forced colors, so this reads the rules it would apply.
		expect(rule(".progress", "forced-colors")).toMatch(
			/outline: canvastext solid 1px|outline: 1px solid canvastext/i,
		);
		expect(rule(".progress .progress-bar", "forced-colors")).toMatch(
			/background: highlight !important/i,
		);
	});
});
