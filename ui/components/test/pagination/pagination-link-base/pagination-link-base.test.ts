import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";

import PaginationLinkBaseCase from "./PaginationLinkBaseCase.uf.tsx";

const links = (view: Pick<View, "container">) => [
	...view.container.querySelectorAll<HTMLAnchorElement>("a"),
];

describeTargets("pagination/pagination-link-base", () => {
	it("renders the same on every target, with no axe violations", async () => {
		const view = await mountScenario(PaginationLinkBaseCase, "default");
		await view.expectParity("default");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("pagination/data-attributes: says what each one is and where it goes, in Inkline's Link", async () => {
		const view = await mountScenario(PaginationLinkBaseCase, "default");
		expect(
			links(view).map((link) => [link.getAttribute("href"), link.dataset.kind, link.dataset.page]),
		).toEqual([
			[null, "previous", "0"],
			["#p", "page", "1"],
			["#p", "page", "2"],
			["#p", "next", "2"],
		]);
		// The Link's own part, around what's inside.
		for (const link of links(view)) {
			expect(link.querySelectorAll(':scope > [data-slot="label"]')).toHaveLength(1);
		}
	});

	it("pagination/ends-keep-focus: a disabled one has no address, and is a link that takes focus", async () => {
		const view = await mountScenario(PaginationLinkBaseCase, "default");
		const [previous, current, , next] = links(view);
		expect(
			["role", "aria-disabled", "tabindex"].map((name) => previous!.getAttribute(name)),
		).toEqual(["link", "true", "0"]);
		for (const link of [current!, next!]) {
			expect(["role", "aria-disabled", "tabindex"].some((name) => link.hasAttribute(name))).toBe(
				false,
			);
		}
		previous!.focus();
		expect(document.activeElement).toBe(previous);
	});

	it("pagination/page-names: takes its name from ariaLabel, or from its text", async () => {
		const view = await mountScenario(PaginationLinkBaseCase, "default");
		for (const name of ["Previous", "Page 1", "2", "Next"]) {
			await expect.element(view.getByRole("link", { name, exact: true })).toBeInTheDocument();
		}
		const current = links(view)[1]!;
		expect(current.getAttribute("aria-current")).toBe("page");
		expect([...current.classList]).toEqual(["mine"]);
	});
});
