import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, beforeAll, expect } from "vitest";

import BadgeStandardCase from "./BadgeStandardCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipe hides the hidden text and keeps a badge's text apart
// from the word before it. Spec files share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

type Page = Pick<View, "container">;
const badges = (view: Page) => [...view.container.querySelectorAll<HTMLElement>(".badge")];
const badge = (view: Page) => badges(view)[0]!;
const slot = (root: Element, name: string) =>
	root.querySelector<HTMLElement>(`:scope > [data-slot="${name}"]`);
const parts = (root: Element) =>
	[...root.children].map((element) => element.getAttribute("data-slot"));
const text = (element: Element | null) => element?.textContent?.trim();

describeTargets("badge/badge-standard", () => {
	it('"badge/deterministic-dom": the same props render the same markup on every target, with no generated ids', async () => {
		for (const scenario of ["plain", "count", "icon", "icon-only", "held", "sizes", "root"]) {
			const view = await mountScenario(BadgeStandardCase, scenario);
			await view.expectParity(scenario);
			for (const root of badges(view)) {
				expect(root.querySelectorAll("[id]")).toHaveLength(0);
			}
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it('"badge/plain-text": has no role and is not focusable', async () => {
		const view = await mountScenario(BadgeStandardCase, "count");
		expect(badge(view).hasAttribute("role")).toBe(false);
		expect(view.container.querySelectorAll(".badge [role], .badge a, .badge button")).toHaveLength(
			0,
		);
		expect(view.container.querySelectorAll("[tabindex]")).toHaveLength(0);
		await expect.element(view.locator).toHaveAriaTree("- text: 3 unread messages");
	});

	it('"badge/phrasing-element": is a <span> with only <span> parts', async () => {
		const view = await mountScenario(BadgeStandardCase, "icon-only");
		const root = badges(view)[1]!;
		expect(root.localName).toBe("span");
		expect([...root.children].map((element) => element.localName)).toEqual([
			"span",
			"span",
			"span",
		]);
	});

	it('"badge/hidden-text": reads the accessible label in place of the visible text, and never an aria-label', async () => {
		const view = await mountScenario(BadgeStandardCase, "count");
		const label = slot(badge(view), "label")!;
		const hidden = slot(badge(view), "accessible-label")!;
		expect(text(label)).toBe("3");
		expect(label.getAttribute("aria-hidden")).toBe("true");
		expect(text(hidden)).toBe("3 unread messages");
		expect(hidden.hasAttribute("aria-hidden")).toBe(false);
		expect(view.container.querySelector("[aria-label]")).toBeNull();
		// Out of sight, and inside the badge, so it never makes the page scroll.
		expect(getComputedStyle(hidden).clipPath).toBe("inset(50%)");
		expect(hidden.offsetParent).toBe(badge(view));
		expect(hidden.offsetWidth).toBe(1);
	});

	it('"badge/hidden-text": reads the visible text when the accessible label is empty', async () => {
		const view = await mountScenario(BadgeStandardCase, "plain");
		expect(parts(badge(view))).toEqual(["label"]);
		expect(slot(badge(view), "label")!.hasAttribute("aria-hidden")).toBe(false);
	});

	it('"badge/found-by-text": joins the name of the button, the tab and the heading that hold it', async () => {
		const view = await mountScenario(BadgeStandardCase, "held");
		const exact = true;
		for (const [role, name] of [
			["button", "Inbox 3 unread messages"],
			// With no space in the markup, `inline-flex` keeps the words apart.
			["button", "Chat 99+ unread messages"],
			["button", "Labs Beta"],
			["tab", "Open 12 issues"],
			["heading", "Reports New"],
		] as const) {
			await expect.element(view.getByRole(role, { name, exact })).toBeVisible();
		}
	});

	it(
		'"badge/not-live": is never a live region, and still updates its count',
		interactive,
		async () => {
			const view = await mount(BadgeStandardCase, { props: { scenario: "count", count: 3 } });
			await view.rerender({ scenario: "count", count: 4 });
			await expect.poll(() => text(slot(badge(view), "label"))).toBe("4");
			await view.expectParity("recounted");
			expect(text(slot(badge(view), "accessible-label"))).toBe("4 unread messages");
			expect(view.container.querySelector("[aria-live], [role]")).toBeNull();
		},
	);

	it('"badge/decorative-icon": hides its icon from assistive technologies', async () => {
		const view = await mountScenario(BadgeStandardCase, "icon");
		expect(slot(badge(view), "leading")!.getAttribute("aria-hidden")).toBe("true");
		await expect.element(view.getByRole("button", { name: "Paid", exact: true })).toBeVisible();
	});

	it('"badge/icon-only": hides its label from view, and keeps it for screen readers', async () => {
		const view = await mountScenario(BadgeStandardCase, "icon-only");
		const root = badge(view);
		expect(root.getAttribute("data-icon-only")).toBe("");
		expect(slot(root, "label")!.hasAttribute("aria-hidden")).toBe(false);
		expect(slot(root, "label")!.offsetWidth).toBe(1);
		const { width, height } = root.getBoundingClientRect();
		expect(Math.abs(width - height)).toBeLessThan(1);
		for (const name of ["Verified", "Verified account"]) {
			await expect.element(view.getByRole("button", { name, exact: true })).toBeVisible();
		}
	});

	it('"badge/sizes": takes the five size names, each taller than the last, sm by default', async () => {
		const view = await mountScenario(BadgeStandardCase, "sizes");
		const [plain, ...sized] = badges(view);
		expect(plain!.getAttribute("data-size")).toBe("sm");
		expect(sized.map((root) => root.getAttribute("data-size"))).toEqual([
			"xs",
			"sm",
			"md",
			"lg",
			"xl",
		]);
		const heights = sized.map((root) => root.getBoundingClientRect().height);
		expect(heights).toEqual([...new Set(heights)].sort((a, b) => a - b));
	});

	it('"badge/data-attributes": mirrors its props as data-*, and its parts carry data-slot', async () => {
		const view = await mountScenario(BadgeStandardCase, "count");
		expect(badge(view).dataset).toMatchObject({
			color: "error",
			variant: "soft",
			size: "lg",
		});
		expect(badge(view).hasAttribute("data-icon-only")).toBe(false);
		await view.unmount();
		const icons = await mountScenario(BadgeStandardCase, "icon-only");
		expect(badge(icons).dataset).toMatchObject({ color: "neutral", variant: "solid", size: "sm" });
		expect(parts(badges(icons)[1]!)).toEqual(["leading", "label", "accessible-label"]);
	});

	it('"badge/root-element": the root is the badge itself, where attributes and classes land', async () => {
		const view = await mountScenario(BadgeStandardCase, "root");
		expect(badge(view).id).toBe("mine");
		expect(badge(view).classList.contains("extra")).toBe(true);
		expect(badge(view).getAttribute("lang")).toBe("de");
	});

	it('"badge/root-element": listeners land on it too', interactive, async () => {
		const view = await mountScenario(BadgeStandardCase, "root");
		badge(view).dispatchEvent(new Event("animationend", { bubbles: true }));
		await expect.poll(() => view.emitted("end")).toHaveLength(1);
	});

	it(
		'"badge/dev-warnings": warns with no text, and with iconOnly and no icon',
		interactive,
		async () => {
			const empty = /\[IBadge\] has no text/;
			const iconless = /\[IBadge\] is iconOnly without an icon/;
			allowConsole(empty, "The case renders a badge with only an icon.");
			allowConsole(iconless, "The case renders an iconOnly badge with no icon.");
			const warnings = () =>
				capturedConsole()
					.map((entry) => entry.message)
					.filter((message) => /\[IBadge\]/.test(message));
			const view = await mount(BadgeStandardCase, { props: { scenario: "empty" } });
			await expect.poll(warnings).toEqual([expect.stringMatching(empty)]);
			await view.unmount();
			await mount(BadgeStandardCase, { props: { scenario: "iconless" } });
			await expect
				.poll(warnings)
				.toEqual([expect.stringMatching(empty), expect.stringMatching(iconless)]);
		},
	);

	it(
		'"badge/dev-warnings": stays quiet when it has its text and its icon',
		interactive,
		async () => {
			for (const scenario of ["plain", "count", "icon", "icon-only"]) {
				const view = await mountScenario(BadgeStandardCase, scenario);
				await view.unmount();
			}
			expect(capturedConsole().filter((entry) => /\[IBadge\]/.test(entry.message))).toHaveLength(0);
		},
	);
});
