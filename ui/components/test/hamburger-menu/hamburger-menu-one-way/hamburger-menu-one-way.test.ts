import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import IHamburgerMenu from "../../../src/components/hamburger-menu/styled/IHamburgerMenu.uf.tsx";

// A model isn't among the component's props, so these are wider than their type.
const OPEN: object = { open: true };
const CLOSED: object = { open: false };
const button = () => document.querySelector<HTMLButtonElement>("button.hamburger-menu")!;
const expanded = () => button().getAttribute("aria-expanded");

describeTargets("hamburger-menu/hamburger-menu-one-way", () => {
	it("hamburger-menu/controlled: starts open when told to", async () => {
		const view = await mountScenario(IHamburgerMenu, "open");
		await view.expectParity("open");
		expect(expanded()).toBe("true");
	});

	it(
		"hamburger-menu/controlled: follows open when it's only bound one way",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(IHamburgerMenu, "closed");
			for (const round of ["first", "second"]) {
				await userEvent.click(button());
				await view.rerender(OPEN);
				await view.expectParity(`${round}-opened`);
				expect(expanded()).toBe("true");
				// `Escape` closes the list, and only what's around the button hears about it.
				await view.rerender(CLOSED);
				await view.expectParity(`${round}-closed`);
				expect(expanded()).toBe("false");
			}
		},
	);
});
