import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import { afterEach, expect } from "vitest";
import { userEvent } from "vitest/browser";

import NavigationMenuBaseCase from "./NavigationMenuBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
afterEach(() => history.replaceState(null, "", location.pathname + location.search));

const $$ = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector));
const nav = () => $$("nav")[0]!;
const list = () => $$('nav > [data-slot="list"]')[0]!;
const trigger = (label: string) =>
	$$('nav [data-slot="trigger"]').find((one) => one.textContent.trim() === label)!;
const marks = (value: string) =>
	$$(`nav [aria-current="${value}"]`).map((element) => element.textContent.trim());

describeTargets("navigation-menu/navigation-menu-base", () => {
	it("navigation-menu/deterministic-dom renders each scenario the same on every target", async () => {
		for (const scenario of ["plain", "named", "mine", "twice"]) {
			const view = await mountScenario(NavigationMenuBaseCase, scenario);
			await view.expectParity(scenario);
			const first = view.html();
			await view.unmount();
			const again = await mountScenario(NavigationMenuBaseCase, scenario);
			expect(again.html()).toBe(first);
			await again.unmount();
		}
	});

	it("navigation-menu/lists-of-links is a navigation with lists of links, and no menu roles", async () => {
		await mountScenario(NavigationMenuBaseCase, "plain");
		const lists = $$("nav ul");
		expect(lists).toHaveLength(4);
		for (const one of lists) {
			expect(one.getAttribute("role")).toBe("list");
		}
		expect($$("nav a").map((link) => link.getAttribute("href"))).toEqual([
			"#products",
			"#headphones",
			"#speakers",
			"#help",
			"#pricing",
		]);
		expect($$('nav [role^="menu"], nav [aria-haspopup]')).toEqual([]);
	});

	it("navigation-menu/section-button has a button for each section, with its panel right after it", async () => {
		const view = await mountScenario(NavigationMenuBaseCase, "plain");
		for (const label of ["Products", "Support"]) {
			const button = trigger(label);
			expect(button.localName).toBe("button");
			expect(button.getAttribute("aria-expanded")).toBe("false");
			const panel = button.nextElementSibling!;
			expect(panel.id).toBe(button.getAttribute("popovertarget"));
			expect(panel.getAttribute("popover")).toBe("auto");
			expect(panel.getAttribute("tabindex")).toBe("-1");
		}
		// Or a Dialog around it would start on a list that isn't open.
		expect(list().hasAttribute("tabindex")).toBe(false);
		const sound = $$('nav [data-slot="group-label"]')[0]!;
		expect(sound.nextElementSibling!.getAttribute("aria-labelledby")).toBe(sound.id);
		expect(view.container.querySelectorAll(":popover-open")).toHaveLength(0);
	});

	it("navigation-menu/unique-name is named Main, in your words, or by an element of the page", async () => {
		const view = await mountScenario(NavigationMenuBaseCase, "plain");
		await expect.element(view.getByRole("navigation")).toHaveAccessibleName("Main");
		await view.unmount();
		const mine = await mountScenario(NavigationMenuBaseCase, "mine");
		await expect.element(mine.getByRole("navigation")).toHaveAccessibleName("Hilfe");
		await mine.unmount();
		const named = await mountScenario(NavigationMenuBaseCase, "named");
		await expect.element(named.getByRole("navigation")).toHaveAccessibleName("Shop");
	});

	it("navigation-menu/current-page, navigation-menu/current-section: marks one link, which keeps its href, and its section", async () => {
		await mountScenario(NavigationMenuBaseCase, "twice");
		expect(marks("page")).toEqual(["Headphones"]);
		expect($$('nav [aria-current="page"]')[0]!.getAttribute("href")).toBe("#headphones");
		expect(marks("true")).toEqual(["Products"]);
	});

	it("navigation-menu/app-says-where marks nothing on its own, whatever the page's address is", async () => {
		history.replaceState(null, "", "#pricing");
		const view = await mount(NavigationMenuBaseCase, { props: {} });
		expect($$("nav [aria-current]")).toEqual([]);
		await view.unmount();
		await mount(NavigationMenuBaseCase, { props: { current: "#help" } });
		expect(marks("page")).toEqual(["Help center"]);
		expect(marks("true")).toEqual(["Support"]);
	});

	it("navigation-menu/data-attributes marks every part with data-slot, in order", async () => {
		await mountScenario(NavigationMenuBaseCase, "plain");
		expect(nav().dataset.collapse).toBe("md");
		const parts = $$("nav [data-slot]").map((element) => element.dataset.slot);
		// Each link's own part is the Link's.
		expect(parts.filter((part) => part !== "label")).toEqual([
			"toggle",
			"list",
			"item",
			"trigger",
			"panel",
			"group",
			"links",
			"group",
			"group-label",
			"links",
			"description",
			"item",
			"trigger",
			"panel",
			"group",
			"links",
			"item",
		]);
	});

	it(
		"navigation-menu/shared-vocabulary lets a button of yours open the list, and works with no stylesheet",
		interactive,
		async () => {
			await mountScenario(NavigationMenuBaseCase, "mine");
			const browse = $$('button[id="browse"]')[0]!;
			await userEvent.click(browse);
			await expect.poll(() => list().matches(":popover-open")).toBe(true);
			await expect.poll(() => list().getAttribute("tabindex")).toBe("-1");
			await userEvent.click(trigger("Support"));
			const panel = trigger("Support").nextElementSibling as HTMLElement;
			await expect.poll(() => panel.checkVisibility()).toBe(true);
			expect(trigger("Support").getAttribute("aria-expanded")).toBe("true");
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => panel.checkVisibility()).toBe(false);
			expect(document.activeElement).toBe(trigger("Support"));
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => list().matches(":popover-open")).toBe(false);
			expect(document.activeElement).toBe(browse);
		},
	);

	it(
		"navigation-menu/dev-warnings warns when it has no name, or a section has no links",
		interactive,
		async () => {
			allowConsole(/\[INavigationMenu\]/, "the warnings this test looks for");
			const warnings = () =>
				capturedConsole()
					.map(({ message }) => message)
					.filter((message) => message.includes("[INavigationMenu]"));
			const named = await mountScenario(NavigationMenuBaseCase, "named");
			expect(warnings()).toEqual([]);
			await named.unmount();
			const unnamed = await mount(NavigationMenuBaseCase, { props: { scenario: "unnamed" } });
			expect(warnings()).toHaveLength(1);
			expect(warnings()[0]).toContain("has no name");
			await unnamed.unmount();
			await mount(NavigationMenuBaseCase, { props: { scenario: "hollow" } });
			expect(warnings()).toHaveLength(2);
			expect(warnings()[1]).toContain('"Shop" has no links');
		},
	);
});
