import { allowConsole, describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import { expect, vi } from "vitest";
import { userEvent } from "vitest/browser";

import {
	bar,
	field,
	frames,
	interactive,
	isOpen,
	nameOf,
	part,
	searchButton,
	stops,
} from "../page";
import NavbarBaseCase from "./NavbarBaseCase.uf.tsx";

describeTargets("navbar/navbar-base", () => {
	it("navbar/deterministic-dom, navbar/landmarks: renders each scenario the same on every target", async () => {
		for (const scenario of ["plain", "sticky", "none"]) {
			const view = await mountScenario(NavbarBaseCase, scenario);
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("navbar/order has one order, whatever order you write the slots in", async () => {
		const view = await mount(NavbarBaseCase);
		expect([...bar().children].map((child) => (child as HTMLElement).dataset.slot)).toEqual([
			"brand",
			"navigation",
			"search-toggle",
			"search",
			"actions",
		]);
		expect(stops().map(nameOf)).toEqual(["Acme", "Pricing", "Search", "Cart"]);
		await view.unmount();
	});

	it("navbar/optional-parts, navbar/data-attributes: renders no part without a slot, and no color of its own", async () => {
		const view = await mount(NavbarBaseCase, { props: { scenario: "none" } });
		expect(bar().childElementCount).toBe(0);
		expect(bar().dataset.position).toBe("static");
		expect(bar().dataset.color).toBeUndefined();
		await view.unmount();
	});

	it(
		"navbar/search-name warns about a button that opens nothing or has no name",
		interactive,
		async () => {
			allowConsole(/\[INavbar\]/, "the warnings this test looks for");
			const warn = vi.spyOn(console, "warn");
			const warnings = () =>
				warn.mock.calls.map(([text]) => String(text)).filter((text) => text.includes("[INavbar]"));
			for (const [scenario, text] of [
				["plain", ""],
				["unwired", "doesn't open the search"],
				["unnamed", "has no name"],
				["image", ""],
				["elsewhere", ""],
				["late", ""],
			] as const) {
				warn.mockClear();
				const view = await mount(NavbarBaseCase, { props: { scenario } });
				await frames();
				expect(warnings(), scenario).toHaveLength(text ? 1 : 0);
				if (text) {
					expect(warnings()[0]).toContain(text);
				}
				await view.unmount();
			}
			warn.mockRestore();
		},
	);

	it(
		"navbar/search-name opens the search from a button that comes later",
		interactive,
		async () => {
			const view = await mount(NavbarBaseCase, { props: { scenario: "late" } });
			expect(part("search-toggle").querySelector("button")).toBeNull();
			await view.rerender({ scenario: "late", ready: true });
			await view.expectParity("late-ready");
			await expect.poll(() => nameOf(searchButton())).toBe("Suche");
			searchButton().focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => isOpen()).toBe(true);
			expect(document.activeElement).toBe(field());
			await userEvent.keyboard("{Escape}");
			expect(document.activeElement).toBe(searchButton());
			await view.unmount();
		},
	);
});
