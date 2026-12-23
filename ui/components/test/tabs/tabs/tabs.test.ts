import {
	allowConsole,
	capturedConsole,
	currentTarget,
	describeTargets,
	it,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { tabsProblems } from "../../../src/components/tabs/panels";
import TabsCase from "./TabsCase.uf.tsx";
import type { TabsCaseProps } from "./TabsCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and before the script runs the recipe hides the closed panels. Spec
// files share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

const SCREEN = { width: 1280, height: 800 };
/** Resizes the page, and waits until it's laid out at that width. */
async function resize(width: number) {
	await page.viewport(width, SCREEN.height);
	await vi.waitFor(() => {
		if (window.innerWidth !== width) {
			throw new Error(`still ${window.innerWidth}px wide`);
		}
	});
}
const { pathname, search } = location;
beforeAll(() => resize(SCREEN.width));
afterEach(async () => {
	vi.restoreAllMocks();
	document.documentElement.removeAttribute("dir");
	history.replaceState(history.state, "", pathname + search);
	await resize(SCREEN.width);
});

type Page = Pick<View, "container">;
const mount = (scenario: NonNullable<TabsCaseProps["scenario"]>) =>
	mountScenario(TabsCase, scenario);

/** Lays the view out across a page this wide, since the test page is only as wide as what's in it. */
async function layOut(view: Page, width: number) {
	await resize(width);
	view.container.style.width = `${width - 16}px`;
	await frames();
}

const listOf = (view: Page, index = 0) =>
	view.container.querySelectorAll<HTMLElement>('[role="tablist"]')[index]!;
const rootOf = (view: Page, index = 0) => listOf(view, index).parentElement!;
const tabsOf = (view: Page, index = 0) => [
	...listOf(view, index).querySelectorAll<HTMLElement>('[role="tab"]'),
];
const textOf = (element: Element) => element.textContent.replaceAll(/\s+/g, " ").trim();
const tab = (view: Page, name: string) =>
	[...view.container.querySelectorAll<HTMLElement>('[role="tab"]')].find(
		(element) => textOf(element) === name,
	)!;
const button = (view: Page, name: string) =>
	[...view.container.querySelectorAll("button")].find((element) => textOf(element) === name)!;
const byId = (view: Page, id: string) =>
	view.container.querySelector<HTMLElement>(`[id="${CSS.escape(id)}"]`)!;
const panel = (view: Page, value: string) => byId(view, `account-${value}`);
/** The wrapper around a panel, which is what hides it. */
const item = (view: Page, value: string) => panel(view, value).parentElement!;
const field = (view: Page, value: string) => byId(view, `${value}-field`) as HTMLInputElement;
const openTabs = (view: Page) =>
	[...view.container.querySelectorAll('[role="tab"][aria-selected="true"]')].map(textOf);
const opens = (view: Page, ...names: Array<string>) =>
	expect.poll(() => openTabs(view)).toEqual(names);
const focused = () => (document.activeElement ? textOf(document.activeElement) : "");

/** Two frames, enough for anything that was going to happen to have happened. */
const frames = () =>
	new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

/** Follows a link to a fragment, and waits for the page to hear of it. */
async function follow(hash: string) {
	if (location.hash !== hash) {
		const heard = new Promise((resolve) =>
			window.addEventListener("hashchange", resolve, { once: true }),
		);
		location.hash = hash;
		await heard;
	}
	await frames();
}

/** Whether a key on a tab stops there. One that goes on scrolls the page, or is the browser's. */
const staysOnTab = (element: HTMLElement, key: string, init: KeyboardEventInit = {}) =>
	!element.dispatchEvent(
		new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
	);

describeTargets("tabs/tabs", () => {
	it(
		"renders each scenario the same on every target that runs in the page",
		interactive,
		async () => {
			expect.hasAssertions();
			for (const scenario of [
				"default",
				"vertical",
				"heading",
				"icons",
				"text",
				"nested",
				"sizes",
				"looks",
				"long",
				"attributes",
			] as const) {
				const view = await mount(scenario);
				expect(openTabs(view).length).toBeGreaterThan(0);
				await view.expectParity(scenario);
				await view.unmount();
			}
		},
	);

	// Roles, names and states.

	it(
		"tabs/role-and-name: finds the list, each tab and the open panel by role and name",
		interactive,
		async () => {
			const view = await mount("default");
			await expect.element(view.getByRole("tablist", { name: "Account" })).toBeInTheDocument();
			for (const name of ["Profile", "Billing", "Team", "Security"]) {
				await expect.element(view.getByRole("tab", { name })).toBeInTheDocument();
			}
			await expect.element(view.getByRole("tabpanel", { name: "Profile" })).toBeVisible();
			expect(textOf(panel(view, "profile"))).toContain("Profile settings");
		},
	);

	it("tabs/roles: the list holds only tabs, and each panel is a tabpanel", async () => {
		const view = await mount("default");
		expect([...listOf(view).children].map((child) => child.getAttribute("role"))).toEqual([
			"tab",
			"tab",
			"tab",
			"tab",
		]);
		for (const value of ["profile", "billing", "team", "security"]) {
			expect(panel(view, value).getAttribute("role")).toBe("tabpanel");
		}
	});

	it("tabs/list-named: takes the list's name from label, or from a heading", async () => {
		const labelled = await mount("default");
		expect(listOf(labelled).getAttribute("aria-label")).toBe("Account");
		await labelled.unmount();
		const view = await mount("heading");
		expect(listOf(view).getAttribute("aria-labelledby")).toBe("heading");
		expect(listOf(view).hasAttribute("aria-label")).toBe(false);
		await expect.element(view.getByRole("tablist", { name: "Your account" })).toBeInTheDocument();
	});

	it(
		"tabs/selected-state: gives every tab aria-selected, true on the open one alone",
		interactive,
		async () => {
			const view = await mount("default");
			const states = () => tabsOf(view).map((element) => element.getAttribute("aria-selected"));
			expect(states()).toEqual(["true", "false", "false", "false"]);
			await userEvent.click(tab(view, "Security"));
			await expect.poll(states).toEqual(["false", "false", "false", "true"]);
		},
	);

	it("tabs/panel-named: points each tab at its panel, and names each panel by its tab", async () => {
		const view = await mount("default");
		for (const element of tabsOf(view)) {
			const controlled = byId(view, element.getAttribute("aria-controls")!);
			expect(controlled.getAttribute("role")).toBe("tabpanel");
			expect(controlled.getAttribute("aria-labelledby")).toBe(element.id);
		}
	});

	it("tabs/orientation: says when the list is vertical, and leaves out the default", async () => {
		const horizontal = await mount("default");
		expect(listOf(horizontal).hasAttribute("aria-orientation")).toBe(false);
		await horizontal.unmount();
		const vertical = await mount("vertical");
		expect(listOf(vertical).getAttribute("aria-orientation")).toBe("vertical");
	});

	it(
		"tabs/one-panel-exposed: hides every closed panel, on the wrapper and never on the panel",
		interactive,
		async () => {
			const view = await mount("default");
			expect(view.getByRole("tabpanel").elements()).toHaveLength(1);
			expect(item(view, "profile").hasAttribute("hidden")).toBe(false);
			expect(item(view, "billing").getAttribute("hidden")).toBe("until-found");
			// A disabled tab's panel can't be found or linked to either.
			expect(item(view, "team").getAttribute("hidden")).toBe("");
			expect(view.container.querySelector('[role="tabpanel"][hidden]')).toBeNull();

			await userEvent.click(tab(view, "Billing"));
			await expect.poll(() => item(view, "profile").getAttribute("hidden")).toBe("until-found");
			expect(item(view, "billing").hasAttribute("hidden")).toBe(false);
			expect(view.getByRole("tabpanel").elements()).toHaveLength(1);
		},
	);

	it("tabs/icon-hidden: hides the leading slot, so the label is the tab's whole name", async () => {
		const view = await mount("icons");
		for (const element of tabsOf(view)) {
			const leading = element.querySelector('[data-slot="leading"]')!;
			expect(leading.getAttribute("aria-hidden")).toBe("true");
			expect(leading.querySelector("svg")).not.toBeNull();
		}
		await expect
			.element(view.getByRole("tab", { name: "Billing", exact: true }))
			.toBeInTheDocument();
	});

	it("tabs/badge-in-name: a count in the tab slot joins the tab's name", async () => {
		const view = await mount("icons");
		await expect
			.element(view.getByRole("tab", { name: "Profile 3 unread", exact: true }))
			.toBeInTheDocument();
	});

	it("a tab with no icon keeps no gap for one", async () => {
		const view = await mount("default");
		const leading = tab(view, "Billing").querySelector('[data-slot="leading"]')!;
		expect(getComputedStyle(leading).display).toBe("none");
	});

	// The keyboard.

	it(
		"tabs/one-tab-stop: Tab stops on the open tab alone, then goes to the panel",
		interactive,
		async () => {
			const view = await mount("picked");
			expect(tabsOf(view).map((element) => element.tabIndex)).toEqual([-1, 0, -1, -1]);
			button(view, "Before").focus();
			await userEvent.tab();
			expect(document.activeElement).toBe(tab(view, "Billing"));
			await userEvent.tab();
			expect(document.activeElement).toBe(panel(view, "billing"));
			await userEvent.tab();
			expect(document.activeElement).toBe(field(view, "billing"));
			await userEvent.tab();
			expect(focused()).toBe("After");
			await userEvent.tab({ shift: true });
			await userEvent.tab({ shift: true });
			await userEvent.tab({ shift: true });
			expect(document.activeElement).toBe(tab(view, "Billing"));
			await userEvent.tab({ shift: true });
			expect(focused()).toBe("Before");
		},
	);

	it(
		"tabs/one-tab-stop: in manual, Tab goes from a closed tab to the open panel, and back to the open tab",
		interactive,
		async () => {
			const view = await mount("manual");
			tab(view, "Profile").focus();
			await userEvent.keyboard("{End}");
			expect(focused()).toBe("Security");
			await frames();
			await userEvent.tab();
			expect(document.activeElement).toBe(panel(view, "profile"));
			await frames();
			await userEvent.tab({ shift: true });
			expect(focused()).toBe("Profile");
		},
	);

	it(
		"tabs/one-tab-stop: in manual, Shift+Tab from a closed tab leaves the list, and Tab comes back to the open one",
		interactive,
		async () => {
			const view = await mount("manual");
			tab(view, "Profile").focus();
			await userEvent.keyboard("{ArrowRight}");
			expect(focused()).toBe("Billing");
			await frames();
			await userEvent.tab({ shift: true });
			expect(focused()).toBe("Before");
			await frames();
			await userEvent.tab();
			expect(focused()).toBe("Profile");
		},
	);

	it(
		"tabs/one-tab-stop: keeps one when the open tab, which has focus, is removed",
		interactive,
		async () => {
			const view = await mount("driven");
			await userEvent.click(tab(view, "Security"));
			await opens(view, "Security");
			button(view, "Keep two").click();
			await opens(view, "Profile");
			await expect.poll(() => tabsOf(view).map((element) => element.tabIndex)).toEqual([0, -1]);
			await expect.poll(() => panel(view, "profile").checkVisibility()).toBe(true);
		},
	);

	it(
		"tabs/one-tab-stop: keeps one in a browser that says nothing when focus is removed",
		interactive,
		async () => {
			const view = await mount("driven");
			await userEvent.click(tab(view, "Security"));
			await opens(view, "Security");
			const silence = (event: Event) => event.stopImmediatePropagation();
			window.addEventListener("focusout", silence, true);
			button(view, "Keep two").click();
			await opens(view, "Profile");
			await frames();
			window.removeEventListener("focusout", silence, true);
			expect(tabsOf(view).map((element) => element.tabIndex)).toEqual([0, -1]);
		},
	);

	it(
		"tabs/panel-focus: gives every panel a place in the tab order once it's open",
		interactive,
		async () => {
			const view = await mount("text");
			for (const name of ["Profile", "Billing", "Security"]) {
				await userEvent.click(tab(view, name));
				await opens(view, name);
				await userEvent.tab();
				expect(document.activeElement).toBe(panel(view, name.toLowerCase()));
			}
		},
	);

	it("tabs/arrow-keys: Left and Right move between horizontal tabs", interactive, async () => {
		const view = await mount("default");
		tab(view, "Profile").focus();
		await userEvent.keyboard("{ArrowRight}");
		expect(focused()).toBe("Billing");
		await userEvent.keyboard("{ArrowLeft}");
		expect(focused()).toBe("Profile");
	});

	it(
		"tabs/arrow-keys: Left goes to the next tab where the page reads right to left",
		interactive,
		async () => {
			document.documentElement.dir = "rtl";
			const view = await mount("default");
			tab(view, "Profile").focus();
			await userEvent.keyboard("{ArrowLeft}");
			expect(focused()).toBe("Billing");
			await userEvent.keyboard("{ArrowRight}");
			expect(focused()).toBe("Profile");
		},
	);

	it(
		"tabs/vertical-keys: Up and Down move between vertical tabs, and Left and Right don't",
		interactive,
		async () => {
			const view = await mount("vertical");
			tab(view, "Profile").focus();
			await userEvent.keyboard("{ArrowDown}");
			expect(focused()).toBe("Billing");
			await userEvent.keyboard("{ArrowRight}{ArrowLeft}{ArrowLeft}");
			expect(focused()).toBe("Billing");
			await userEvent.keyboard("{ArrowUp}");
			expect(focused()).toBe("Profile");
		},
	);

	it(
		"tabs/vertical-keys: leaves Up and Down to the page in a horizontal list",
		interactive,
		async () => {
			const view = await mount("default");
			tab(view, "Profile").focus();
			expect(staysOnTab(tab(view, "Profile"), "ArrowDown")).toBe(false);
			expect(staysOnTab(tab(view, "Profile"), "ArrowUp")).toBe(false);
			expect(focused()).toBe("Profile");
		},
	);

	it("tabs/wraps: goes from the last tab to the first, and back", interactive, async () => {
		const view = await mount("default");
		tab(view, "Profile").focus();
		await userEvent.keyboard("{ArrowLeft}");
		expect(focused()).toBe("Security");
		await userEvent.keyboard("{ArrowRight}");
		expect(focused()).toBe("Profile");
	});

	it("tabs/home-end: Home and End go to the first and last tab", interactive, async () => {
		const view = await mount("picked");
		tab(view, "Billing").focus();
		await userEvent.keyboard("{End}");
		expect(focused()).toBe("Security");
		await userEvent.keyboard("{Home}");
		expect(focused()).toBe("Profile");
	});

	it("moves between tabs without scrolling the page", interactive, async () => {
		for (const [scenario, keys] of [
			["default", ["ArrowRight", "ArrowLeft", "Home", "End", " "]],
			["vertical", ["ArrowDown", "ArrowUp", "Home", "End", " "]],
		] as const) {
			const view = await mount(scenario);
			expect(keys.filter((key) => !staysOnTab(tab(view, "Profile"), key))).toEqual([]);
			await frames();
			await view.unmount();
		}
	});

	it(
		"tabs/modifier-keys: leaves a key pressed with a modifier to the browser",
		interactive,
		async () => {
			const view = await mount("default");
			tab(view, "Profile").focus();
			for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
				for (const key of ["ArrowRight", "End", " "]) {
					expect(staysOnTab(tab(view, "Profile"), key, { [modifier]: true })).toBe(false);
				}
			}
			expect(focused()).toBe("Profile");
			expect(openTabs(view)).toEqual(["Profile"]);
		},
	);

	it(
		"tabs/modifier-keys: leaves a press with a modifier to the browser, like opening a new one",
		interactive,
		async () => {
			const view = await mount("default");
			const prevented: Array<boolean> = [];
			const seen = (event: MouseEvent) => {
				prevented.push(event.defaultPrevented);
				// Or the browser would follow the link.
				event.preventDefault();
			};
			document.addEventListener("click", seen);
			for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
				tab(view, "Billing").dispatchEvent(
					new MouseEvent("click", { [modifier]: true, bubbles: true, cancelable: true }),
				);
			}
			document.removeEventListener("click", seen);
			expect(prevented).toEqual([false, false, false, false]);
			await frames();
			expect(openTabs(view)).toEqual(["Profile"]);
		},
	);

	it("leaves the keys pressed inside a panel alone", interactive, async () => {
		const view = await mount("default");
		field(view, "profile").focus();
		await userEvent.keyboard("a b{Home}{ArrowRight}");
		expect(document.activeElement).toBe(field(view, "profile"));
		expect(field(view, "profile").value).toBe("a b");
		expect(openTabs(view)).toEqual(["Profile"]);
	});

	// Opening a tab.

	it("tabs/activation: opens a tab as the arrows reach it, by default", interactive, async () => {
		const view = await mount("default");
		tab(view, "Profile").focus();
		await userEvent.keyboard("{ArrowRight}");
		await opens(view, "Billing");
	});

	it(
		"tabs/activation: waits for Enter, Space or a press when it's manual",
		interactive,
		async () => {
			const view = await mount("manual");
			tab(view, "Profile").focus();
			await userEvent.keyboard("{ArrowRight}");
			await frames();
			expect(focused()).toBe("Billing");
			expect(openTabs(view)).toEqual(["Profile"]);
			await userEvent.keyboard("{Enter}");
			await opens(view, "Billing");
			await userEvent.keyboard("{End} ");
			await opens(view, "Security");
			await userEvent.click(tab(view, "Profile"));
			await opens(view, "Profile");
		},
	);

	it(
		"tabs/activation: opens the tab the last key reached, however fast they come",
		interactive,
		async () => {
			const view = await mount("picked");
			const press = (name: string, key: string) =>
				tab(view, name).dispatchEvent(
					new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
				);
			// Both before a render, so the page still shows Billing as open.
			press("Billing", "Home");
			press("Profile", "ArrowRight");
			await frames();
			expect(focused()).toBe("Billing");
			expect(openTabs(view)).toEqual(["Billing"]);
		},
	);

	it("tabs/keeps-focus: leaves focus on the tab that opened", interactive, async () => {
		const view = await mount("default");
		await userEvent.click(tab(view, "Billing"));
		await opens(view, "Billing");
		expect(focused()).toBe("Billing");
		await userEvent.keyboard("{End}");
		await opens(view, "Security");
		expect(focused()).toBe("Security");
	});

	it("tabs/disabled-reachable: the arrows reach a disabled tab", interactive, async () => {
		const view = await mount("picked");
		tab(view, "Billing").focus();
		await userEvent.keyboard("{ArrowRight}");
		await frames();
		expect(focused()).toBe("Team");
		expect(tab(view, "Team").getAttribute("aria-disabled")).toBe("true");
		expect(openTabs(view)).toEqual(["Billing"]);
	});

	it(
		"tabs/disabled-inert: a disabled tab has no href, and only value opens it",
		interactive,
		async () => {
			const view = await mount("driven");
			expect(tab(view, "Team").hasAttribute("href")).toBe(false);
			tab(view, "Team").click();
			tab(view, "Team").focus();
			await userEvent.keyboard("{Enter} ");
			await follow("#account-team");
			await follow("#team-field");
			item(view, "team").dispatchEvent(new Event("beforematch", { bubbles: true }));
			await frames();
			expect(openTabs(view)).toEqual(["Billing"]);
			expect(view.emitted("valueChange")).toEqual([]);

			await userEvent.click(button(view, "Open Team"));
			await opens(view, "Team");
			await expect.poll(() => panel(view, "team").checkVisibility()).toBe(true);
		},
	);

	// Panels and links.

	it("tabs/keeps-state: keeps what people typed in a panel that closes", interactive, async () => {
		const view = await mount("default");
		const typed = field(view, "profile");
		await userEvent.type(typed, "Ada");
		await userEvent.click(tab(view, "Billing"));
		await expect.poll(() => typed.checkVisibility({ contentVisibilityAuto: true })).toBe(false);
		expect(typed.isConnected).toBe(true);
		await userEvent.click(tab(view, "Profile"));
		await opens(view, "Profile");
		expect(field(view, "profile")).toBe(typed);
		expect(typed.value).toBe("Ada");
	});

	// No test can press Ctrl+F, so this sends the event the browser sends on a match.
	it("tabs/find-in-page: opens the panel the browser finds a match in", interactive, async () => {
		const view = await mount("default");
		item(view, "security").dispatchEvent(new Event("beforematch", { bubbles: true }));
		await opens(view, "Security");
		await expect.poll(() => item(view, "security").hasAttribute("hidden")).toBe(false);
	});

	it(
		"tabs/linkable: opens the panel the address points at, as it mounts and after",
		interactive,
		async () => {
			history.replaceState(history.state, "", "#account-billing");
			const view = await mount("default");
			await opens(view, "Billing");
			expect(view.emitted("valueChange")).toEqual([["billing"]]);
			await follow("#account-security");
			await opens(view, "Security");
			await expect.poll(() => panel(view, "security").checkVisibility()).toBe(true);
		},
	);

	// Nuxt's router empties the address while a page starts, and puts it back with no hashchange. The
	// panel isn't in the page yet when the test sets the address, so the test says what `:target` would.
	it(
		"tabs/linkable: opens the panel the page was loaded at, when a router has cleared the address",
		interactive,
		async () => {
			const query = document.querySelector.bind(document);
			vi.spyOn(document, "querySelector").mockImplementation((selector: string) =>
				query(selector === ":target" ? "#account-billing" : selector),
			);
			const view = await mount("default");
			await opens(view, "Billing");
		},
	);

	it(
		"tabs/linkable: opens nothing for an address that names no panel, or can't be decoded",
		interactive,
		async () => {
			for (const hash of ["#50%", "#nowhere", "#%E0%A4%A"]) {
				history.replaceState(history.state, "", hash);
				const view = await mount("default");
				window.dispatchEvent(new HashChangeEvent("hashchange"));
				await frames();
				expect(openTabs(view)).toEqual(["Profile"]);
				await view.unmount();
			}
		},
	);

	it("tabs/linkable: finds a panel whose id the address has to encode", interactive, async () => {
		const view = await mount("encoded");
		await follow(`#${encodeURIComponent("account-größe")}`);
		await opens(view, "Größe");
		await follow("#account-50%25");
		await opens(view, "Half");
	});

	it(
		"tabs/linkable: opens the panel where the browser can't reveal a hidden one itself",
		interactive,
		async () => {
			const view = await mount("encoded");
			// The address changes with no `beforematch`, as in a browser with no `hidden="until-found"`.
			history.replaceState(history.state, "", `#${encodeURIComponent("account-größe")}`);
			window.dispatchEvent(new HashChangeEvent("hashchange"));
			await opens(view, "Größe");
			// This one's id has the "%25" itself, so the address matches it as it's written.
			history.replaceState(history.state, "", "#account-50%25");
			window.dispatchEvent(new HashChangeEvent("hashchange"));
			await opens(view, "Half");
		},
	);

	it(
		"tabs/link-inside-panel: opens the panel around whatever the address points at",
		interactive,
		async () => {
			history.replaceState(history.state, "", "#billing-field");
			const view = await mount("default");
			await opens(view, "Billing");
			await follow("#security-field");
			await opens(view, "Security");
		},
	);

	it(
		"tabs/link-inside-panel: opens every panel around it when tabs are nested",
		interactive,
		async () => {
			const view = await mount("nested");
			await follow("#year-price");
			await opens(view, "Billing", "Yearly");
			await expect.poll(() => byId(view, "year-price").checkVisibility()).toBe(true);

			// The inner tabs' keys and presses stay theirs.
			await userEvent.click(tab(view, "Monthly"));
			await opens(view, "Billing", "Monthly");
			await userEvent.keyboard("{ArrowRight}{Home}");
			await frames();
			expect(openTabs(view)).toEqual(["Billing", "Monthly"]);
			expect(tab(view, "Billing").tabIndex).toBe(0);
		},
	);

	it(
		"tabs/press-keeps-url: changes neither the address nor the history on a plain press",
		interactive,
		async () => {
			const view = await mount("default");
			const { length } = history;
			const { href } = location;
			await userEvent.click(tab(view, "Billing"));
			await userEvent.keyboard("{ArrowLeft}{Enter}{End} ");
			await opens(view, "Security");
			expect(location.href).toBe(href);
			expect(history.length).toBe(length);
			expect(tab(view, "Billing").getAttribute("href")).toBe("#account-billing");
		},
	);

	it("tabs/before-script: every enabled tab is a link to its panel, and Astro's work with no script", async () => {
		const view = await mount("default");
		expect(tabsOf(view).map((element) => element.getAttribute("href"))).toEqual([
			"#account-profile",
			"#account-billing",
			null,
			"#account-security",
		]);
		expect(textOf(panel(view, "security"))).toContain("Security settings");
		if (currentTarget() !== "astro") {
			return;
		}

		// Astro's markup is what every target's server sends.
		expect(view.container.querySelector("[hidden]")).toBeNull();
		expect(tabsOf(view).map((element) => element.tabIndex)).toEqual([0, 0, -1, 0]);
		const shown = () =>
			["profile", "billing", "team", "security"].filter((value) =>
				panel(view, value).checkVisibility(),
			);
		expect(shown()).toEqual(["profile"]);
		tab(view, "Security").focus();
		await follow("#account-security");
		expect(shown()).toContain("security");
	});

	it("stops listening to the address once it's gone", interactive, async () => {
		const added = vi.spyOn(window, "addEventListener");
		const view = await mount("default");
		const call = added.mock.calls.find(([type]) => type === "hashchange")!;
		const { signal } = call[2] as AddEventListenerOptions;
		expect(signal!.aborted).toBe(false);
		await view.unmount();
		expect(signal!.aborted).toBe(true);
	});

	// The API and the markup.

	it("tabs/controllable: works unbound", interactive, async () => {
		const view = await mount("unbound");
		expect(openTabs(view)).toEqual(["Profile"]);
		await userEvent.click(tab(view, "Billing"));
		await opens(view, "Billing");
		await expect.poll(() => panel(view, "billing").checkVisibility()).toBe(true);
	});

	it(
		"tabs/controllable: reports each change once, and none for the open tab",
		interactive,
		async () => {
			const view = await mount("default");
			await userEvent.click(tab(view, "Profile"));
			await userEvent.click(tab(view, "Billing"));
			await opens(view, "Billing");
			await userEvent.click(tab(view, "Billing"));
			await userEvent.keyboard("{End}");
			await opens(view, "Security");
			expect(view.emitted("valueChange")).toEqual([["billing"], ["security"]]);
		},
	);

	it(
		"tabs/controllable: follows value, and says nothing when the page changes it",
		interactive,
		async () => {
			const view = await mount("driven");
			expect(openTabs(view)).toEqual(["Billing"]);
			await userEvent.click(button(view, "Open Security"));
			await opens(view, "Security");
			await expect.poll(() => panel(view, "security").checkVisibility()).toBe(true);
			expect(view.emitted("valueChange")).toEqual([["security"]]);
		},
	);

	it(
		"tabs/controllable: opens a tab again after the page moved to another",
		interactive,
		async () => {
			const view = await mount("driven");
			await userEvent.click(tab(view, "Profile"));
			await opens(view, "Profile");
			await userEvent.click(button(view, "Open Security"));
			await opens(view, "Security");
			await userEvent.click(tab(view, "Profile"));
			await opens(view, "Profile");
		},
	);

	it(
		"tabs/controllable: reports a tab the page refuses each time it's pressed",
		interactive,
		async () => {
			const view = await mount("refused");
			const asked = () =>
				view.emitted("valueChange").filter(([value]) => value === "billing").length;
			await userEvent.click(tab(view, "Billing"));
			await expect.poll(asked).toBe(1);
			await opens(view, "Profile");
			await userEvent.click(tab(view, "Billing"));
			await expect.poll(asked).toBe(2);
			await opens(view, "Profile");
			expect(panel(view, "billing").checkVisibility()).toBe(false);
		},
	);

	it("opens the first tab when all are disabled", async () => {
		const view = await mount("disabled");
		expect(openTabs(view)).toEqual(["Team"]);
	});

	it("renders with no tabs, and picks one up when they arrive", interactive, async () => {
		const view = await mount("late");
		expect(tabsOf(view)).toHaveLength(0);
		await userEvent.click(button(view, "Add tabs"));
		await opens(view, "Profile");
		await expect.poll(() => item(view, "billing").getAttribute("hidden")).toBe("until-found");
		await userEvent.click(tab(view, "Billing"));
		await opens(view, "Billing");
	});

	it(
		"tabs/root-attributes: puts attributes, classes and listeners on the root",
		interactive,
		async () => {
			const view = await mount("attributes");
			const root = rootOf(view);
			expect(root.classList.contains("tabs")).toBe(true);
			expect(root.classList.contains("settings")).toBe(true);
			expect(root.dataset.testid).toBe("settings");
			expect(root.title).toBe("Your settings");
			root.dispatchEvent(new AnimationEvent("animationend", { bubbles: true }));
			await expect.poll(() => view.emitted("rootEnd")).toHaveLength(1);
		},
	);

	it("tabs/root-attributes: puts what names or describes the list on the list", async () => {
		const view = await mount("heading");
		expect(listOf(view).getAttribute("aria-labelledby")).toBe("heading");
		expect(listOf(view).getAttribute("aria-describedby")).toBe("hint");
		expect(rootOf(view).hasAttribute("aria-labelledby")).toBe(false);
		expect(rootOf(view).hasAttribute("aria-describedby")).toBe(false);
	});

	it(
		"tabs/dev-warnings: warns about a list with no name, a repeated value, a bad id and a value no tab has",
		interactive,
		async () => {
			allowConsole(/^\[ITabs\] /, "each scenario makes a mistake the Tabs warn about");
			const said = async (scenario: "default" | "heading" | "nameless" | "spaces" | "unknown") => {
				const from = capturedConsole().length;
				const view = await mount(scenario);
				const opened = openTabs(view);
				await view.unmount();
				const messages = capturedConsole()
					.slice(from)
					.map(({ message }) => message)
					.filter((message) => message.startsWith("[ITabs]"));
				return { messages, opened };
			};
			expect((await said("default")).messages).toEqual([]);
			expect((await said("heading")).messages).toEqual([]);
			expect((await said("nameless")).messages).toEqual([expect.stringContaining("no name")]);
			expect((await said("spaces")).messages).toEqual([
				expect.stringContaining('"my account"'),
				expect.stringContaining('"two words"'),
				expect.stringContaining('""'),
			]);
			// Svelte stops at a repeated key before the Tabs can say so, so this asks for the message.
			const profile = { value: "profile", label: "Profile" };
			expect(tabsProblems("account", [profile, profile], "profile", true)).toEqual([
				expect.stringContaining('"profile"'),
			]);
			const unknown = await said("unknown");
			expect(unknown.messages).toEqual([expect.stringContaining('"nowhere"')]);
			// The first one people can open.
			expect(unknown.opened).toEqual(["Profile"]);
		},
	);

	it(
		"tabs/deterministic-dom: makes every id from id, and opening a tab changes no element",
		interactive,
		async () => {
			const view = await mount("default");
			const elements = () => [...rootOf(view).querySelectorAll("*")];
			const before = elements();
			const ids = before.map((element) => element.id);
			expect(ids.filter((id) => id && !id.endsWith("-field"))).toEqual([
				"account-tab-profile",
				"account-tab-billing",
				"account-tab-team",
				"account-tab-security",
				"account-profile",
				"account-billing",
				"account-team",
				"account-security",
			]);
			await userEvent.click(tab(view, "Security"));
			await opens(view, "Security");
			expect(elements()).toHaveLength(before.length);
			expect(elements().every((element, index) => element === before[index])).toBe(true);
			expect(elements().map((element) => element.id)).toEqual(ids);
		},
	);

	it("tabs/data-attributes: names its parts with data-slot, and puts its state in data attributes", async () => {
		const view = await mount("vertical");
		expect(rootOf(view).dataset).toMatchObject({
			orientation: "vertical",
			activation: "automatic",
			size: "md",
		});
		const slots = new Set(
			[...rootOf(view).querySelectorAll<HTMLElement>("[data-slot]")].map(
				(element) => element.dataset.slot,
			),
		);
		expect([...slots]).toEqual(["list", "tab", "leading", "panels", "item", "panel"]);
		expect(item(view, "profile").dataset.state).toBe("open");
		expect(item(view, "billing").dataset.state).toBe("closed");
	});

	// The look, in a real browser with the theme's stylesheet.

	it("tabs/target-size: every tab is at least 24 by 24 pixels at each size", async () => {
		const view = await mount("sizes");
		for (const [index, least] of [32, 40, 48].entries()) {
			for (const element of tabsOf(view, index)) {
				const { width, height } = element.getBoundingClientRect();
				expect(width).toBeGreaterThanOrEqual(24);
				expect(height).toBeGreaterThanOrEqual(least);
			}
		}
	});

	it("tabs/fits-screen: tabs wrap onto more rows, and a long label wraps, at 320px", async () => {
		const view = await mount("long");
		await layOut(view, 320);
		const rows = new Set(tabsOf(view).map((element) => element.offsetTop));
		expect(rows.size).toBeGreaterThan(3);
		for (const element of tabsOf(view)) {
			expect(element.getBoundingClientRect().right).toBeLessThanOrEqual(320);
			expect(element.scrollWidth).toBeLessThanOrEqual(element.clientWidth);
		}
		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
	});

	it("tabs/vertical-stacks: vertical tabs sit beside their panel, and above it in a column at 320px", async () => {
		const view = await mount("vertical");
		await layOut(view, SCREEN.width);
		const box = (element: Element) => element.getBoundingClientRect();
		const panels = rootOf(view).querySelector('[data-slot="panels"]')!;
		expect(box(panels).left).toBeGreaterThanOrEqual(box(listOf(view)).right);
		await layOut(view, 320);
		expect(box(panels).top).toBeGreaterThanOrEqual(box(listOf(view)).bottom);
		const lefts = new Set(tabsOf(view).map((element) => box(element).left));
		expect(lefts.size).toBe(1);
	});

	it("tabs/open-mark: only the open tab has a mark, on its edge that faces the panel", async () => {
		for (const [scenario, edge] of [
			["looks", "borderBlockEndWidth"],
			["vertical", "borderInlineEndWidth"],
		] as const) {
			const view = await mount(scenario);
			for (const element of view.container.querySelectorAll('[role="tab"]')) {
				const mark = getComputedStyle(element, "::after");
				const isOpen = element.getAttribute("aria-selected") === "true";
				expect(mark.content).toBe(isOpen ? '""' : "none");
				if (isOpen) {
					expect(mark[edge]).toBe("2px");
				}
			}
			await view.unmount();
		}
	});

	it("tabs/follows-direction: the list starts on the right, and a vertical mark is on the left", async () => {
		document.documentElement.dir = "rtl";
		const view = await mount("vertical");
		await layOut(view, SCREEN.width);
		const panels = rootOf(view).querySelector('[data-slot="panels"]')!;
		expect(panels.getBoundingClientRect().right).toBeLessThanOrEqual(
			listOf(view).getBoundingClientRect().left,
		);
		const mark = getComputedStyle(tab(view, "Profile"), "::after");
		expect(mark.borderLeftWidth).toBe("2px");
		expect(mark.borderRightWidth).toBe("0px");
	});
});
