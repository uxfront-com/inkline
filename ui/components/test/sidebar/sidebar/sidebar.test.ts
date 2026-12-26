import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount as mountCase,
	mountScenario,
} from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";

import SidebarLanguages from "../../../src/components/sidebar/examples/SidebarLanguages.example.uf.tsx";
import { changedGroups } from "../../../src/components/sidebar/layer";
import SidebarCase from "./SidebarCase.uf.tsx";
import type { SidebarCaseProps } from "./SidebarCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

const WIDE = { width: 1280, height: 700 };
const PHONE = { width: 320, height: 640 };
/** WCAG 1.4.10's screen: 1280 by 1024 at 400% zoom. */
const ZOOMED = { width: 320, height: 256 };
const RAIL = 48;
const PANEL = 256;

// A client router's part: it takes the link's click. The case's page never loads another.
const route = (event: Event) => {
	if ((event.target as Element).closest("a")) {
		event.preventDefault();
	}
};
const resize = ({ width, height }: typeof WIDE) => page.viewport(width, height);

// The test page loads no styles, and the stylesheet decides what shows. Spec files share a page, so it
// leaves with the last test here.
let sheet: Element | null = null;
const extra = document.createElement("style");
beforeAll(async () => {
	await resize(WIDE);
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
	// The harness shows a case at its content's width, and an app is as wide as its screen.
	extra.textContent = ".app { max-width: calc(100vw - 2rem); } #account { color: inherit; }";
	document.head.append(extra);
	document.addEventListener("click", route);
});
afterEach(async () => {
	document.documentElement.removeAttribute("dir");
	await cdp().send("Emulation.setEmulatedMedia", { features: [] });
	await resize(WIDE);
	window.scrollTo(0, 0);
});
afterAll(() => {
	sheet?.remove();
	extra.remove();
	document.removeEventListener("click", route);
});

const find = (selector: string) => {
	const found = document.querySelector<HTMLElement>(selector);
	expect(found, selector).not.toBeNull();
	return found!;
};
const root = () => find("nav#app");
const part = (id: string) => find(`:is(a, summary, button)[id="app-${id}"]`);
const slot = (name: string) => find(`nav#app [data-slot="${name}"]`);
const group = (id: string) => part(id).parentElement as HTMLDetailsElement;
const action = (label: string) => find(`[aria-label="More for ${label}"]`);
const dialog = () => find("dialog") as HTMLDialogElement;
const menu = () => slot("open");
const state = () => find("#state").textContent;
const focused = () => document.activeElement?.id;
const shows = (element: Element) => element.checkVisibility();
const widthOf = (element: Element) => Math.round(element.getBoundingClientRect().width);
const marked = (element: Element) => getComputedStyle(element, "::before").content === '""';
/** Enough for a change that was going to happen to have done it. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 100));
/** Waits until nothing in the page moves any more, like the width of a fold. */
const still = () =>
	expect
		.poll(() => document.getAnimations().filter((each) => each.playState === "running"))
		.toEqual([]);

/** The contrast of an element's text with what's behind it, from the colors the browser computed. */
function contrastOf(element: Element): number {
	const behind = (at: Element | null): string => {
		const color = at ? getComputedStyle(at).backgroundColor : "rgb(255, 255, 255)";
		return color === "rgba(0, 0, 0, 0)" ? behind(at!.parentElement) : color;
	};
	// The tokens are `oklch()`, and a canvas turns any color into red, green and blue.
	const canvas = document.createElement("canvas").getContext("2d")!;
	const luminance = (color: string) => {
		canvas.fillStyle = color;
		canvas.fillRect(0, 0, 1, 1);
		const [red, green, blue] = [...canvas.getImageData(0, 0, 1, 1).data].map((channel) => {
			const value = channel / 255;
			return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
		});
		return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
	};
	const [dark, light] = [getComputedStyle(element).color, behind(element)]
		.map(luminance)
		.sort((a, b) => a - b);
	return (light! + 0.05) / (dark! + 0.05);
}

const mount = (props: SidebarCaseProps = {}) => mountCase(SidebarCase, { props });

async function press(element: HTMLElement, key = "{Enter}") {
	element.focus();
	await userEvent.keyboard(key);
}

// The browser's debugging protocol makes a real touch. It counts from the outer page's corner, and the
// test page is in a frame, which can be scaled.
async function tap(element: HTMLElement) {
	element.scrollIntoView({ block: "nearest" });
	const { left, top, width, height } = element.getBoundingClientRect();
	const frame = window.frameElement as HTMLElement | null;
	const box = frame?.getBoundingClientRect();
	const scale = frame && box ? box.width / frame.offsetWidth : 1;
	const x = (box?.left ?? 0) + (left + width / 2) * scale;
	const y = (box?.top ?? 0) + (top + height / 2) * scale;
	await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: true });
	try {
		await cdp().send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
		await cdp().send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
	} finally {
		await cdp().send("Emulation.setTouchEmulationEnabled", { enabled: false });
	}
}

/** What `Tab` lands on in the sidebar, in order, from the button before it. */
async function tabStops(limit = 40) {
	const stops: Array<string> = [];
	find("#swap").focus();
	while (stops.length < limit) {
		await userEvent.tab();
		const at = document.activeElement;
		if (!at || !root().contains(at)) {
			break;
		}
		stops.push(at.id || (at.getAttribute("aria-label") ?? ""));
	}
	return stops;
}

async function openDrawer() {
	await press(menu());
	await expect.poll(() => dialog().matches(":modal")).toBe(true);
	await still();
}

describeTargets("sidebar/sidebar", () => {
	it("sidebar/deterministic-dom renders the same props the same on every target", async () => {
		for (const scenario of ["default", "page"]) {
			const view = await mountScenario(SidebarCase, scenario);
			await settle();
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	// A Tooltip becomes a popover in the page, so the rail's differ where no code runs there.
	it(
		"sidebar/deterministic-dom renders the rail the same on every target that runs in the page",
		interactive,
		async () => {
			const view = await mountScenario(SidebarCase, "folded");
			await settle();
			await view.expectParity("folded");
			await expect.element(view.locator).toHaveNoAxeViolations();
		},
	);

	it("sidebar/landmark is a navigation with lists of links in it, and no menu roles", async () => {
		await mount();
		expect(root().tagName).toBe("NAV");
		await expect
			.element(page.getByRole("navigation", { name: "Workspace", exact: true }))
			.toBeVisible();
		expect(root().querySelectorAll('ul[role="list"] > li > a[href]')).toHaveLength(6);
		expect(root().querySelector('[role^="menu"], [role="tree"]')).toBeNull();
	});

	it("sidebar/unique-name takes its name from the app, and starts every id with its own", async () => {
		await mount({ label: "Acme" });
		expect(root().getAttribute("aria-label")).toBe("Acme");
		const own = [...root().querySelectorAll("[id]")].filter((each) => each.id !== "account");
		expect(own.filter((each) => !each.id.startsWith("app-"))).toEqual([]);
	});

	it("sidebar/badge-in-words reads a badge's meaning in its link's name", async () => {
		await mount();
		for (const name of ["Inbox 3 unread", "Sales New"]) {
			await expect.element(page.getByRole("link", { name, exact: true })).toBeVisible();
		}
	});

	it("sidebar/actions-beside-links puts an action after its link, and never inside it", async () => {
		await mount();
		expect(root().querySelector("a button, summary button, a a")).toBeNull();
		expect(part("home").nextElementSibling?.contains(action("Home"))).toBe(true);
	});

	it("sidebar/group-button opens a group from a button alone, with its links right after it", async () => {
		await mount();
		const summary = part("settings");
		expect(summary.tagName).toBe("SUMMARY");
		expect(summary.querySelector("a, button, h1, h2, h3, h4, h5, h6")).toBeNull();
		expect(summary.nextElementSibling?.querySelectorAll("a[href]")).toHaveLength(2);
	});

	it("sidebar/closed-is-hidden keeps a closed group's links out of Tab's and a screen reader's reach", async () => {
		await mount();
		expect(await tabStops()).toEqual([
			"app-toggle",
			"app-home",
			"More for Home",
			"app-inbox",
			"More for Inbox",
			"app-reports",
			"app-sales",
			"app-traffic",
			"app-settings",
			"account",
		]);
		expect(page.getByRole("link", { name: "Billing" }).query()).toBeNull();
		expect(page.getByRole("link", { name: "Traffic" }).query()).not.toBeNull();
	});

	it(
		"sidebar/closed-is-hidden keeps a closed Drawer's links out of reach too",
		interactive,
		async () => {
			await resize(PHONE);
			await mount();
			expect(await tabStops()).toEqual(["Menu"]);
			await openDrawer();
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => dialog().open).toBe(false);
			await still();
			expect(await tabStops()).toEqual(["Menu"]);
			expect(page.getByRole("link", { name: "Home" }).query()).toBeNull();
		},
	);

	it("sidebar/current-page marks one link, which keeps its href", async () => {
		await mount();
		const here = root().querySelectorAll('[aria-current="page"]');
		expect([...here].map((each) => each.getAttribute("href"))).toEqual(["#sales"]);
		expect(marked(part("sales"))).toBe(true);
	});

	it("sidebar/current-page marks nothing when no link goes there", async () => {
		await mount({ start: "#elsewhere" });
		expect(root().querySelector("[aria-current]")).toBeNull();
	});

	it("sidebar/current-group marks the group's button, which starts open", async () => {
		await mount();
		expect(part("reports").getAttribute("aria-current")).toBe("true");
		expect(group("reports").open).toBe(true);
		expect(part("settings").hasAttribute("aria-current")).toBe(false);
		// Only what shows where people are has the bar: here, the link.
		expect(marked(part("reports"))).toBe(false);
	});

	it(
		"sidebar/current-group has the bar on the group's button while its link is out of sight",
		interactive,
		async () => {
			await mount();
			await press(part("reports"));
			await expect.poll(() => shows(part("sales"))).toBe(false);
			expect(marked(part("reports"))).toBe(true);
			await press(part("reports"));
			await expect.poll(() => shows(part("sales"))).toBe(true);
			await press(part("toggle"));
			await expect.poll(state).toContain("folded, ");
			expect(marked(part("reports"))).toBe(true);
		},
	);

	// The page's own stylesheet has a color and an underline for every hovered link, which no recipe sees.
	it("sidebar/contrast holds on a link under the pointer, on every panel", async () => {
		for (const color of ["light", "dark", "neutral"] as const) {
			for (const variant of ["solid", "soft", "subtle"] as const) {
				const view = await mount({ color, variant });
				for (const id of ["home", "sales"]) {
					await userEvent.hover(part(id));
					await expect.poll(() => part(id).matches(":hover")).toBe(true);
					const { textDecorationLine } = getComputedStyle(part(id));
					const name = `${id} on ${color}, ${variant}`;
					expect(contrastOf(part(id)), name).toBeGreaterThanOrEqual(4.5);
					expect(textDecorationLine, name).toBe("none");
				}
				await view.unmount();
			}
		}
	});

	it("sidebar/contrast holds on a link under the pointer in the Drawer", interactive, async () => {
		await resize(PHONE);
		for (const color of ["light", "dark", "neutral"] as const) {
			for (const variant of ["solid", "soft", "subtle"] as const) {
				const view = await mount({ color, variant });
				await openDrawer();
				for (const id of ["home", "sales"]) {
					await userEvent.hover(part(id));
					await expect.poll(() => part(id).matches(":hover")).toBe(true);
					const name = `${id} on ${color}, ${variant}`;
					expect(contrastOf(part(id)), name).toBeGreaterThanOrEqual(4.5);
				}
				await view.unmount();
			}
		}
	});

	it("sidebar/app-says-where marks what the app says, whatever the address is", async () => {
		const address = location.href;
		history.replaceState(null, "", "#home");
		try {
			await mount();
			await settle();
			expect(find('[aria-current="page"]').id).toBe("app-sales");
		} finally {
			history.replaceState(null, "", address);
		}
	});

	it(
		"sidebar/toggle-button folds from a button in the panel whose name stays the same",
		interactive,
		async () => {
			await mount();
			const toggle = part("toggle");
			expect(slot("panel").contains(toggle)).toBe(true);
			expect([toggle.tagName, toggle.getAttribute("aria-expanded")]).toEqual(["BUTTON", "true"]);
			await press(toggle);
			await expect.poll(() => toggle.getAttribute("aria-expanded")).toBe("false");
			await expect.poll(() => widthOf(root())).toBe(RAIL);
			expect(toggle.getAttribute("aria-label")).toBe("Sidebar");
			expect(focused()).toBe("app-toggle");
			await press(toggle, " ");
			await expect.poll(() => widthOf(root())).toBe(PANEL);
			expect(state()).toBe("unfolded, groups: , closed");
		},
	);

	it(
		"sidebar/keep-focus moves focus to the button when a fold hides what has it",
		interactive,
		async () => {
			for (const from of [() => part("sales"), () => action("Home")]) {
				const view = await mount();
				from().focus();
				find("#fold").click();
				await expect.poll(focused).toBe("app-toggle");
				expect(shows(part("toggle"))).toBe(true);
				await view.unmount();
			}
		},
	);

	it("sidebar/keep-focus leaves focus on a link that's still there", interactive, async () => {
		await mount();
		part("home").focus();
		find("#fold").click();
		await expect.poll(state).toContain("folded, ");
		await settle();
		expect(focused()).toBe("app-home");
	});

	it(
		"sidebar/rail-names keeps every item's name on the rail, and its element",
		interactive,
		async () => {
			const view = await mount();
			const home = part("home");
			await press(part("toggle"));
			await expect.poll(() => widthOf(root())).toBe(RAIL);
			for (const name of ["Home", "Inbox 3 unread"]) {
				await expect.element(page.getByRole("link", { name, exact: true })).toBeInTheDocument();
			}
			for (const id of ["reports", "settings"]) {
				expect(part(id).textContent).toContain(id === "reports" ? "Reports" : "Settings");
			}
			expect(part("home")).toBe(home);
			await expect.element(view.locator).toHaveNoAxeViolations();
		},
	);

	it(
		"sidebar/rail-tooltips shows a name on focus and on hover, only on the rail",
		interactive,
		async () => {
			await mount();
			const tips = () =>
				[...root().querySelectorAll('[data-state="open"]')].map((each) => each.textContent);
			part("inbox").focus();
			await settle();
			expect(tips()).toEqual([]);
			await press(part("toggle"));
			await expect.poll(() => root().querySelectorAll("[data-placement]").length).toBe(4);
			await userEvent.tab();
			await expect.poll(tips).toEqual(["Home"]);
			await userEvent.keyboard("{Escape}");
			await expect.poll(tips).toEqual([]);
			await userEvent.hover(part("inbox"));
			await expect.poll(tips).toEqual(["Inbox, 3 unread"]);
			await userEvent.unhover(part("inbox"));
		},
	);

	it(
		"sidebar/rail-tooltips shows none on a small screen, where a saved fold draws no rail",
		interactive,
		async () => {
			await resize(PHONE);
			await mount({ folded: true, drawer: false });
			await settle();
			expect(root().querySelector("[data-placement]")).toBeNull();
			expect(widthOf(part("home").querySelector('[data-slot="label"]')!)).toBeGreaterThan(20);
		},
	);

	it(
		"sidebar/rail-groups unfolds with the group open, by keyboard and by touch",
		interactive,
		async () => {
			for (const act of [press, tap]) {
				const view = await mount({ folded: true });
				await settle();
				expect(widthOf(root())).toBe(RAIL);
				await act(part("settings"));
				await expect.poll(state).toBe("unfolded, groups: settings, closed");
				await expect.poll(() => shows(part("billing"))).toBe(true);
				await expect.poll(() => widthOf(root())).toBe(PANEL);
				if (act === press) {
					expect(focused()).toBe("app-settings");
				}
				await view.unmount();
			}
		},
	);

	it(
		"sidebar/rail-groups unfolds when the browser opens a group, as find in page does",
		interactive,
		async () => {
			for (const [id, link] of [
				["settings", "billing"],
				["reports", "sales"],
			] as const) {
				const view = await mount({ folded: true });
				await settle();
				group(id).open = true;
				await expect.poll(state).toBe(`unfolded, groups: ${id}, closed`);
				await expect.poll(() => widthOf(root())).toBe(PANEL);
				expect(shows(part(link))).toBe(true);
				await view.unmount();
			}
		},
	);

	it("closes the group again when the app keeps the sidebar folded", interactive, async () => {
		await mount({ folded: true, refuses: true });
		await settle();
		group("settings").open = true;
		await expect.poll(() => group("settings").open).toBe(false);
		await settle();
		expect(root().hasAttribute("data-collapsed")).toBe(true);
		expect(widthOf(root())).toBe(RAIL);
	});

	it("sidebar/no-single-key folds for no letter on its own", interactive, async () => {
		await mount();
		part("home").focus();
		await userEvent.keyboard("b[BracketLeft]s");
		await settle();
		expect(state()).toContain("unfolded");
	});

	it(
		"sidebar/small-screen reaches every link from the Menu button, by keyboard and by touch",
		interactive,
		async () => {
			for (const screen of [PHONE, ZOOMED]) {
				for (const act of [press, tap]) {
					await resize(screen);
					const view = await mount({ folded: true, extra: 6 });
					await settle();
					await act(menu());
					await expect.poll(() => dialog().matches(":modal")).toBe(true);
					await still();
					expect(document.querySelectorAll('[data-slot="panel"]')).toHaveLength(1);
					expect(menu().getAttribute("aria-expanded")).toBe("true");
					await act(part("settings"));
					await expect.poll(() => shows(part("billing"))).toBe(true);
					const links = [...dialog().querySelectorAll<HTMLElement>("a[href]")];
					expect(links).toHaveLength(13);
					for (const link of links) {
						link.focus();
						expect(focused()).toBe(link.id);
						const { left, top, width, height } = link.getBoundingClientRect();
						const at = document.elementFromPoint(left + width / 2, top + height / 2);
						expect(link.contains(at), link.id).toBe(true);
					}
					expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
					await view.unmount();
				}
			}
		},
	);

	it("sidebar/small-screen passes axe with the Drawer open", interactive, async () => {
		await resize(PHONE);
		const view = await mount();
		await openDrawer();
		expect(dialog().contains(document.activeElement)).toBe(true);
		await expect.element(view.locator).toHaveNoAxeViolations();
		await expect
			.element(page.getByRole("dialog", { name: "Workspace", exact: true }))
			.toBeVisible();
	});

	it(
		"sidebar/drawer closes when people follow a link, by keyboard and by touch",
		interactive,
		async () => {
			for (const act of [press, tap]) {
				await resize(PHONE);
				const view = await mount();
				await openDrawer();
				await act(part("traffic"));
				await expect.poll(state).toContain("closed");
				await expect.poll(() => dialog().open).toBe(false);
				await expect.poll(() => document.activeElement).toBe(menu());
				await view.unmount();
			}
		},
	);

	it("sidebar/drawer stays open for a link that opens somewhere else", interactive, async () => {
		await resize(PHONE);
		await mount();
		await openDrawer();
		part("traffic").dispatchEvent(
			new MouseEvent("click", { bubbles: true, cancelable: true, metaKey: true }),
		);
		await settle();
		expect(dialog().open).toBe(true);
	});

	it(
		"sidebar/drawer closes on Escape and from its button, and opens again",
		interactive,
		async () => {
			await resize(PHONE);
			await mount();
			await openDrawer();
			await userEvent.keyboard("{Escape}");
			await expect.poll(state).toContain("closed");
			await still();
			await openDrawer();
			await press(find('dialog [data-slot="close"]'));
			await expect.poll(state).toContain("closed");
			await still();
			await openDrawer();
			expect(shows(part("sales"))).toBe(true);
		},
	);

	it(
		"goes back to the page when the screen gets wide, with focus on the current page",
		interactive,
		async () => {
			await resize(PHONE);
			await mount();
			await openDrawer();
			await resize(WIDE);
			await expect.poll(() => slot("panel").closest("dialog")).toBeNull();
			await expect.poll(focused).toBe("app-sales");
			expect(dialog().open).toBe(false);
			expect(state()).toContain("closed");
		},
	);

	it(
		"leaves focus alone when the screen gets wide after the Drawer has closed",
		interactive,
		async () => {
			await resize(PHONE);
			await mount();
			await openDrawer();
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => dialog().open).toBe(false);
			await still();
			find("#go").focus();
			await resize(WIDE);
			await expect.poll(() => slot("panel").closest("dialog")).toBeNull();
			await settle();
			expect(focused()).toBe("go");
		},
	);

	it(
		"opens nothing on a wide screen, and opens from the start on a small one",
		interactive,
		async () => {
			const view = await mount({ opened: true });
			await expect.poll(state).toContain("closed");
			expect(dialog().open).toBe(false);
			await view.unmount();
			await resize(PHONE);
			await mount({ opened: true });
			await expect.poll(() => dialog().matches(":modal")).toBe(true);
			await expect.poll(() => shows(part("sales"))).toBe(true);
		},
	);

	it(
		"keeps its links when the app takes the Drawer away and brings it back",
		interactive,
		async () => {
			await resize(PHONE);
			await mount();
			await openDrawer();
			find("#swap").click();
			await expect.poll(() => document.querySelector("dialog")).toBeNull();
			await expect.poll(() => shows(part("sales"))).toBe(true);
			expect(state()).toContain("closed");
			find("#swap").click();
			await expect.poll(() => shows(menu())).toBe(true);
			await openDrawer();
			expect(shows(part("sales"))).toBe(true);
		},
	);

	it("sidebar/first-paint is at its saved width as it's drawn, and stays there", async () => {
		for (const folded of [true, false]) {
			const view = await mount({ folded });
			const width = folded ? RAIL : PANEL;
			expect(widthOf(root())).toBe(width);
			await settle();
			expect(widthOf(root())).toBe(width);
			await view.unmount();
		}
	});

	it("sidebar/first-paint folds with a details of the app's own open in the footer", async () => {
		await mount({ folded: true, start: "#home" });
		const own = document.createElement("details");
		own.open = true;
		own.append(document.createElement("summary"));
		slot("footer").append(own);
		expect(widthOf(root())).toBe(RAIL);
		own.remove();
	});

	// A copy of the page's markup has no script, like the page before it runs.
	it("sidebar/before-script gives a group on a saved fold the room for its links", async () => {
		await mount({ folded: true, start: "#home" });
		const before = root().cloneNode(true) as HTMLElement;
		root().after(before);
		expect(widthOf(before)).toBe(RAIL);
		before.querySelector("details")!.open = true;
		expect(widthOf(before)).toBe(PANEL);
		const link = before.querySelector('[id="app-sales"]')!;
		expect(shows(link)).toBe(true);
		expect(widthOf(link)).toBeGreaterThan(RAIL);
		before.remove();
	});

	it("sidebar/before-script keeps a group people opened, when a framework closes it as it starts", async () => {
		await mount({ start: "#home" });
		const before = root().cloneNode(true) as HTMLElement;
		root().after(before);
		const details = before.querySelector("details")!;
		expect(changedGroups(before, [])).toEqual([]);
		const said = new Promise((resolve) => details.addEventListener("toggle", resolve));
		details.open = true;
		expect(changedGroups(before, [])).toEqual([["reports", true]]);
		await said;
		details.open = false;
		expect(changedGroups(before, [])).toEqual([["reports", true]]);
		before.remove();
	});

	it("sidebar/before-script opens each group with no script", async () => {
		await mount();
		await press(part("settings"));
		for (const id of ["sales", "traffic", "members", "billing"]) {
			await expect.poll(() => shows(part(id))).toBe(true);
		}
	});

	it("sidebar/before-script has every link in the page at 320 pixels, with no Drawer", async () => {
		await resize(PHONE);
		await mount({ drawer: false });
		await press(part("settings"));
		for (const link of root().querySelectorAll("a[href]")) {
			expect(shows(link), link.id).toBe(true);
		}
		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
	});

	it(
		"sidebar/router-links hears every link, and a route keeps the fold, the groups and the scroll",
		interactive,
		async () => {
			await mount({ extra: 40 });
			await press(part("settings"));
			await expect.poll(state).toContain("groups: settings");
			const list = slot("content");
			const [panel, sales, reports] = [slot("panel"), part("sales"), part("reports")];
			const before = list.scrollTop;
			expect(before).toBeGreaterThan(0);
			find("#go").click();
			await expect
				.poll(() => root().querySelector('[aria-current="page"]')?.id)
				.toBe("app-billing");
			await settle();
			expect(list.scrollTop).toBe(before);
			expect([slot("panel") === panel, part("sales") === sales]).toEqual([true, true]);
			expect(reports.hasAttribute("aria-current")).toBe(false);
			expect(part("settings").getAttribute("aria-current")).toBe("true");
			expect([group("reports").open, group("settings").open]).toEqual([true, true]);
			expect(state()).toContain("unfolded");
		},
	);

	it(
		"sidebar/router-links opens the group a route goes to, and leaves the one people closed",
		interactive,
		async () => {
			await mount();
			await press(part("reports"));
			await expect.poll(() => group("reports").open).toBe(false);
			find("#go").click();
			await expect.poll(() => group("settings").open).toBe(true);
			await settle();
			expect(group("reports").open).toBe(false);
			// It was closed for as long as they were there. A later route to a page in it opens it again.
			find("#go").click();
			await expect.poll(() => group("reports").open).toBe(true);
			expect(shows(part("sales"))).toBe(true);
		},
	);

	it(
		"sidebar/current-in-view scrolls the list to the current page as it loads, and never the page",
		interactive,
		async () => {
			await mount({ extra: 40 });
			await settle();
			const box = slot("content").getBoundingClientRect();
			const at = part("sales").getBoundingClientRect();
			expect([at.top >= box.top, at.bottom <= box.bottom]).toEqual([true, true]);
			expect(window.scrollY).toBe(0);
		},
	);

	it("sidebar/not-covered keeps the header and the footer off the link that has focus", async () => {
		await mount({ extra: 40 });
		for (const link of slot("content").querySelectorAll<HTMLElement>("a[href], summary")) {
			if (!shows(link)) {
				continue;
			}
			link.focus();
			const { left, top, width, height } = link.getBoundingClientRect();
			for (const y of [top + 2, top + height - 2]) {
				expect(link.contains(document.elementFromPoint(left + width / 2, y)), link.id).toBe(true);
			}
		}
	});

	it("sidebar/app-stores keeps nothing itself", interactive, async () => {
		const stored = () => [localStorage.length, sessionStorage.length, document.cookie];
		const before = stored();
		await mount();
		await press(part("toggle"));
		await expect.poll(state).toContain("folded, ");
		await press(part("settings"));
		await expect.poll(state).toBe("unfolded, groups: settings, closed");
		expect(stored()).toEqual(before);
	});

	it(
		"sidebar/dev-warnings warns about no name, an id used twice and no icon on the rail",
		interactive,
		async () => {
			allowConsole(/^\[ISidebar\] /, "each case makes a mistake the sidebar warns about");
			allowConsole(/^\[IDialog\] has no title/, "the Drawer takes its title from the empty label");
			const said = async (props: SidebarCaseProps) => {
				const from = capturedConsole().length;
				const view = await mount(props);
				await settle();
				await view.unmount();
				return capturedConsole()
					.slice(from)
					.map(({ message }) => message)
					.filter((message) => message.startsWith("[ISidebar]"));
			};
			expect(await said({})).toEqual([]);
			expect(await said({ label: " " })).toEqual([expect.stringContaining("has no name")]);
			expect(await said({ twice: true })).toEqual([expect.stringContaining('the id "home"')]);
			expect(await said({ bare: true })).toEqual([expect.stringContaining('"Home" has none')]);
			expect(await said({ bare: true, collapsible: false })).toEqual([]);
		},
	);

	it("sidebar/data-attributes marks its parts, its size and its fold", async () => {
		await mount({ folded: true, size: "lg" });
		const names = [...root().querySelectorAll("[data-slot]")].map((each) =>
			each.getAttribute("data-slot"),
		);
		const expected =
			"bar open panel header toggle content section heading list item link icon label badge badge-label action group trigger chevron sublist footer";
		for (const name of expected.split(" ")) {
			expect(names).toContain(name);
		}
		expect([root().dataset.size, root().dataset.collapsed, root().dataset.drawer]).toEqual([
			"lg",
			"",
			"",
		]);
	});

	it("sidebar/mirrors-in-rtl puts badges, actions, nested lists and the edge on the other side", async () => {
		await mountCase(SidebarLanguages, { props: {} });
		const sides = (lang: string) => {
			const nav = find(`nav#languages-${lang}`);
			const side = (name: string) => {
				const each = nav.querySelector(`[data-slot="${name}"]`)!;
				const [box, item] = [each, each.closest("li")!].map((one) => one.getBoundingClientRect());
				return box!.left - item!.left > item!.right - box!.right ? "right" : "left";
			};
			const line = (element: Element) => {
				const { borderLeftWidth, borderRightWidth } = getComputedStyle(element);
				return `${Number.parseFloat(borderLeftWidth) > 0 ? "left" : ""}${Number.parseFloat(borderRightWidth) > 0 ? "right" : ""}`;
			};
			return [
				side("badge"),
				side("action"),
				line(nav.querySelector('[data-slot="sublist"]')!),
				line(nav),
			];
		};
		expect(sides("de")).toEqual(["right", "right", "left", "right"]);
		expect(sides("ar")).toEqual(["left", "left", "right", "left"]);
		const flip = (lang: string) =>
			getComputedStyle(find(`nav#languages-${lang} [data-slot="toggle"] svg`)).scale;
		expect([flip("de"), flip("ar")]).toEqual(["none", "-1 1"]);
	});

	it("sidebar/long-names wraps a long name, and keeps the panel's width", async () => {
		await mountCase(SidebarLanguages, { props: {} });
		const nav = find("nav#languages-de");
		expect(widthOf(nav)).toBe(PANEL);
		for (const label of nav.querySelectorAll('[data-slot="label"]')) {
			expect(label.scrollWidth, label.textContent ?? "").toBeLessThanOrEqual(label.clientWidth + 1);
		}
	});

	it("sidebar/target-size gives every link and button 24 by 24 pixels, open and folded", async () => {
		for (const props of [{ size: "sm" }, { size: "sm", folded: true }] as const) {
			const view = await mount(props);
			for (const each of root().querySelectorAll('[data-slot="panel"] :is(a, summary, button)')) {
				if (!shows(each) || each.id === "account") {
					continue;
				}
				const { width, height } = each.getBoundingClientRect();
				expect(Math.min(width, height), each.id).toBeGreaterThanOrEqual(24);
			}
			await view.unmount();
		}
	});

	// The harness stops every transition, so this reads the stylesheet.
	it("sidebar/reduced-motion folds with a transition only for people who haven't asked for less", async () => {
		await mount();
		const conditions: Array<string> = [];
		const read = (rule: CSSRule, selector: string, media: string) => {
			const style = "selectorText" in rule ? (rule as CSSStyleRule) : undefined;
			const own = style?.selectorText ?? selector;
			const condition = "conditionText" in rule ? String(rule.conditionText) : media;
			if (own.startsWith("nav.sidebar") && (rule as CSSStyleRule).style?.transition) {
				conditions.push(condition);
			}
			for (const inner of (rule as CSSGroupingRule).cssRules ?? []) {
				read(inner, own, condition);
			}
		};
		for (const rule of (sheet as HTMLStyleElement).sheet?.cssRules ?? []) {
			read(rule, "", "");
		}
		// The sidebar's width and a group's arrow.
		const allowed = "(prefers-reduced-motion: no-preference)";
		expect(conditions).toEqual([allowed, allowed]);
	});

	// The recipes' own promise to people who don't use the component.
	it("sidebar recipes leave a sidebar built by hand as it is, on a nav as on an aside", async () => {
		const { sidebarRecipe } = await import("virtual:styleframe");
		const own = document.createElement("style");
		own.textContent = ".by-hand-fixed { position: fixed; }";
		document.head.append(own);
		const lookOf = (tag: string, name: string) => {
			const element = document.createElement(tag);
			element.className = `${sidebarRecipe({})} ${name}`;
			document.body.append(element);
			const style = getComputedStyle(element);
			const { position, width, height, maxHeight, overflow, borderWidth, transitionProperty } =
				style;
			const look = {
				position,
				width,
				height,
				maxHeight,
				overflow,
				borderWidth,
				transitionProperty,
			};
			element.remove();
			return look;
		};
		for (const size of [WIDE, PHONE]) {
			await resize(size);
			const aside = lookOf("aside", "by-hand");
			expect([aside.position, aside.width]).toEqual(["static", `${PANEL}px`]);
			expect(lookOf("nav", "by-hand")).toEqual(aside);
			expect(lookOf("nav", "by-hand-fixed").position).toBe("fixed");
		}
		own.remove();
	});

	it("sidebar/forced-colors keeps the edge, the mark and the focus ring", async () => {
		await cdp().send("Emulation.setEmulatedMedia", {
			features: [{ name: "forced-colors", value: "active" }],
		});
		await mount();
		expect(getComputedStyle(root()).borderInlineEndWidth).toBe("1px");
		expect(getComputedStyle(part("sales"), "::before").borderInlineStartWidth).toBe("3px");
		find("#swap").focus();
		await userEvent.tab();
		expect(getComputedStyle(part("toggle")).outlineStyle).toBe("solid");
	});
});
