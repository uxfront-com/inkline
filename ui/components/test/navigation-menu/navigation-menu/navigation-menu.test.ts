import { currentTarget, describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type {} from "@vitest/browser-playwright";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";

import {
	connectNavigation,
	disconnectNavigation,
} from "../../../src/components/navigation-menu/layer";
import NavigationMenuCase from "./NavigationMenuCase.uf.tsx";

/** What's beside the navigation on the page. */
const MARGIN = 48;
const interactive = { requires: ["interactivity"] } as const;
/** The space a panel keeps from the screen's edge, and its gap to its button. */
const EDGE = 16;
const GAP = 4;
/** How long after a press a section still has to be open. */
const LATER = 500;

// The test page loads no styles, and the recipe folds the list and hides what's closed. Spec files
// share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

const SCREEN = { width: 1000, height: 700 };
const PHONE = { width: 320, height: 640 };
/** A phone on its side, or a page at 400%. */
const SHORT = { width: 320, height: 256 };
beforeAll(() => page.viewport(SCREEN.width, SCREEN.height));
afterEach(async () => {
	document.documentElement.removeAttribute("dir");
	scrollTo(0, 0);
	await page.viewport(SCREEN.width, SCREEN.height);
});

/** Mounts it in a block of a width, since the test page's own box grows with what's in it. */
async function mountIn(width: number, props: Parameters<typeof NavigationMenuCase>[0] = {}) {
	const view = await mount(NavigationMenuCase, { props });
	view.container.style.width = `${width - MARGIN}px`;
	return view;
}

const $ = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const $$ = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector));
/** An element by its id, and not an Angular host that has the same one. */
const byId = (id: string) => $(`:is(button, output)[id="${id}"]`);
const nav = () => $("nav");
const list = () => $('nav > [data-slot="list"]');
const menuButton = () => $('nav [data-slot="toggle"] button');
const triggers = () => $$('nav [data-slot="trigger"]');
const trigger = (label: string) => triggers().find((one) => one.textContent.trim() === label)!;
const panel = (label: string) => trigger(label).nextElementSibling as HTMLElement;
const links = () => $$("nav a");
const link = (label: string) => links().find((one) => one.textContent.trim() === label)!;
const shows = (element: HTMLElement) => element.checkVisibility({ visibilityProperty: true });
const expanded = (element: HTMLElement) => element.getAttribute("aria-expanded");
const focused = () => document.activeElement!.textContent.trim();
/** Two frames, enough for what a script or a scroll changed to be on the screen. */
const frames = () =>
	new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/** Astro runs no script, so what's open is only in the browser's own popovers. */
const scripted = () => currentTarget() !== "astro";

/** Whether the center of whatever has focus is on top, once it's been scrolled to. */
function uncovered() {
	const active = document.activeElement!;
	const { left, top, width, height } = active.getBoundingClientRect();
	const seen = document.elementFromPoint(left + width / 2, top + height / 2);
	return active.contains(seen);
}
async function pressKey(element: HTMLElement, key = "{Enter}") {
	element.focus();
	await userEvent.keyboard(key);
}
async function openSection(label: string, key?: string) {
	await pressKey(trigger(label), key);
	await expect.poll(() => shows(panel(label))).toBe(true);
	if (scripted()) {
		await expect.poll(() => expanded(trigger(label))).toBe("true");
	}
}
/** Opens the folded list with a key, and waits until it's placed. */
async function openList() {
	await pressKey(menuButton());
	await expect.poll(() => shows(list())).toBe(true);
	if (scripted()) {
		await expect.poll(() => list().hasAttribute("data-side")).toBe(true);
	}
}

// The browser's debugging protocol makes a real touch. It counts from the outer page's corner, and
// the test page is in a frame, which can be scaled.
async function tap(element: HTMLElement) {
	element.scrollIntoView({ block: "nearest" });
	// The browser finds what a finger is on in the last frame it drew.
	await frames();
	const { left, top, width, height } = element.getBoundingClientRect();
	const seen = document.elementFromPoint(left + width / 2, top + height / 2);
	expect(element.contains(seen), `${element.textContent.trim()} is under the finger`).toBe(true);
	const frame = window.frameElement as HTMLElement | null;
	const box = frame?.getBoundingClientRect();
	const scale = frame && box ? box.width / frame.offsetWidth : 1;
	const point = {
		x: (box?.left ?? 0) + (left + width / 2) * scale,
		y: (box?.top ?? 0) + (top + height / 2) * scale,
	};
	await cdp().send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
	await cdp().send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
}
async function withTouch(run: () => Promise<void>) {
	await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: true });
	try {
		await run();
	} finally {
		await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false });
	}
}
/** Every link's text, in order. */
const DESTINATIONS = [
	"All products",
	"Headphones",
	"Speakers",
	"Help center",
	"Contact us",
	"Pricing",
];

describeTargets("navigation-menu/navigation-menu", () => {
	it("navigation-menu/deterministic-dom renders each scenario the same on every target", async () => {
		for (const scenario of ["plain", "wide", "router", "looks", "model"]) {
			const view = await mountScenario(NavigationMenuCase, scenario);
			await view.expectParity(scenario);
			expect($$("nav :popover-open")).toEqual([]);
			await view.unmount();
		}
	});

	it("has no accessibility violations, closed and open", async () => {
		const view = await mountScenario(NavigationMenuCase, "plain");
		await expect.element(view.locator).toHaveNoAxeViolations();
		await openSection("Products");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	for (const [size, screen] of Object.entries({ wide: SCREEN, small: PHONE })) {
		it(`navigation-menu/press-opens opens a section with one press on a ${size} screen, and it stays open`, async () => {
			await page.viewport(screen.width, screen.height);
			for (const press of ["click", "tap", "{Enter}", " "]) {
				const view = await mountIn(screen.width);
				if (size === "small") {
					await openList();
				}
				const button = trigger("Support");
				if (press === "click") {
					// The pointer rests on it first, as a mouse's does.
					await userEvent.hover(button);
					await wait(LATER);
					expect(shows(panel("Support")), "opened by the pointer").toBe(false);
					await userEvent.click(button);
				} else if (press === "tap") {
					await withTouch(() => tap(button));
				} else {
					await pressKey(button, press);
				}
				await expect.poll(() => shows(link("Help center")), { message: press }).toBe(true);
				await wait(LATER);
				expect(shows(link("Help center")), press).toBe(true);
				if (scripted()) {
					expect(expanded(button)).toBe("true");
				}
				// The same press closes it.
				await pressKey(button, press.startsWith("{") ? press : " ");
				await expect.poll(() => shows(link("Help center")), { message: press }).toBe(false);
				expect(expanded(button)).toBe("false");
				await view.unmount();
			}
			await userEvent.unhover(document.body);
		});
	}

	it("navigation-menu/no-hover opens nothing on hover or focus", async () => {
		await mountScenario(NavigationMenuCase, "plain");
		await userEvent.hover(trigger("Products"));
		trigger("Products").focus();
		await wait(LATER);
		expect(shows(panel("Products"))).toBe(false);
		await userEvent.unhover(trigger("Products"));
	});

	it("navigation-menu/closed-is-hidden keeps a closed section's links from Tab and from the accessibility tree", async () => {
		const view = await mountScenario(NavigationMenuCase, "plain");
		const names = () =>
			view
				.getByRole("link")
				.elements()
				.map((element) => element.textContent.trim());
		expect(names()).toEqual(["Pricing"]);
		byId("before").focus();
		const stops = [];
		while (focused() !== "After" && stops.length < 10) {
			await userEvent.keyboard("{Tab}");
			stops.push(focused());
		}
		expect(stops).toEqual(["Products", "Support", "Pricing", "After"]);
		await openSection("Support");
		await userEvent.keyboard("{Tab}");
		expect(focused()).toBe("Help center");
		expect(names()).toEqual(["Help center", "Contact us", "Pricing"]);
	});

	it("navigation-menu/escape closes the open section, and focus goes to its button", async () => {
		await mountScenario(NavigationMenuCase, "plain");
		await openSection("Products");
		await userEvent.keyboard("{Tab}{Tab}");
		expect(focused()).toBe("Headphones");
		await userEvent.keyboard("{Escape}");
		await expect.poll(() => shows(panel("Products"))).toBe(false);
		expect(document.activeElement).toBe(trigger("Products"));
		expect(expanded(trigger("Products"))).toBe("false");
	});

	it(
		"navigation-menu/escape closes the section with focus in the folded list, and then the list",
		interactive,
		async () => {
			await page.viewport(PHONE.width, PHONE.height);
			await mountIn(PHONE.width);
			await openList();
			await openSection("Products");
			await openSection("Support");
			await userEvent.keyboard("{Tab}");
			expect(focused()).toBe("Help center");
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => shows(panel("Support"))).toBe(false);
			expect(document.activeElement).toBe(trigger("Support"));
			expect(shows(panel("Products"))).toBe(true);
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => shows(list())).toBe(false);
			expect(document.activeElement).toBe(menuButton());
			await expect.poll(() => expanded(menuButton())).toBe("false");
		},
	);

	it(
		"navigation-menu/escape closes the section and not the Dialog around it, also after a press on its text",
		interactive,
		async () => {
			await mount(NavigationMenuCase, { props: { scenario: "nested" } });
			await expect.poll(() => $("dialog").matches(":modal")).toBe(true);
			await openSection("Products");
			await userEvent.click($('[data-slot="description"]'));
			// The parent takes focus, and a press inside the section isn't leaving it.
			await wait(100);
			expect(shows(panel("Products"))).toBe(true);
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => shows(panel("Products"))).toBe(false);
			expect(document.activeElement).toBe(trigger("Products"));
			expect($("dialog").matches(":modal")).toBe(true);
		},
	);

	it("navigation-menu/no-arrow-keys leaves the arrow keys, Home and End to the page", async () => {
		await mountScenario(NavigationMenuCase, "plain");
		const canceled: Array<boolean> = [];
		const note = (event: KeyboardEvent) => canceled.push(event.defaultPrevented);
		window.addEventListener("keydown", note);
		trigger("Products").focus();
		await userEvent.keyboard("{ArrowDown}{ArrowUp}{ArrowLeft}{ArrowRight}{Home}{End}");
		window.removeEventListener("keydown", note);
		expect(canceled).toEqual(Array(6).fill(false));
		expect(document.activeElement).toBe(trigger("Products"));
		expect(shows(panel("Products"))).toBe(false);
	});

	it("navigation-menu/one-open keeps one section open on a wide screen", async () => {
		await mountScenario(NavigationMenuCase, "plain");
		await userEvent.click(trigger("Products"));
		await expect.poll(() => shows(panel("Products"))).toBe(true);
		await userEvent.click(trigger("Support"));
		await expect.poll(() => shows(panel("Support"))).toBe(true);
		expect(shows(panel("Products"))).toBe(false);
		expect(expanded(trigger("Products"))).toBe("false");
	});

	for (const width of [500, PHONE.width]) {
		it(`navigation-menu/leaving-closes never covers what has focus in a row that wraps at ${width}px`, async () => {
			await page.viewport(width, SCREEN.height);
			await mountIn(width, { scenario: "wide" });
			const names = triggers().map((one) => one.textContent.trim());
			expect(trigger("Support").offsetTop).toBeGreaterThan(trigger("Products").offsetTop);

			for (const [index, name] of names.entries()) {
				await openSection(name);
				// Forward, through the section and out of it.
				for (let n = 1; n <= 6; n++) {
					await userEvent.keyboard("{Tab}");
					expect(focused()).toBe(`${name} ${n}`);
					expect(uncovered(), focused()).toBe(true);
				}
				await userEvent.keyboard("{Tab}");
				expect(focused()).toBe(names[index + 1] ?? "After");
				await expect.poll(() => shows(panel(name))).toBe(false);
				expect(uncovered(), focused()).toBe(true);
				// Back into view with focus where no script has closed it.
				trigger(name).focus();
				expect(shows(panel(name))).toBe(!scripted());
				if (!scripted()) {
					await userEvent.keyboard("{Escape}");
				}
			}
			for (const [index, name] of [...names.entries()].reverse()) {
				await openSection(name);
				await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
				expect(focused()).toBe(names[index - 1] ?? "Before");
				await expect.poll(() => shows(panel(name))).toBe(false);
				expect(uncovered(), focused()).toBe(true);
			}
		});
	}

	it("navigation-menu/leaving-closes never covers what has focus in the folded list", async () => {
		await page.viewport(PHONE.width, PHONE.height);
		await mountIn(PHONE.width);
		await openList();
		await openSection("Products");
		const forward = [];
		while (focused() !== "After" && forward.length < 10) {
			await userEvent.keyboard("{Tab}");
			forward.push(focused());
			await expect.poll(uncovered, { message: focused() }).toBe(true);
		}
		expect(forward).toEqual([
			"All products",
			"Headphones",
			"Speakers",
			"Support",
			"Pricing",
			"After",
		]);
		await expect.poll(() => shows(list())).toBe(false);

		if (!scripted()) {
			// It's only out of sight, and what's open would close with a press.
			menuButton().focus();
			await userEvent.keyboard("{Escape}{Escape}");
		}
		await openList();
		await openSection("Support");
		const back = [];
		while (focused() !== "Before" && back.length < 10) {
			await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
			back.push(focused());
			await expect.poll(uncovered, { message: focused() }).toBe(true);
		}
		expect(back).toEqual(["Products", "", "Before"]);
		await expect.poll(() => shows(list())).toBe(false);
	});

	it(
		"navigation-menu/leaving-closes closes a section when focus was nowhere",
		interactive,
		async () => {
			await mountScenario(NavigationMenuCase, "plain");
			await openSection("Products");
			(document.activeElement as HTMLElement).blur();
			byId("after").focus();
			await expect.poll(() => shows(panel("Products"))).toBe(false);
			expect(document.activeElement).toBe(byId("after"));
		},
	);

	for (const { width, height } of [PHONE, SHORT]) {
		it(`navigation-menu/small-screen reaches every link at ${width} by ${height}, by Tab and by touch`, async () => {
			await page.viewport(width, height);
			// The size of the page, and not of the frame around it.
			const sideways = () => document.documentElement.scrollWidth;
			await mountIn(PHONE.width);
			expect(shows(list())).toBe(false);
			expect(sideways()).toBeLessThanOrEqual(width);
			await openList();
			expect(sideways()).toBeLessThanOrEqual(width);
			const reached = [];
			trigger("Products").focus();
			for (let n = 0; n < 12 && focused() !== "After"; n++) {
				if (document.activeElement!.matches("a")) {
					reached.push(focused());
				} else {
					await openSection(focused());
					expect(sideways()).toBeLessThanOrEqual(width);
				}
				expect(uncovered(), focused()).toBe(true);
				await userEvent.keyboard("{Tab}");
			}
			expect(reached).toEqual(DESTINATIONS);
		});

		it(`navigation-menu/small-screen follows every link at ${width} by ${height} with a tap`, async () => {
			await page.viewport(width, height);
			const followed: Array<string> = [];
			const note = (event: MouseEvent) => {
				const target = (event.target as Element).closest("a");
				if (target) {
					event.preventDefault();
					followed.push(target.textContent.trim());
				}
			};
			window.addEventListener("click", note, true);
			try {
				await withTouch(async () => {
					for (const [section, names] of [
						["Products", DESTINATIONS.slice(0, 3)],
						["Support", DESTINATIONS.slice(3, 5)],
						["", DESTINATIONS.slice(5)],
					] as const) {
						for (const name of names) {
							const view = await mountIn(PHONE.width);
							await tap(menuButton());
							await expect.poll(() => shows(list())).toBe(true);
							if (scripted()) {
								await expect.poll(() => list().hasAttribute("data-side")).toBe(true);
							}
							if (section) {
								await tap(trigger(section));
								await expect.poll(() => shows(panel(section))).toBe(true);
							}
							await tap(link(name));
							await expect.poll(() => followed.at(-1)).toBe(name);
							// Following it closes the list, where there's a script to.
							if (scripted()) {
								await expect.poll(() => shows(list())).toBe(false);
							}
							await view.unmount();
						}
					}
				});
			} finally {
				window.removeEventListener("click", note, true);
			}
			expect(followed).toEqual(DESTINATIONS);
		});
	}

	it(
		"navigation-menu/small-screen opens sections in place, several at a time, and the list closes them",
		interactive,
		async () => {
			await page.viewport(PHONE.width, PHONE.height);
			await mountIn(PHONE.width);
			await userEvent.click(menuButton());
			await expect.poll(() => expanded(menuButton())).toBe("true");
			expect(menuButton().getAttribute("aria-label")).toBe("Menu");
			await openSection("Products");
			await openSection("Support");
			expect(shows(panel("Products"))).toBe(true);
			expect($$("nav :popover-open")).toEqual([list()]);
			expect(trigger("Support").getBoundingClientRect().top).toBeGreaterThanOrEqual(
				panel("Products").getBoundingClientRect().bottom,
			);
			await userEvent.click(menuButton());
			await expect.poll(() => shows(list())).toBe(false);
			await expect.poll(() => expanded(menuButton())).toBe("false");
			await openList();
			expect(shows(panel("Products"))).toBe(false);
			expect(expanded(trigger("Products"))).toBe("false");
		},
	);

	it(
		"navigation-menu/small-screen closes what's open where the list starts or stops folding",
		interactive,
		async () => {
			await mount(NavigationMenuCase, { props: { scenario: "later" } });
			await openSection("Products");
			await page.viewport(700, SCREEN.height);
			await expect.poll(() => shows(menuButton())).toBe(true);
			await expect.poll(() => expanded(trigger("Products"))).toBe("false");
			await openList();
			await page.viewport(SCREEN.width, SCREEN.height);
			await expect.poll(() => list().matches(":popover-open")).toBe(false);
			expect(list().style).toHaveLength(0);

			await page.viewport(900, SCREEN.height);
			await openSection("Products");
			byId("fold").click();
			await expect.poll(() => shows(menuButton())).toBe(true);
			await expect.poll(() => expanded(trigger("Products"))).toBe("false");
		},
	);

	it(
		"navigation-menu/shared-vocabulary opens and closes the folded list with the open model",
		interactive,
		async () => {
			await page.viewport(PHONE.width, PHONE.height);
			await mountIn(PHONE.width, { scenario: "model" });
			const state = () => byId("state").textContent;
			// A script's press, so focus and the browser's own closing stay out of it.
			byId("flip").click();
			await expect.poll(() => shows(list())).toBe(true);
			expect(state()).toBe("open");
			expect(expanded(menuButton())).toBe("true");
			byId("flip").click();
			await expect.poll(() => shows(list())).toBe(false);
			expect(state()).toBe("closed");

			await userEvent.click(menuButton());
			await expect.poll(() => shows(list())).toBe(true);
			await expect.poll(state).toBe("open");
			await userEvent.keyboard("{Escape}");
			await expect.poll(state).toBe("closed");

			// A wide screen has no folded list to open.
			await page.viewport(SCREEN.width, SCREEN.height);
			await expect.poll(() => shows(menuButton())).toBe(false);
			byId("flip").click();
			await wait(100);
			expect(state()).toBe("closed");
			expect(list().matches(":popover-open")).toBe(false);
		},
	);

	it(
		"navigation-menu/shared-vocabulary starts with the folded list open, and does nothing on a wide screen",
		interactive,
		async () => {
			await page.viewport(PHONE.width, PHONE.height);
			const view = await mountIn(PHONE.width, { scenario: "opened" });
			await expect.poll(() => list().matches(":popover-open")).toBe(true);
			await expect.poll(() => list().getAttribute("data-side")).toBe("bottom");
			expect(expanded(menuButton())).toBe("true");
			await view.unmount();

			await page.viewport(SCREEN.width, SCREEN.height);
			await mountIn(SCREEN.width, { scenario: "opened" });
			await wait(100);
			expect(list().matches(":popover-open")).toBe(false);
			expect(shows(link("Pricing"))).toBe(true);
		},
	);

	it(
		"navigation-menu/router-links closes the section and moves the marks, with no page load",
		interactive,
		async () => {
			const address = location.href;
			for (const screen of [SCREEN, PHONE]) {
				await page.viewport(screen.width, screen.height);
				const small = screen === PHONE;
				const view = await mountIn(screen.width, { scenario: "router" });
				const marks = () =>
					$$("nav [aria-current]").map((element) => [
						element.textContent.trim(),
						element.getAttribute("aria-current"),
					]);
				expect(marks()).toEqual([
					["Products", "true"],
					["Headphones", "page"],
				]);
				if (small) {
					await openList();
				}
				await openSection("Support");
				expect(link("Help center").className).toBe("routed");
				await userEvent.click(link("Help center"));
				await expect.poll(marks).toEqual([
					["Support", "true"],
					["Help center", "page"],
				]);
				expect($$("nav :popover-open")).toEqual([]);
				expect(expanded(trigger("Support"))).toBe("false");
				expect(document.activeElement).toBe(small ? menuButton() : trigger("Support"));
				expect(location.href).toBe(address);
				await view.unmount();
			}
		},
	);

	it(
		"navigation-menu/router-links stays open when a link opens in a new tab",
		interactive,
		async () => {
			await mountScenario(NavigationMenuCase, "router");
			await openSection("Support");
			link("Help center").dispatchEvent(
				new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true }),
			);
			expect(shows(panel("Support"))).toBe(true);
		},
	);

	for (const [size, { width, height }] of Object.entries({ wide: SCREEN, small: PHONE })) {
		it(`navigation-menu/before-script opens every section with the browser alone at ${width}px`, async () => {
			await page.viewport(width, height);
			await mountIn(width);
			// On Astro nothing is connected. Elsewhere this is the page before its script has run.
			disconnectNavigation(nav());
			if (size === "small") {
				await userEvent.click(menuButton());
				await expect.poll(() => shows(list())).toBe(true);
			}
			for (const [label, first] of [
				["Products", "All products"],
				["Support", "Help center"],
			] as const) {
				await userEvent.click(trigger(label));
				await expect.poll(() => shows(link(first))).toBe(true);
				expect(panel(label).matches(":popover-open")).toBe(true);
				expect(panel(label).hasAttribute("data-side")).toBe(false);
				const box = panel(label).getBoundingClientRect();
				const button = trigger(label).getBoundingClientRect();
				// Hung from its button, on the screen.
				expect(box.top).toBeCloseTo(button.bottom + GAP, 0);
				expect(box.left).toBeGreaterThanOrEqual(0);
				expect(box.right).toBeLessThanOrEqual(width);
				if (size === "wide") {
					expect(box.left).toBeCloseTo(button.left, 0);
				}
				await pressKey(trigger(label));
				await expect.poll(() => shows(link(first))).toBe(false);
			}
		});
	}

	it(
		"navigation-menu/before-script keeps what people opened before the script ran",
		interactive,
		async () => {
			for (const screen of [SCREEN, PHONE]) {
				await page.viewport(screen.width, screen.height);
				const small = screen === PHONE;
				const view = await mountIn(screen.width);
				disconnectNavigation(nav());
				if (small) {
					menuButton().click();
				}
				trigger("Products").click();
				expect(panel("Products").matches(":popover-open")).toBe(true);
				expect(expanded(trigger("Products"))).toBe("false");
				expect(connectNavigation(nav(), false)).toBe(small);
				expect(expanded(trigger("Products"))).toBe("true");
				expect(shows(panel("Products"))).toBe(true);
				const placed = small ? list() : panel("Products");
				expect(placed.getAttribute("data-side")).toBe("bottom");
				await userEvent.click(trigger("Products"));
				await expect.poll(() => shows(panel("Products"))).toBe(false);
				expect(expanded(trigger("Products"))).toBe("false");
				await view.unmount();
			}
		},
	);

	it("navigation-menu/panel-fits hangs a panel from its button, inside the screen", async () => {
		await mountScenario(NavigationMenuCase, "plain");
		for (const direction of ["ltr", "rtl"]) {
			document.documentElement.dir = direction;
			await openSection("Support");
			const side = direction === "rtl" ? "right" : "left";
			const button = trigger("Support").getBoundingClientRect();
			await expect
				.poll(() => Math.abs(panel("Support").getBoundingClientRect()[side] - button[side]))
				.toBeLessThan(1);
			expect(panel("Support").getBoundingClientRect().top).toBeCloseTo(button.bottom + GAP, 0);
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => shows(panel("Support"))).toBe(false);
			expect(panel("Support").hasAttribute("data-side")).toBe(false);
		}
	});

	it(
		"navigation-menu/panel-fits scrolls a panel that's taller than the screen",
		interactive,
		async () => {
			await page.viewport(SCREEN.width, 200);
			await mountScenario(NavigationMenuCase, "wide");
			await openSection("Products");
			await expect
				.poll(() => panel("Products").getBoundingClientRect().bottom)
				.toBeLessThanOrEqual(200 - EDGE + 1);
			expect(panel("Products").scrollHeight).toBeGreaterThan(panel("Products").clientHeight);
			expect(panel("Products").getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
		},
	);

	it("navigation-menu/mirrors-in-rtl puts the row, the arrow and the mark on the other side", async () => {
		document.documentElement.dir = "rtl";
		await mountScenario(NavigationMenuCase, "plain");
		const left = (element: Element) => element.getBoundingClientRect().left;
		expect(left(trigger("Products"))).toBeGreaterThan(left(trigger("Support")));
		const arrow = trigger("Products").querySelector("svg")!;
		expect(left(arrow) - left(trigger("Products"))).toBeLessThan(
			trigger("Products").offsetWidth / 2,
		);
		await openSection("Products");
		const mark = getComputedStyle(link("Headphones"), "::after");
		expect(Number.parseFloat(mark.right)).toBe(0);
		expect(mark.borderRightWidth).toBe("3px");
	});

	it("navigation-menu/open-mark turns the arrow of an open section, in the row and in the folded list", async () => {
		await mountScenario(NavigationMenuCase, "plain");
		const arrow = (label: string) => getComputedStyle(trigger(label).querySelector("svg")!).rotate;
		for (const { width, height } of [SCREEN, PHONE]) {
			await page.viewport(width, height);
			if (width === PHONE.width) {
				await expect.poll(() => shows(menuButton())).toBe(true);
				await openList();
			}
			expect(arrow("Products")).toBe("none");
			await openSection("Products");
			await expect.poll(() => arrow("Products")).toBe("180deg");
			expect(arrow("Support")).toBe("none");
			await pressKey(trigger("Products"));
			await expect.poll(() => arrow("Products")).toBe("none");
		}
	});

	it("navigation-menu/current-mark, navigation-menu/target-size: draws a line, and gives a finger room", async () => {
		await mountScenario(NavigationMenuCase, "plain");
		expect(getComputedStyle(trigger("Products"), "::after").borderBottomWidth).toBe("3px");
		expect(getComputedStyle(trigger("Support"), "::after").content).toBe("none");
		await openSection("Products");
		for (const target of [...triggers(), ...links().filter(shows)]) {
			const { width, height } = target.getBoundingClientRect();
			expect(Math.min(width, height), target.textContent).toBeGreaterThanOrEqual(24);
		}
		await page.viewport(PHONE.width, PHONE.height);
		await expect.poll(() => shows(menuButton())).toBe(true);
		const { width, height } = menuButton().getBoundingClientRect();
		expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
	});

	it("navigation-menu/forced-colors keeps the edge and the mark, and the panel follows the theme", async () => {
		await mountScenario(NavigationMenuCase, "plain");
		await openSection("Products");
		const features = (values: Record<string, string>) =>
			cdp().send("Emulation.setEmulatedMedia", {
				features: Object.entries(values).map(([name, value]) => ({ name, value })),
			});
		const look = () => getComputedStyle(panel("Products"));
		const light = [look().backgroundColor, look().color];
		try {
			document.documentElement.classList.add("dark-theme");
			expect([look().backgroundColor, look().color]).not.toEqual(light);
			expect(look().backgroundColor).not.toBe(light[0]);
			document.documentElement.classList.remove("dark-theme");

			await features({ "forced-colors": "active" });
			expect(look().borderTopStyle).toBe("solid");
			expect(look().borderTopColor).toBe(look().color);
			const mark = getComputedStyle(link("Headphones"), "::after");
			expect(mark.borderInlineStartWidth).toBe("3px");
		} finally {
			document.documentElement.classList.remove("dark-theme");
			await features({});
		}
	});

	it(
		"navigation-menu/section-button starts closed when a section that was open comes back",
		interactive,
		async () => {
			await mount(NavigationMenuCase, { props: { scenario: "later" } });
			await openSection("Support");
			byId("less").click();
			await expect.poll(() => trigger("Support")).toBeUndefined();
			expect(expanded(trigger("Products"))).toBe("false");
			byId("less").click();
			await expect.poll(() => trigger("Support")).toBeDefined();
			expect(expanded(trigger("Support"))).toBe("false");
			expect(shows(panel("Support"))).toBe(false);
			await openSection("Support");
		},
	);

	it("stops listening to the page once it's gone", interactive, async () => {
		const view = await mountScenario(NavigationMenuCase, "plain");
		await openSection("Products");
		const gone = panel("Products");
		await view.unmount();
		const other = document.createElement("button");
		document.body.append(other);
		other.focus();
		other.remove();
		expect(gone.isConnected).toBe(false);
	});
});
