import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, beforeAll, expect } from "vitest";
import { userEvent } from "vitest/browser";

import AccordionCase from "./AccordionCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipe draws the dividers, the icon and the height. Spec
// files share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

type Page = Pick<View, "container">;
const root = (view: Page) => view.container.querySelector<HTMLElement>(".accordion")!;
const look = (view: Page) => [
	root(view).getAttribute("data-color"),
	root(view).getAttribute("data-size"),
];
const items = (view: Page) => [
	...view.container.querySelectorAll<HTMLDetailsElement>("details.accordion-item"),
];
const header = (view: Page, index = 0) => items(view)[index]!.querySelector("summary")!;
const slot = (view: Page, name: string, index = 0) =>
	items(view)[index]!.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
const divider = (details: Element) => {
	const { borderBottomWidth, borderBottomColor } = getComputedStyle(details);
	return borderBottomWidth !== "0px" && borderBottomColor !== "rgba(0, 0, 0, 0)";
};

describeTargets("accordion/accordion", () => {
	it("renders the same on every target", async () => {
		for (const scenario of ["default", "open", "group", "alone", "options"]) {
			const view = await mountScenario(AccordionCase, scenario);
			await view.expectParity(scenario);
			expect(items(view).length).toBeGreaterThan(0);
			await view.unmount();
		}
	});

	it("accordion/data-attributes marks the Accordion with its color and size, for the recipe", async () => {
		const view = await mountScenario(AccordionCase, "default");
		expect(look(view)).toEqual(["neutral", "md"]);
		expect(root(view).classList.contains("wide")).toBe(true);
		await view.unmount();
		const options = await mountScenario(AccordionCase, "options");
		expect(look(options)).toEqual(["dark", "lg"]);
	});

	it("draws a divider under each section but the last", async () => {
		const view = await mountScenario(AccordionCase, "default");
		expect(items(view).map(divider)).toEqual([true, true, false]);
		await view.unmount();
		const alone = await mountScenario(AccordionCase, "alone");
		expect(items(alone).map(divider)).toEqual([false]);
	});

	it("accordion/state-icon points the icon down while a section is closed, and up while it's open", async () => {
		const view = await mountScenario(AccordionCase, "default");
		expect(getComputedStyle(slot(view, "icon")).rotate).toBe("none");
		await userEvent.click(header(view));
		await expect.poll(() => getComputedStyle(slot(view, "icon")).rotate).toBe("180deg");
		expect(getComputedStyle(slot(view, "icon", 1)).rotate).toBe("none");
	});

	it("accordion/whole-header opens from either end of a header, which is as tall as a finger needs", async () => {
		const view = await mountScenario(AccordionCase, "default");
		const { width, height } = header(view).getBoundingClientRect();
		expect(height).toBeGreaterThanOrEqual(44);
		expect(width).toBe(items(view)[0]!.getBoundingClientRect().width);
		await userEvent.click(header(view), { position: { x: 2, y: 2 } });
		await expect.poll(() => items(view)[0]!.open).toBe(true);
		await userEvent.click(header(view), { position: { x: width - 3, y: height - 3 } });
		await expect.poll(() => items(view)[0]!.open).toBe(false);
	});

	it("accordion/hides-closed takes a closed section's link out of focus and of the accessibility tree", async () => {
		const view = await mountScenario(AccordionCase, "default");
		const found = () => view.getByRole("link", { name: "Track your order" }).elements().length;
		expect(found()).toBe(0);
		expect(slot(view, "content").getBoundingClientRect().height).toBe(0);
		header(view).focus();
		await userEvent.tab();
		expect(document.activeElement).toBe(header(view, 1));
		await userEvent.click(header(view));
		await expect.poll(found).toBe(1);
		header(view).focus();
		await userEvent.tab();
		expect(document.activeElement).toBe(slot(view, "body").querySelector("a"));
	});

	it("passes axe with a section open and one closed", async () => {
		for (const scenario of ["open", "options"]) {
			const view = await mountScenario(AccordionCase, scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it(
		"accordion/header-in-view keeps the pressed header on screen when the section above it closes",
		interactive,
		async () => {
			const view = await mountScenario(AccordionCase, "group");
			await expect.poll(() => items(view).map(({ open }) => open)).toEqual([true, false]);
			header(view, 1).scrollIntoView({ block: "start" });
			await userEvent.click(header(view, 1));
			await expect.poll(() => items(view).map(({ open }) => open)).toEqual([false, true]);
			await expect
				.poll(() => header(view, 1).getBoundingClientRect().top)
				.toBeGreaterThanOrEqual(0);
			expect(header(view, 1).getBoundingClientRect().bottom).toBeLessThanOrEqual(innerHeight);
		},
	);
});
