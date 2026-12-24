import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, beforeAll, expect } from "vitest";

import SkeletonCase from "./SkeletonCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles. Spec files share a page, so the stylesheets leave with the last test.
let sheet: HTMLStyleElement | null = null;
const page = document.createElement("style");
page.textContent = ".page-avatar { width: 64px; } .page-photo { width: 120px; height: 80px; }";
beforeAll(async () => {
	// Before the recipe's own, so only specificity can make these win.
	document.head.prepend(page);
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => {
	sheet?.remove();
	page.remove();
});

type Page = Pick<View, "container">;
const skeletons = (view: Page) => [...view.container.querySelectorAll<HTMLElement>(".skeleton")];
const skeleton = (view: Page) => skeletons(view)[0]!;
const lines = (view: Page) => [
	...skeleton(view).querySelectorAll<HTMLElement>('[data-slot="line"]'),
];
const box = (element: HTMLElement) => element.getBoundingClientRect();
/** The text of the stylesheet's first rule for a selector, among those that mention `text`. */
const rule = (selector: string, text = "") =>
	[...sheet!.sheet!.cssRules]
		.filter((each) => "selectorText" in each && each.selectorText === selector)
		.map((each) => each.cssText)
		.find((css) => css.includes(text));

describeTargets("skeleton/skeleton", () => {
	it("skeleton/deterministic-dom: renders the same on every target", async () => {
		for (const [scenario, drawn] of [
			["line", 1],
			["lines", 1],
			["circle", 1],
			["block", 1],
			["filled", 1],
			["sized", 2],
			["directions", 1],
			["swap", 2],
			["swapped", 0],
		] as const) {
			const view = await mountScenario(SkeletonCase, scenario);
			await view.expectParity(scenario);
			expect(skeletons(view), scenario).toHaveLength(drawn);
			await view.unmount();
		}
	});

	it("skeleton/visible-fill: paints the bars, and not the root or the lines around them", async () => {
		const view = await mountScenario(SkeletonCase, "lines");
		const color = getComputedStyle(skeleton(view)).backgroundColor;
		expect(color).not.toBe("rgba(0, 0, 0, 0)");
		expect(getComputedStyle(skeleton(view)).backgroundClip).toBe("text");
		for (const line of lines(view)) {
			expect(getComputedStyle(line).backgroundClip).toBe("text");
			const bar = getComputedStyle(line, "::after");
			expect(bar.backgroundColor).toBe(color);
			expect(bar.backgroundClip).toBe("border-box");
			expect(Number.parseFloat(bar.height)).toBeCloseTo(
				Number.parseFloat(getComputedStyle(line).fontSize) * 0.75,
				1,
			);
		}
	});

	it(
		"skeleton/no-shift: nothing below moves when the text takes its place, at two font sizes",
		interactive,
		async () => {
			const view = await mount(SkeletonCase, { props: { scenario: "swap", loading: true } });
			const top = () => box(view.container.querySelector<HTMLElement>("[data-below]")!).top;
			const before = top();
			expect(skeletons(view)).toHaveLength(2);
			await view.rerender({ scenario: "swap", loading: false });
			await view.expectParity("arrives");
			expect(skeletons(view)).toHaveLength(0);
			expect(top()).toBe(before);
		},
	);

	it("skeleton/last-line: ends the last of several lines early, and never a line on its own", async () => {
		const several = await mountScenario(SkeletonCase, "lines");
		const widths = lines(several).map((line) => box(line).width);
		expect(widths[0]).toBe(200);
		expect(widths[1]).toBe(200);
		expect(widths[2]).toBeCloseTo(120, 0);
		await several.unmount();
		const one = await mountScenario(SkeletonCase, "line");
		expect(lines(one).map((line) => box(line).width)).toEqual([200]);
	});

	it("skeleton/mirrors-in-rtl: the short last line starts from the right", async () => {
		const view = await mountScenario(SkeletonCase, "directions");
		const last = box(lines(view).at(-1)!);
		expect(last.width).toBeCloseTo(120, 0);
		expect(last.right).toBeCloseTo(box(skeleton(view)).right, 0);
	});

	it("skeleton/block-fills: a block with no class is as wide and as tall as its container", async () => {
		const view = await mountScenario(SkeletonCase, "filled");
		expect([box(skeleton(view)).width, box(skeleton(view)).height]).toEqual([200, 90]);
	});

	it("skeleton/sized-by-class: a class of the page's own sets the size of a circle or a block", async () => {
		const plain = await mountScenario(SkeletonCase, "circle");
		expect([box(skeleton(plain)).width, box(skeleton(plain)).height]).toEqual([40, 40]);
		await plain.unmount();
		const sized = await mountScenario(SkeletonCase, "sized");
		expect(skeletons(sized).map((each) => [box(each).width, box(each).height])).toEqual([
			[64, 64],
			[120, 80],
		]);
	});

	it("skeleton/pulse-ends: pulses twice, for 4 seconds in all", async () => {
		// The test page shortens every animation, so this reads the utility classes the recipe gives it.
		const view = await mountScenario(SkeletonCase, "line");
		const declared = (property: string) =>
			[...sheet!.sheet!.cssRules]
				.filter((each): each is CSSStyleRule => "selectorText" in each)
				.filter((each) => each.selectorText.startsWith("._"))
				.filter((each) => skeleton(view).matches(each.selectorText))
				.map((each) => each.style.getPropertyValue(property))
				.find((value) => value !== "");
		expect(declared("animation-duration")).toBe("2s");
		expect(declared("animation-iteration-count")).toBe("2");
	});

	it("skeleton/reduced-motion, skeleton/more-contrast: the stylesheet stops the pulse", () => {
		for (const preference of ["prefers-reduced-motion: reduce", "prefers-contrast: more"]) {
			const css = rule(".skeleton.skeleton.skeleton", preference)!;
			expect(css.slice(css.indexOf(preference))).toMatch(/^[^}]*animation-name: none/);
		}
	});

	it("skeleton/forced-colors: the stylesheet fills the shapes with a system color", () => {
		// The test browser has no forced colors, so this reads the rule it would apply.
		expect(rule(".skeleton.skeleton.skeleton", "forced-colors")).toMatch(
			/background-color: graytext/i,
		);
	});
});
