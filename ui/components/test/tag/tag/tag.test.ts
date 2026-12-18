import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, beforeAll, expect } from "vitest";
import { userEvent } from "vitest/browser";

import TagCase from "./TagCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipe sizes the tag and truncates its label. Spec files
// share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

type Page = Pick<View, "container">;
const tag = (view: Page) => view.container.querySelector<HTMLElement>(".tag")!;
const slot = (view: Page, name: string) =>
	tag(view).querySelector<HTMLElement>(`[data-slot="${name}"]`);

/** Cancels every click on a link, since the harness fails a test whose link navigates. */
function stayOnPage(view: Page) {
	view.container.addEventListener("click", (event) => {
		if ((event.target as Element).closest("a[href]")) {
			event.preventDefault();
		}
	});
}

describeTargets("tag/tag", () => {
	it("renders the same on every target", async () => {
		for (const scenario of [
			"plain",
			"link",
			"router",
			"removable",
			"disabled",
			"readonly",
			"slots",
			"named",
			"sizes",
		]) {
			const view = await mountScenario(TagCase, scenario);
			await view.expectParity(scenario);
			expect(tag(view).classList.contains("tag")).toBe(true);
			await view.unmount();
		}
	});

	it('"tag/plain-text": a tag without a link or a remove button has no role and isn\'t focusable', async () => {
		const view = await mountScenario(TagCase, "plain");
		expect(tag(view).localName).toBe("span");
		expect(tag(view).hasAttribute("role")).toBe(false);
		expect(tag(view).hasAttribute("tabindex")).toBe(false);
		expect(tag(view).querySelectorAll("a, button, [tabindex]")).toHaveLength(0);
		await expect.element(view.locator).toHaveAriaTree(`
- button "Before"
- text: Bug
`);
	});

	it('"tag/link": with href, the label holds an <a href>', async () => {
		const view = await mountScenario(TagCase, "link");
		const link = slot(view, "label")!.querySelector("a")!;
		expect(link.getAttribute("href")).toBe("#labels-bug");
		expect(link.textContent?.trim()).toBe("Bug");
	});

	it('"tag/links-and-routers": a link in the default slot sits in the label, keeps its attributes and takes the look and hit area', async () => {
		const view = await mountScenario(TagCase, "router");
		const link = slot(view, "label")!.querySelector("a")!;
		expect(link.hasAttribute("data-router")).toBe(true);
		expect(link.getAttribute("href")).toBe("#labels-bug");
		// The link tag's border and the link's hit area, as for the Tag's own link.
		expect(getComputedStyle(tag(view)).boxShadow).not.toContain("rgba(0, 0, 0, 0)");
		const before = getComputedStyle(link, "::before");
		expect(before.position).toBe("absolute");
		expect(Number.parseFloat(before.minWidth)).toBeGreaterThanOrEqual(24);
	});

	it(
		'"tag/remove-button": removal is a native <button type="button">, which Enter and Space press',
		interactive,
		async () => {
			const view = await mountScenario(TagCase, "removable");
			const button = slot(view, "remove")!;
			expect(button.localName).toBe("button");
			expect(button.getAttribute("type")).toBe("button");
			view.container.querySelector<HTMLElement>("#before")!.focus();
			await userEvent.tab();
			expect(document.activeElement).toBe(button);
			await userEvent.keyboard("{Enter}");
			await userEvent.keyboard(" ");
			expect(view.emitted("remove")).toHaveLength(2);
		},
	);

	it("\"tag/remove-name\": the remove button's name includes the tag's text, or is the name you write", async () => {
		const view = await mountScenario(TagCase, "removable");
		await expect.element(view.getByRole("button", { name: "Remove Bug" })).toBeVisible();
		await view.unmount();
		const named = await mountScenario(TagCase, "named");
		await expect.element(named.getByRole("button", { name: "Bug entfernen" })).toBeVisible();
		await expect.element(named.locator).toHaveNoAxeViolations();
	});

	it('"tag/no-nesting": the link and the remove button are siblings', async () => {
		const view = await mountScenario(TagCase, "slots");
		const link = slot(view, "label")!.querySelector("a")!;
		const button = slot(view, "remove")!;
		expect(link.contains(button)).toBe(false);
		expect(button.contains(link)).toBe(false);
		expect(link.closest("button")).toBeNull();
		expect(button.closest("a")).toBeNull();
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it('"tag/disabled": drops the remove button, and the link loses its href and takes aria-disabled', async () => {
		const view = await mountScenario(TagCase, "disabled");
		expect(slot(view, "remove")).toBeNull();
		const link = slot(view, "label")!.querySelector("a")!;
		expect(link.hasAttribute("href")).toBe(false);
		expect(link.getAttribute("role")).toBe("link");
		expect(link.getAttribute("aria-disabled")).toBe("true");
		expect(tag(view).hasAttribute("data-disabled")).toBe(true);
		expect(Number(getComputedStyle(tag(view)).opacity)).toBeLessThan(1);
	});

	it('"tag/read-only": drops the remove button, and the link still works', async () => {
		const view = await mountScenario(TagCase, "readonly");
		expect(slot(view, "remove")).toBeNull();
		expect(slot(view, "label")!.querySelector("a")!.getAttribute("href")).toBe("#labels-bug");
		expect(tag(view).hasAttribute("data-readonly")).toBe(true);
		expect(getComputedStyle(tag(view)).opacity).toBe("1");
	});

	it(
		'"tag/stateless": remove fires, and the tag stays until its owner takes it away',
		interactive,
		async () => {
			const view = await mountScenario(TagCase, "removable");
			await userEvent.click(slot(view, "remove")!);
			expect(view.emitted("remove")).toHaveLength(1);
			expect(tag(view).isConnected).toBe(true);
			expect(slot(view, "remove")).not.toBeNull();
		},
	);

	it('"tag/root-element": the root is the tag itself, where attributes and classes land', async () => {
		const view = await mountScenario(TagCase, "removable");
		expect(tag(view).id).toBe("mine");
		expect(tag(view).classList.contains("extra")).toBe(true);
		expect(tag(view).firstElementChild?.getAttribute("data-slot")).toBe("label");
	});

	it('"tag/slots": the leading icon and the remove icon have slots, and the button keeps its name', async () => {
		const view = await mountScenario(TagCase, "slots");
		expect(slot(view, "leading")!.querySelector('[data-icon="leading"]')).not.toBeNull();
		const button = slot(view, "remove")!;
		expect(button.querySelector('[data-icon="remove"]')).not.toBeNull();
		expect(button.getAttribute("aria-label")).toBe("Remove Bug");
	});

	it('"tag/decorative-icons": the leading icon and the remove button\'s icon are hidden from assistive technologies', async () => {
		const view = await mountScenario(TagCase, "slots");
		expect(slot(view, "leading")!.getAttribute("aria-hidden")).toBe("true");
		await view.unmount();
		const plain = await mountScenario(TagCase, "removable");
		expect(slot(plain, "remove")!.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
		await expect.element(plain.locator).toHaveAriaTree(`
- button "Before"
- text: Bug
- button "Remove Bug"
`);
	});

	it('"tag/role-and-name": it can be found by its parts\' roles and names', async () => {
		const view = await mountScenario(TagCase, "slots");
		stayOnPage(view);
		await expect.element(view.getByRole("button", { name: "Remove Bug" })).toBeVisible();
		await expect.element(view.getByRole("link", { name: "Bug" })).toBeVisible();
	});

	it('"tag/deterministic-dom": the remove button and the link render only when asked, with no generated ids', async () => {
		const parts = async (scenario: string) => {
			const view = await mountScenario(TagCase, scenario);
			const names = [...tag(view).children].map((child) => child.getAttribute("data-slot"));
			const link = slot(view, "label")!.querySelector("a") !== null;
			expect(tag(view).querySelectorAll("[id]")).toHaveLength(0);
			await view.unmount();
			return { names, link };
		};
		expect(await parts("plain")).toEqual({ names: ["label"], link: false });
		expect(await parts("link")).toEqual({ names: ["label"], link: true });
		expect(await parts("disabled")).toEqual({ names: ["label"], link: true });
		expect(await parts("readonly")).toEqual({ names: ["label"], link: true });
		expect(await parts("slots")).toEqual({ names: ["leading", "label", "remove"], link: true });
	});

	it('"tag/data-attributes": size, disabled and readonly are data-*, and the parts carry data-slot', async () => {
		const view = await mountScenario(TagCase, "removable");
		expect(tag(view).getAttribute("data-size")).toBe("md");
		expect(tag(view).hasAttribute("data-disabled")).toBe(false);
		expect(tag(view).hasAttribute("data-readonly")).toBe(false);
		expect(slot(view, "label")).not.toBeNull();
		expect(slot(view, "remove")).not.toBeNull();
		await view.unmount();
		const large = await mount(TagCase, { props: { scenario: "removable", size: "xl" } });
		expect(tag(large).getAttribute("data-size")).toBe("xl");
	});

	it('"tag/sizes": the five sizes are 18, 20, 24, 28 and 32px tall', async () => {
		const view = await mountScenario(TagCase, "sizes");
		const heights = [...view.container.querySelectorAll<HTMLElement>(".tag")].map((element) =>
			Math.round(element.getBoundingClientRect().height),
		);
		expect(heights).toEqual([18, 20, 24, 28, 32]);
	});

	it('"tag/truncate": a long label stays on one line, ends in an ellipsis and keeps its text', async () => {
		const view = await mount(TagCase, { props: { scenario: "long" } });
		const label = slot(view, "label")!;
		const style = getComputedStyle(label);
		expect(style.whiteSpace).toBe("nowrap");
		expect(style.textOverflow).toBe("ellipsis");
		expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
		expect(label.textContent?.trim()).toBe("A label far too long for its box");
		expect(Math.round(tag(view).getBoundingClientRect().height)).toBe(24);
	});
});
