import {
	allowConsole,
	capturedConsole,
	currentTarget,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import type {} from "@vitest/browser-playwright";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { cdp, userEvent } from "vitest/browser";

import HamburgerMenuStandardCase from "./HamburgerMenuStandardCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
/** WCAG 2.5.8's least target, and the hit area the standard asks for on touch screens. */
const TARGET = 24;
const TOUCH_TARGET = 44;
const SIZES = ["sm", "md", "lg"] as const;
const BARS = [undefined, "::before", "::after"] as const;

// The test page loads no styles, and most of these rules are the recipe's. Spec files share a page, so
// the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

const emulate = (name: string, value: string) =>
	cdp().send("Emulation.setEmulatedMedia", { features: [{ name, value }] });

/** The harness stops every transition on the page, which would hide whether the recipe does. */
const withMotionReset = (on: boolean) => {
	const resets = Array.from(document.styleSheets).filter((sheet) =>
		Array.from(sheet.cssRules).some((rule) => rule.cssText.includes("caret-color: transparent")),
	);
	expect(resets).toHaveLength(1);
	resets[0]!.disabled = !on;
};

afterEach(async () => {
	withMotionReset(true);
	await cdp().send("Emulation.setEmulatedMedia", { features: [] });
	await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false });
	document.documentElement.style.removeProperty("font-size");
});

const buttons = () =>
	Array.from(document.querySelectorAll<HTMLButtonElement>("button.hamburger-menu"));
const button = () => buttons()[0]!;
const barsOf = (root: Element) => root.querySelector<HTMLElement>(".hamburger-menu-inner")!;
const word = (root: Element) => root.querySelector<HTMLElement>('[data-slot="label"]');
const expanded = (root: Element) => root.getAttribute("aria-expanded");
const list = () => document.querySelector<HTMLElement>("nav > [popover]")!;
const listOpen = () => list().matches(":popover-open");
/** Astro runs no script, so what's open is only in the browser's own popover. */
const scripted = () => currentTarget() !== "astro";
/** The transform and the place of each bar, which are its shape. */
const shapeOf = (root: Element) =>
	BARS.map((part) => {
		const { transform, top, opacity } = getComputedStyle(barsOf(root), part);
		return [transform, top, opacity].join(" ");
	}).join(", ");

async function expectList(open: boolean) {
	await expect.poll(listOpen).toBe(open);
	if (scripted()) {
		await expect.poll(() => expanded(button())).toBe(String(open));
	}
}

describeTargets("hamburger-menu/hamburger-menu-standard", () => {
	it("hamburger-menu/deterministic-dom: the same props render the same markup on every target", async () => {
		for (const scenario of ["plain", "names", "sizes", "list", "drawer", "toggle", "root"]) {
			const view = await mountScenario(HamburgerMenuStandardCase, scenario);
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
		for (const scenario of ["shapes", "languages"]) {
			const view = await mountScenario(HamburgerMenuStandardCase, scenario);
			await view.expectParity(scenario);
			await view.unmount();
		}
	});

	it("hamburger-menu/three-bars: draws three bars in an element that screen readers skip", async () => {
		await mountScenario(HamburgerMenuStandardCase, "plain");
		const bars = barsOf(button());
		expect(bars.getAttribute("aria-hidden")).toBe("true");
		expect(bars.childNodes).toHaveLength(0);
		const { color } = getComputedStyle(button());
		for (const part of BARS) {
			const style = getComputedStyle(bars, part);
			expect(style.backgroundColor).toBe(color);
			expect([style.width, style.height]).toEqual(["20px", "2px"]);
		}
	});

	it('hamburger-menu/one-name: is named "Menu" with nothing set', async () => {
		const view = await mountScenario(HamburgerMenuStandardCase, "plain");
		await expect.element(view.locator).toHaveAriaTree('- button "Menu"');
	});

	it("hamburger-menu/one-name: has the same name open", interactive, async () => {
		const view = await mountScenario(HamburgerMenuStandardCase, "plain");
		await view.user.click(view.getByRole("button"));
		await view.expectParity("plain-open");
		await expect.element(view.locator).toHaveAriaTree('- button "Menu" [expanded]');
	});

	it("hamburger-menu/label-in-name: a visible word is the name, with no aria-label beside it", async () => {
		const view = await mountScenario(HamburgerMenuStandardCase, "names");
		expect(buttons().map((one) => one.getAttribute("aria-label"))).toEqual([
			"Menü",
			null,
			"Navigation",
			null,
			"Menü",
		]);
		expect(buttons().map((one) => word(one)?.textContent)).toEqual([
			undefined,
			"Menü",
			undefined,
			"Navigation",
			undefined,
		]);
		await expect.element(view.locator).toHaveAriaTree(`
      - button "Menü"
      - button "Menü"
      - button "Navigation"
      - button "Navigation"
      - button "Menü"
    `);
	});

	it("hamburger-menu/expanded: is a button that says whether it's open", interactive, async () => {
		await mountScenario(HamburgerMenuStandardCase, "plain");
		expect(button().type).toBe("button");
		expect(expanded(button())).toBe("false");
		await userEvent.click(button());
		await expect.poll(() => expanded(button())).toBe("true");
		await userEvent.click(button());
		await expect.poll(() => expanded(button())).toBe("false");
	});

	it(
		"hamburger-menu/keyboard: Enter and Space press it, and focus stays on it",
		interactive,
		async () => {
			await mountScenario(HamburgerMenuStandardCase, "plain");
			button().focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => expanded(button())).toBe("true");
			await userEvent.keyboard(" ");
			await expect.poll(() => expanded(button())).toBe("false");
			expect(document.activeElement).toBe(button());
		},
	);

	it("hamburger-menu/no-menu-role: promises no menu", async () => {
		await mountScenario(HamburgerMenuStandardCase, "plain");
		expect(button().hasAttribute("aria-haspopup")).toBe(false);
		expect(button().hasAttribute("role")).toBe(false);
	});

	it("hamburger-menu/attributes: aria-controls, popovertarget and aria-haspopup reach the button", async () => {
		const view = await mountScenario(HamburgerMenuStandardCase, "list");
		expect(button().getAttribute("aria-controls")).toBe(list().id);
		expect(button().getAttribute("popovertarget")).toBe(list().id);
		await view.unmount();
		await mountScenario(HamburgerMenuStandardCase, "drawer");
		expect(button().getAttribute("aria-haspopup")).toBe("dialog");
	});

	it("hamburger-menu/attributes: an id, a class and any other attribute reach it too", async () => {
		await mountScenario(HamburgerMenuStandardCase, "root");
		expect(button().id).toBe("mine");
		expect(button().classList.contains("extra")).toBe(true);
		expect(button().lang).toBe("en");
		expect(button().dataset["track"]).toBe("menu");
	});

	it("hamburger-menu/attributes: a listener reaches it", interactive, async () => {
		const view = await mountScenario(HamburgerMenuStandardCase, "root");
		button().focus();
		await expect.poll(() => view.emitted("focused")).toHaveLength(1);
	});

	it("hamburger-menu/data-attributes: marks the word it shows", async () => {
		await mount(HamburgerMenuStandardCase, { props: { showLabel: true } });
		expect(Array.from(button().children, (part) => part.getAttribute("data-slot"))).toEqual([
			null,
			"label",
		]);
	});

	it("hamburger-menu/controlled: follows a list in place that the browser opens and closes", async () => {
		await mountScenario(HamburgerMenuStandardCase, "list");
		await userEvent.click(button());
		await expectList(true);
		await userEvent.keyboard("{Escape}");
		await expectList(false);
		expect(document.activeElement).toBe(button());
		for (const open of [true, false]) {
			await userEvent.keyboard("{Enter}");
			await expectList(open);
		}
	});

	it(
		"hamburger-menu/controlled: follows a Drawer, which gives focus back as it closes",
		interactive,
		async () => {
			await mountScenario(HamburgerMenuStandardCase, "drawer");
			const drawer = document.querySelector("dialog")!;
			await userEvent.click(button());
			await expect.poll(() => drawer.matches(":modal")).toBe(true);
			expect(expanded(button())).toBe("true");
			expect(drawer.contains(document.activeElement)).toBe(true);
			await userEvent.click(drawer.querySelector('[data-slot="close"]')!);
			await expect.poll(() => drawer.open).toBe(false);
			await expect.poll(() => expanded(button())).toBe("false");
			await expect.poll(() => document.activeElement).toBe(button());
		},
	);

	it("hamburger-menu/controlled: follows a Navigation Menu that it never writes to", async () => {
		await mountScenario(HamburgerMenuStandardCase, "toggle");
		for (let round = 0; round < 2; round++) {
			await userEvent.click(button());
			await expectList(true);
			await userEvent.keyboard("{Escape}");
			await expectList(false);
		}
	});

	it(
		"hamburger-menu/return-focus: a press focuses it, so what it opens can give focus back",
		interactive,
		async () => {
			await mountScenario(HamburgerMenuStandardCase, "plain");
			// A click that moves no focus, like Safari's.
			button().click();
			await expect.poll(() => document.activeElement).toBe(button());
		},
	);

	it("hamburger-menu/dev-warnings: warns when its name is empty", interactive, async () => {
		const warning = /\[IHamburgerMenu\] has no accessible name/;
		allowConsole(warning, "The case renders a button whose name is a space.");
		const warnings = () => capturedConsole().filter(({ message }) => warning.test(message));
		const named = await mountScenario(HamburgerMenuStandardCase, "names");
		await named.unmount();
		expect(warnings()).toHaveLength(0);
		const bars = await mount(HamburgerMenuStandardCase, { props: { scenario: "empty" } });
		await expect.poll(warnings).toHaveLength(1);
		await bars.unmount();
		await mount(HamburgerMenuStandardCase, { props: { scenario: "empty", showLabel: true } });
		await expect.poll(warnings).toHaveLength(2);
	});

	it("hamburger-menu/target-size: is at least 24 by 24 at every size", async () => {
		await mountScenario(HamburgerMenuStandardCase, "sizes");
		expect(buttons()).toHaveLength(SIZES.length);
		for (const one of buttons()) {
			const { width, height } = one.getBoundingClientRect();
			expect(Math.min(width, height)).toBeGreaterThanOrEqual(TARGET);
		}
	});

	it("hamburger-menu/touch-target: takes a press 22px from its middle on touch screens, at every size", async () => {
		for (const size of SIZES) {
			const view = await mount(HamburgerMenuStandardCase, { props: { size } });
			view.container.style.padding = `${TOUCH_TARGET}px`;
			const before = button().getBoundingClientRect();
			await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: true });
			await expect.poll(() => matchMedia("(any-pointer: coarse)").matches).toBe(true);
			const area = getComputedStyle(button(), "::before");
			expect(Number.parseFloat(area.width)).toBeGreaterThanOrEqual(TOUCH_TARGET);
			expect(Number.parseFloat(area.height)).toBeGreaterThanOrEqual(TOUCH_TARGET);
			const after = button().getBoundingClientRect();
			expect([after.width, after.height]).toEqual([before.width, before.height]);
			const x = after.left + after.width / 2;
			const y = after.top + after.height / 2;
			const reach = TOUCH_TARGET / 2 - 1;
			for (const [dx, dy] of [
				[-reach, 0],
				[reach, 0],
				[0, -reach],
				[0, reach],
			] as const) {
				expect(document.elementFromPoint(x + dx, y + dy)).toBe(button());
			}
			await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false });
			await view.unmount();
		}
	});

	it("hamburger-menu/bars-contrast: never fades a focused button under the pointer", async () => {
		await mountScenario(HamburgerMenuStandardCase, "plain");
		await userEvent.hover(button());
		await userEvent.keyboard("{Tab}");
		expect(button().matches(":hover:focus-visible")).toBe(true);
		// The fade it takes back has a transition of 150ms, so it would still be on its way here.
		await new Promise((resolve) => setTimeout(resolve, 250));
		expect(getComputedStyle(button()).opacity).toBe("1");
		// What shows the pointer in its place.
		expect(getComputedStyle(button()).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
	});

	it("hamburger-menu/focus-visible: has an outline when the keyboard reaches it", async () => {
		await mountScenario(HamburgerMenuStandardCase, "plain");
		await userEvent.keyboard("{Tab}");
		expect(document.activeElement).toBe(button());
		const { outlineStyle, outlineWidth, outlineOffset } = getComputedStyle(button());
		expect([outlineStyle, outlineWidth, outlineOffset]).toEqual(["solid", "2px", "2px"]);
	});

	it("hamburger-menu/forced-colors: keeps its bars and its focus ring", async () => {
		await emulate("forced-colors", "active");
		const probe = document.createElement("div");
		document.body.append(probe);
		const system = (color: string) => {
			probe.style.cssText = `forced-color-adjust: none; background-color: ${color}`;
			return getComputedStyle(probe).backgroundColor;
		};
		const [canvas, text, gray] = ["Canvas", "ButtonText", "GrayText"].map(system);
		probe.remove();
		const colors = () =>
			BARS.map((part) => getComputedStyle(barsOf(button()), part).backgroundColor);

		const view = await mountScenario(HamburgerMenuStandardCase, "plain");
		expect(text).not.toBe(canvas);
		expect(colors()).toEqual([text, text, text]);
		await userEvent.keyboard("{Tab}");
		expect(getComputedStyle(button()).outlineStyle).toBe("solid");
		expect(getComputedStyle(button()).outlineColor).not.toBe(canvas);
		await view.unmount();

		await mount(HamburgerMenuStandardCase, { props: { disabled: true } });
		expect(colors()).toEqual([gray, gray, gray]);
	});

	it(
		"hamburger-menu/reduced-motion: every shape changes with no transition",
		interactive,
		async () => {
			const view = await mount(HamburgerMenuStandardCase, { props: { scenario: "shapes" } });
			withMotionReset(false);
			await emulate("prefers-reduced-motion", "no-preference");
			for (const one of buttons()) {
				expect(getComputedStyle(barsOf(one), "::before").transitionProperty).not.toBe("none");
			}
			await emulate("prefers-reduced-motion", "reduce");
			const still = () => {
				for (const one of buttons()) {
					for (const part of BARS) {
						expect(getComputedStyle(barsOf(one), part).transitionProperty).toBe("none");
					}
				}
			};
			expect(buttons()).toHaveLength(7);
			still();
			const closed = buttons().map(shapeOf);
			await view.user.click(view.getByRole("button", { name: "Turn" }));
			await view.expectParity("shapes-turned");
			await expect.poll(() => buttons().map(expanded)).toEqual(buttons().map(() => "true"));
			still();
			buttons().forEach((one, index) => {
				expect(shapeOf(one), one.getAttribute("aria-label")!).not.toBe(closed[index]);
			});
		},
	);

	it("hamburger-menu/resizable: the word stays whole with text at 200%", async () => {
		await mount(HamburgerMenuStandardCase, { props: { showLabel: true } });
		const height = () => word(button())!.getBoundingClientRect().height;
		const before = height();
		document.documentElement.style.fontSize = "200%";
		expect(height()).toBeGreaterThan(before * 1.5);
		const outer = button().getBoundingClientRect();
		const inner = word(button())!.getBoundingClientRect();
		expect(inner.left).toBeGreaterThanOrEqual(outer.left);
		expect(inner.right).toBeLessThanOrEqual(outer.right);
		expect(inner.top).toBeGreaterThanOrEqual(outer.top);
		expect(inner.bottom).toBeLessThanOrEqual(outer.bottom);
		expect(button().scrollWidth).toBeLessThanOrEqual(button().clientWidth);
	});

	it("hamburger-menu/mirrors-in-rtl: the word is on the left of the bars in Arabic", async () => {
		await mountScenario(HamburgerMenuStandardCase, "languages");
		const [german, arabic] = buttons().map((one) => ({
			bars: barsOf(one).getBoundingClientRect(),
			word: word(one)!.getBoundingClientRect(),
		}));
		expect(german!.bars.right).toBeLessThan(german!.word.left);
		expect(arabic!.word.right).toBeLessThan(arabic!.bars.left);
	});
});
