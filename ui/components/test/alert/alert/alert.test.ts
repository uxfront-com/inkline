import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, beforeAll, expect } from "vitest";
import { userEvent } from "vitest/browser";

import AlertCase from "./AlertCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and these tests measure the recipe's. Spec files share a page, so
// the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

type Page = Pick<View, "container">;
const alert = (view: Page) => view.container.querySelector<HTMLElement>(".alert")!;
const slot = (view: Page, name: string) =>
	alert(view).querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
const TRANSPARENT = "rgba(0, 0, 0, 0)";

describeTargets("alert/alert", () => {
	it("alert/deterministic-dom renders the same on every target", async () => {
		for (const scenario of ["full", "message", "options", "labels"]) {
			const view = await mountScenario(AlertCase, scenario);
			await view.expectParity(scenario);
			expect(alert(view)).not.toBeNull();
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("alert/data-attributes marks the type and the variant in effect, and keeps a class of yours", async () => {
		const view = await mountScenario(AlertCase, "message");
		expect(alert(view).dataset).toMatchObject({ type: "info", variant: "subtle" });
		await view.unmount();
		const full = await mountScenario(AlertCase, "full");
		expect(alert(full).classList.contains("wide")).toBe(true);
	});

	it("shows a tint, a border or both, by its variant", async () => {
		const look = async (variant: "outline" | "soft" | "subtle") => {
			const view = await mount(AlertCase, { props: { variant } });
			const { backgroundColor, borderTopColor } = getComputedStyle(alert(view));
			await view.unmount();
			return { background: backgroundColor, border: borderTopColor };
		};
		const outline = await look("outline");
		const soft = await look("soft");
		const subtle = await look("subtle");
		expect(soft).toEqual({ background: subtle.background, border: TRANSPARENT });
		expect(outline.border).toBe(subtle.border);
		expect(outline.background).not.toBe(subtle.background);
		expect(outline.border).not.toBe(TRANSPARENT);
	});

	it("alert/type-said says the type without showing it", async () => {
		const view = await mountScenario(AlertCase, "full");
		const { width, height } = slot(view, "type").getBoundingClientRect();
		expect([width, height]).toEqual([1, 1]);
		await expect.element(view.locator).toHaveAriaTree(`
- text: "Error:"
- heading "Payment failed" [level=3]
- paragraph:
  - text: Your bank declined
  - link "the card":
    - /url: "#card"
  - text: .
- button "Change card"
- button "Close"
`);
	});

	it("alert/target-size gives the close button 24 × 24px, on the heading's line, in each size", async () => {
		for (const size of ["sm", "md", "lg"] as const) {
			const view = await mount(AlertCase, { props: { size } });
			const close = slot(view, "close").getBoundingClientRect();
			expect(close.width).toBeGreaterThanOrEqual(24);
			expect(close.height).toBeGreaterThanOrEqual(24);
			const middle = (box: DOMRect) => box.top + box.height / 2;
			const heading = middle(slot(view, "heading").getBoundingClientRect());
			expect(Math.abs(middle(close) - heading)).toBeLessThan(1);
			expect(Math.abs(middle(slot(view, "icon").getBoundingClientRect()) - heading)).toBeLessThan(
				1,
			);
			await view.unmount();
		}
	});

	it("leaves the close button of a Dialog and a Popover inside it alone", async () => {
		const view = await mount(AlertCase, { props: { scenario: "panels" } });
		const close = (id: string) => {
			const button = view.container.querySelector(`#${id} [data-slot="close"]`)!;
			const { translate, marginTop, marginBottom, marginLeft } = getComputedStyle(button);
			return { translate, marginTop, marginBottom, marginLeft };
		};
		for (const panel of ["dialog", "popover"]) {
			expect(close(`${panel}-inside`), panel).toEqual(close(`${panel}-outside`));
		}
	});

	it("alert/shared-vocabulary passes on announce, typeLabels and closeLabel", async () => {
		const view = await mountScenario(AlertCase, "labels");
		await expect.element(view.locator).toHaveAriaTree(`
- alert:
  - text: "خطأ:"
  - paragraph: فشل الدفع
- button "إغلاق"
`);
	});

	it("alert/reflow wraps a long word rather than overflow", async () => {
		const view = await mount(AlertCase, { props: { scenario: "narrow" } });
		expect(alert(view).getBoundingClientRect().width).toBeLessThanOrEqual(240);
		expect(alert(view).scrollWidth).toBeLessThanOrEqual(alert(view).clientWidth);
	});

	it("alert/contrast gives a link in the text its color and an underline", async () => {
		const view = await mountScenario(AlertCase, "full");
		const link = getComputedStyle(alert(view).querySelector("a")!);
		expect(link.color).toBe(getComputedStyle(slot(view, "body")).color);
		expect(link.textDecorationLine).toBe("underline");
	});

	it(
		"alert/close-button fires close once, and alert/stateless leaves it in the page",
		interactive,
		async () => {
			const view = await mountScenario(AlertCase, "full");
			await userEvent.click(view.getByRole("button", { name: "Close" }));
			await expect.poll(() => view.emitted("close")).toHaveLength(1);
			expect(alert(view)).not.toBeNull();
		},
	);
});
