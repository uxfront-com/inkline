import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import TagBaseCase from "./TagBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
const tag = (view: Page) =>
	view.container.querySelector<HTMLElement>(':has(> [data-slot="label"])')!;
const slot = (view: Page, name: string) =>
	tag(view).querySelector<HTMLElement>(`[data-slot="${name}"]`);

describeTargets("tag/tag-base", () => {
	it("renders the same on every target", async () => {
		for (const scenario of ["link", "sized", "disabled", "readonly"]) {
			const view = await mountScenario(TagBaseCase, scenario);
			await view.expectParity(scenario);
			expect(slot(view, "label")).not.toBeNull();
			await view.unmount();
		}
	});

	it("has no class of its own, and writes data-size only when it's given", async () => {
		const view = await mountScenario(TagBaseCase, "link");
		expect([...tag(view).classList]).toEqual(["mine"]);
		expect(tag(view).hasAttribute("data-size")).toBe(false);
		await view.unmount();
		const sized = await mountScenario(TagBaseCase, "sized");
		expect(tag(sized).getAttribute("class")).toBeNull();
		expect(tag(sized).getAttribute("data-size")).toBe("lg");
	});

	it('"tag/remove-name": names its remove button after the label, and passes axe', async () => {
		const view = await mountScenario(TagBaseCase, "link");
		expect(tag(view).id).toBe("mine");
		await expect.element(view.getByRole("button", { name: "Remove Bug" })).toBeVisible();
		await expect.element(view.locator).toHaveAriaTree(`
- link "Bug":
  - /url: "#labels-bug"
- button "Remove Bug"
`);
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it('"tag/stateless": fires remove on a press, and stays', interactive, async () => {
		const view = await mountScenario(TagBaseCase, "link");
		await userEvent.click(slot(view, "remove")!);
		expect(view.emitted("remove")).toHaveLength(1);
		expect(slot(view, "remove")).not.toBeNull();
	});

	it('"tag/disabled": drops the remove button and turns the link off', async () => {
		const view = await mountScenario(TagBaseCase, "disabled");
		expect(slot(view, "remove")).toBeNull();
		const link = slot(view, "label")!.querySelector("a")!;
		expect(link.hasAttribute("href")).toBe(false);
		expect(link.getAttribute("aria-disabled")).toBe("true");
		expect(tag(view).hasAttribute("data-disabled")).toBe(true);
	});

	it('"tag/read-only": drops the remove button and keeps the link', async () => {
		const view = await mountScenario(TagBaseCase, "readonly");
		expect(slot(view, "remove")).toBeNull();
		expect(slot(view, "label")!.querySelector("a")!.getAttribute("href")).toBe("#labels-bug");
		expect(tag(view).hasAttribute("data-readonly")).toBe(true);
	});

	it('"tag/dev-warnings": warns when a tag is removable without a label', interactive, async () => {
		const warning = /\[ITag\] is removable without a label/;
		allowConsole(warning, "The case renders a removable tag with no label.");
		const view = await mount(TagBaseCase, { props: { scenario: "unnamed" } });
		await expect
			.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
			.toHaveLength(1);
		expect(slot(view, "remove")!.getAttribute("aria-label")).toBe("Remove");
	});

	it("doesn't warn when a removable tag has a label", interactive, async () => {
		await mountScenario(TagBaseCase, "link");
		expect(capturedConsole().filter((entry) => /\[ITag\]/.test(entry.message))).toHaveLength(0);
	});
});
