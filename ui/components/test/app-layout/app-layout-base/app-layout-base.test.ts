import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import {
	focused,
	frame,
	interactive,
	main,
	nameOf,
	press,
	skip,
	skipLink,
	slot,
	slots,
	stops,
} from "../page";
import AppLayoutBaseCase from "./AppLayoutBaseCase.uf.tsx";

describeTargets("app-layout/app-layout-base", () => {
	it("app-layout/same-markup renders each scenario the same on every target", async () => {
		for (const scenario of ["plain", "none", "content"]) {
			const view = await mountScenario(AppLayoutBaseCase, scenario);
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("app-layout/source-order has one order, whatever order you write the slots in", async () => {
		const view = await mount(AppLayoutBaseCase);
		expect(slots()).toEqual(["skip-link", "header", "sidebar", "main", "aside", "footer"]);
		expect(stops(frame()).map(nameOf)).toEqual([
			"Skip to content",
			"Acme",
			"One",
			"More",
			"Edit",
			"Terms",
		]);
		await view.unmount();
	});

	it("app-layout/attributes says what scrolls and where the footer goes, and has no class of its own", async () => {
		const plain = await mount(AppLayoutBaseCase);
		expect(frame().dataset).toMatchObject({ scroll: "page", footer: "content" });
		expect(frame().className).toBe("mine");
		expect(main().hasAttribute("tabindex")).toBe(false);
		expect(slot("aside").getAttribute("aria-label")).toBe("Details");
		await plain.unmount();
		const content = await mount(AppLayoutBaseCase, { props: { scenario: "content" } });
		expect(frame().dataset).toMatchObject({ scroll: "content", footer: "frame" });
		expect(main().tabIndex).toBe(0);
		expect(skipLink().textContent).toBe("Aller au contenu");
		await content.unmount();
	});

	it("app-layout/one-main renders the main and the skip link with nothing in any slot", async () => {
		const view = await mount(AppLayoutBaseCase, { props: { scenario: "none" } });
		expect(slots()).toEqual(["skip-link", "main"]);
		expect(main().tagName).toBe("MAIN");
		expect(skipLink().getAttribute("href")).toBe(`#${main().id}`);
		expect(main().id).not.toBe("");
		await view.unmount();
	});

	it(
		"app-layout/skip-target moves focus to the main with no stylesheet, and gives it up as focus moves on",
		interactive,
		async () => {
			const view = await mount(AppLayoutBaseCase);
			await skip();
			expect(focused()).toBe(main());
			expect(main().getAttribute("tabindex")).toBe("-1");
			expect(location.hash).toBe("");
			await press("{Tab}");
			expect(nameOf(focused())).toBe("More");
			expect(main().hasAttribute("tabindex")).toBe(false);
			await view.unmount();
		},
	);
});
