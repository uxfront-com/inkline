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

import AccordionBaseCase from "./AccordionBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
const items = (view: Page) => [...view.container.querySelectorAll("details")];
const item = (view: Page, index = 0) => items(view)[index]!;
const header = (view: Page, index = 0) => item(view, index).querySelector("summary")!;
const slot = (view: Page, name: string, index = 0) =>
	item(view, index).querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
const states = (view: Page) => items(view).map((details) => details.open);
/** What people can press or focus. */
const INTERACTIVE = "a[href], button, input, select, textarea, summary, [tabindex]";
const warning = /\[IAccordionItem\] has no heading/;

describeTargets("accordion/accordion-base", () => {
	it("renders the same on every target", async () => {
		for (const scenario of [
			"default",
			"level2",
			"level4",
			"level5",
			"level6",
			"group",
			"content",
			"root",
			"bound",
			"kept",
			"alone",
		]) {
			const view = await mountScenario(AccordionBaseCase, scenario);
			await view.expectParity(scenario);
			expect(items(view).length).toBeGreaterThan(0);
			await view.unmount();
		}
	});

	it("accordion/native-disclosure is a <details> whose first child is its <summary>, with no role or ARIA state", async () => {
		const view = await mountScenario(AccordionBaseCase, "default");
		expect(items(view)).toHaveLength(3);
		for (const details of items(view)) {
			expect(details.firstElementChild?.localName).toBe("summary");
			for (const element of [details, details.firstElementChild!]) {
				for (const name of ["role", "aria-expanded", "aria-controls", "tabindex"]) {
					expect(element.hasAttribute(name), name).toBe(false);
				}
			}
		}
	});

	it("accordion/heading puts one real heading in each header, and nothing else people can press", async () => {
		for (const scenario of ["default", "content"]) {
			const view = await mountScenario(AccordionBaseCase, scenario);
			for (const [index] of items(view).entries()) {
				expect(header(view, index).querySelectorAll("h1, h2, h3, h4, h5, h6")).toHaveLength(1);
				expect(header(view, index).querySelector(INTERACTIVE)).toBeNull();
			}
			await view.unmount();
		}
	});

	it("accordion/heading-level gives every section the Accordion's level, 3 by default", async () => {
		const expected: Record<string, string> = {
			default: "h3",
			level2: "h2",
			level4: "h4",
			level5: "h5",
			level6: "h6",
		};
		for (const [scenario, tag] of Object.entries(expected)) {
			const view = await mountScenario(AccordionBaseCase, scenario);
			expect(items(view).map((_, index) => slot(view, "heading", index).localName)).toEqual([
				tag,
				tag,
				tag,
			]);
			await view.unmount();
		}
		const alone = await mountScenario(AccordionBaseCase, "alone");
		expect(slot(alone, "heading").localName).toBe("h3");
	});

	it("accordion/state-icon hides the icon from assistive technologies", async () => {
		const view = await mountScenario(AccordionBaseCase, "default");
		expect(slot(view, "icon").getAttribute("aria-hidden")).toBe("true");
		expect(slot(view, "icon").querySelector("path")?.getAttribute("d")).toBe("m4 6 4 4 4-4");
	});

	it("accordion/no-region leaves the content out of the landmarks", async () => {
		const view = await mountScenario(AccordionBaseCase, "default");
		await userEvent.click(header(view));
		for (const name of ["content", "body"]) {
			expect(slot(view, name).localName).toBe("div");
			expect(slot(view, name).hasAttribute("role")).toBe(false);
			expect(slot(view, name).hasAttribute("aria-labelledby")).toBe(false);
		}
	});

	it("accordion/works-without-script opens and closes a section with a press, Enter and Space", async () => {
		const view = await mountScenario(AccordionBaseCase, "default");
		await userEvent.click(header(view));
		expect(item(view).open).toBe(true);
		header(view).focus();
		await userEvent.keyboard("{Enter}");
		await expect.poll(() => item(view).open).toBe(false);
		await userEvent.keyboard(" ");
		await expect.poll(() => item(view).open).toBe(true);
	});

	it("accordion/several-open opens several sections, and one at a time with a name", async () => {
		const view = await mountScenario(AccordionBaseCase, "default");
		await userEvent.click(header(view, 0));
		await userEvent.click(header(view, 2));
		await expect.poll(() => states(view)).toEqual([true, false, true]);
		expect(items(view).some((details) => details.hasAttribute("name"))).toBe(false);
		await view.unmount();

		const group = await mountScenario(AccordionBaseCase, "group");
		expect(items(group).map((details) => details.getAttribute("name"))).toEqual(["help", "help"]);
		await expect.poll(() => states(group)).toEqual([true, false]);
		await userEvent.click(header(group, 1));
		await expect.poll(() => states(group)).toEqual([false, true]);
		// People can close the open one too.
		await userEvent.click(header(group, 1));
		await expect.poll(() => states(group)).toEqual([false, false]);
	});

	it("accordion/hides-closed keeps a closed section's link from focus and from the accessibility tree", async () => {
		const view = await mountScenario(AccordionBaseCase, "default");
		const link = slot(view, "body").querySelector("a")!;
		const found = () => view.getByRole("link", { name: "Track your order" }).elements().length;
		expect(found()).toBe(0);
		header(view).focus();
		await userEvent.tab();
		expect(document.activeElement).toBe(header(view, 1));

		await userEvent.click(header(view));
		await expect.poll(found).toBe(1);
		header(view).focus();
		await userEvent.tab();
		expect(document.activeElement).toBe(link);
	});

	it("accordion/no-arrow-keys leaves the arrow keys, Home and End to the page", async () => {
		const view = await mountScenario(AccordionBaseCase, "default");
		const kept: Array<string> = [];
		const listen = (event: KeyboardEvent) => {
			if (event.defaultPrevented) {
				kept.push(event.key);
			}
		};
		window.addEventListener("keydown", listen);
		header(view, 1).focus();
		await userEvent.keyboard("{ArrowDown}{ArrowUp}{ArrowLeft}{ArrowRight}{Home}{End}");
		window.removeEventListener("keydown", listen);
		expect(kept).toEqual([]);
		expect(document.activeElement).toBe(header(view, 1));
		expect(states(view)).toEqual([false, false, false]);
	});

	it(
		"accordion/controllable follows a binding, and tells it about each way a section opens",
		interactive,
		async () => {
			const view = await mountScenario(AccordionBaseCase, "bound");
			const said = () => view.container.querySelector("output")!.textContent;
			const button = view.container.querySelector<HTMLElement>("#switch")!;
			expect([item(view).open, said()]).toEqual([true, "open"]);
			await userEvent.click(button);
			await expect.poll(() => [item(view).open, said()]).toEqual([false, "closed"]);
			await userEvent.click(button);
			await expect.poll(() => [item(view).open, said()]).toEqual([true, "open"]);
			await userEvent.click(header(view));
			await expect.poll(() => [item(view).open, said()]).toEqual([false, "closed"]);
			header(view).focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => [item(view).open, said()]).toEqual([true, "open"]);
			// Find in page and a link into the section set the attribute, with no press.
			item(view).open = false;
			await expect.poll(said).toBe("closed");
		},
	);

	it(
		"accordion/controllable goes back to closed when the parent keeps it closed",
		interactive,
		async () => {
			const view = await mountScenario(AccordionBaseCase, "kept");
			await userEvent.click(header(view));
			await expect.poll(() => view.emitted("asked")).toHaveLength(1);
			await expect.poll(() => item(view).open).toBe(false);
			await userEvent.click(header(view));
			await expect.poll(() => view.emitted("asked")).toHaveLength(2);
			await expect.poll(() => item(view).open).toBe(false);
		},
	);

	it(
		"accordion/root-element puts your class, id, lang and listeners on the Accordion and on each section",
		interactive,
		async () => {
			const view = await mountScenario(AccordionBaseCase, "root");
			const root = view.container.querySelector<HTMLElement>("#help")!;
			expect([root.localName, root.className, root.lang]).toEqual(["div", "mine", "en"]);
			const details = item(view);
			expect([details.id, details.className, details.lang]).toEqual(["delivery", "first", "de"]);
			slot(view, "body").dispatchEvent(new Event("copy", { bubbles: true }));
			expect(view.emitted("copied")).toEqual([["item"], ["accordion"]]);
		},
	);

	it(
		"opens a section again when hydration closed one that people had opened",
		interactive,
		async () => {
			const view = await mountScenario(AccordionBaseCase, "default");
			expect(states(view)[0]).toBe(false);
			// What the browser reports once a framework has written `open` over the server's markup.
			item(view).dispatchEvent(new ToggleEvent("toggle", { oldState: "open", newState: "closed" }));
			await expect.poll(() => states(view)[0]).toBe(true);
			// Only the first event can mean that, so closing it stays closed.
			await userEvent.click(header(view));
			await expect.poll(() => states(view)[0]).toBe(false);
			await new Promise((resolve) => setTimeout(resolve, 100));
			expect(states(view)[0]).toBe(false);
		},
	);

	it("accordion/found-by-heading finds each section by its heading, open or closed", async () => {
		const view = await mountScenario(AccordionBaseCase, "default");
		const heading = view.getByRole("heading", { name: "Can I return something?", level: 3 });
		await expect.element(heading).toBeVisible();
		await userEvent.click(heading.element());
		await expect.poll(() => states(view)).toEqual([false, true, false]);
		await expect.element(heading).toBeVisible();
		await view.unmount();
		const content = await mountScenario(AccordionBaseCase, "content");
		await expect
			.element(content.getByRole("heading", { name: "Returns and repairs" }))
			.toBeVisible();
	});

	it("accordion/deterministic-dom renders the same markup again, with no generated id", async () => {
		const view = await mountScenario(AccordionBaseCase, "default");
		expect(view.container.querySelectorAll("[id]")).toHaveLength(0);
		const first = view.container.innerHTML;
		await view.unmount();
		const again = await mountScenario(AccordionBaseCase, "default");
		expect(again.container.innerHTML).toBe(first);
	});

	it("accordion/data-attributes marks each part with data-slot, and the open state with open alone", async () => {
		const view = await mountScenario(AccordionBaseCase, "default");
		const parts = [...item(view).querySelectorAll("[data-slot]")];
		expect(parts.map((part) => part.getAttribute("data-slot"))).toEqual([
			"trigger",
			"heading",
			"icon",
			"content",
			"body",
		]);
		expect(parts.every((part) => !part.getAttribute("class"))).toBe(true);
		const before = item(view).cloneNode(true) as HTMLDetailsElement;
		await userEvent.click(header(view));
		await expect.poll(() => item(view).hasAttribute("open")).toBe(true);
		before.open = true;
		expect(item(view).outerHTML).toBe(before.outerHTML);
	});

	it("accordion/dev-warnings warns about a section with no heading", interactive, async () => {
		allowConsole(warning, "The case leaves a section without a heading on purpose.");
		const view = await mount(AccordionBaseCase, { props: { scenario: "unnamed" } });
		await expect
			.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
			.toHaveLength(1);
		await view.unmount();
	});
});
