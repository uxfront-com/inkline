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

import ToggleGroupCase from "./ToggleGroupCase.uf.tsx";
import type { ToggleGroupCaseProps } from "./ToggleGroupCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles. Spec files share a page, so the stylesheet leaves with the last test.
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
beforeAll(() => resize(SCREEN.width));
afterEach(() => resize(SCREEN.width));

const mount = (scenario: NonNullable<ToggleGroupCaseProps["scenario"]>) =>
	mountScenario(ToggleGroupCase, scenario);

const group = (view: View, name: string) =>
	view.container.querySelector<HTMLElement>(`.toggle-group[aria-label="${name}"]`)!;
const groups = (view: View) => [...view.container.querySelectorAll<HTMLElement>(".toggle-group")];
const items = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>('[data-slot="item"]')];
const radios = (root: HTMLElement) => [...root.querySelectorAll<HTMLInputElement>("input")];
const textOf = (element: Element) => element.textContent.replaceAll(/\s+/g, " ").trim();
/** The item with this label, which is what people press. */
const item = (root: HTMLElement, label: string) =>
	items(root).find((element) => textOf(element) === label)!;
/** The labels of the items that are on. */
const on = (root: HTMLElement) =>
	items(root)
		.filter(
			(element) =>
				element.getAttribute("aria-pressed") === "true" || element.querySelector("input")?.checked,
		)
		.map(textOf);
/** The label of the item that has focus, or the text of whatever else does. */
const focused = () => {
	const element = document.activeElement;
	return element ? textOf(element.closest('[data-slot="item"]') ?? element) : "";
};
const button = (view: View, name: string) => view.getByRole("button", { name, exact: true });
const sent = (view: View) =>
	new URLSearchParams(
		[...new FormData(view.container.querySelector("form")!)].map(([name, value]) => [
			name,
			typeof value === "string" ? value : "",
		]),
	).toString();

/** Two frames and a task, enough for anything that was going to happen to have happened. */
const settled = () =>
	new Promise((resolve) =>
		requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve))),
	);

describeTargets("toggle-group/toggle-group", () => {
	it(
		"renders each scenario the same on every target that runs in the page",
		interactive,
		async () => {
			for (const scenario of [
				"default",
				"rtl",
				"vertical",
				"heading",
				"icons",
				"sizes",
				"looks",
				"long",
				"form",
				"disabled",
				"attributes",
			] as const) {
				const view = await mount(scenario);
				expect(groups(view).length).toBeGreaterThan(0);
				await view.expectParity(scenario);
				await view.unmount();
			}
		},
	);

	it("has no axe violations, with one on, with several and with icons alone", async () => {
		for (const scenario of ["default", "icons", "heading"] as const) {
			const view = await mount(scenario);
			await expect(view.container).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	// Roles, names and states.

	it("toggle-group/one-on: a radiogroup of native radios that share a name", async () => {
		const view = await mount("default");
		await expect.element(view.getByRole("radiogroup", { name: "View" })).toBeInTheDocument();
		const all = radios(group(view, "View"));
		expect(all.map(({ type, name, value }) => [type, name, value])).toEqual(
			["list", "board", "table", "map"].map((value) => ["radio", "view", value]),
		);
		expect(all.every((radio) => radio.closest("label") !== null)).toBe(true);
	});

	it("toggle-group/one-on: makes a name up, so two groups without one don't share", async () => {
		const view = await mount("unbound");
		const [first, second] = ["View", "Other"].map(
			(name) => new Set(radios(group(view, name)).map((radio) => radio.name)),
		);
		expect([first!.size, second!.size]).toEqual([1, 1]);
		expect([...first!]).not.toEqual([...second!]);
		expect([...first!, ...second!]).not.toContain("");
	});

	it("toggle-group/several-on: a group of buttons with aria-pressed", async () => {
		const view = await mount("default");
		await expect.element(view.getByRole("group", { name: "Text style" })).toBeInTheDocument();
		const all = items(group(view, "Text style")) as Array<HTMLButtonElement>;
		expect(all.map(({ localName, type }) => [localName, type])).toEqual([
			["button", "button"],
			["button", "button"],
			["button", "button"],
		]);
		expect(all.map((element) => element.getAttribute("aria-pressed"))).toEqual([
			"true",
			"false",
			"false",
		]);
	});

	it("toggle-group/group-name: takes its name from label, or from visible text", async () => {
		const view = await mount("heading");
		const root = groups(view)[0]!;
		await expect
			.element(view.getByRole("radiogroup", { name: "Project view" }))
			.toBeInTheDocument();
		expect(root.hasAttribute("aria-label")).toBe(false);
		expect(root.getAttribute("aria-describedby")).toBe("hint");
	});

	it("toggle-group/item-name: names each item by its label, icon-only or not", async () => {
		const view = await mount("icons");
		for (const [name, role] of [
			["View", "radio"],
			["Large", "radio"],
			["Small", "button"],
		] as const) {
			const labels = items(group(view, name)).map(textOf);
			expect(labels).toEqual(
				role === "radio" ? ["List", "Board", "Table", "Map"] : ["Bold", "Italic", "Underline"],
			);
			const scope = view.getByRole(role === "radio" ? "radiogroup" : "group", { name });
			for (const label of labels) {
				await expect
					.element(scope.getByRole(role, { name: label, exact: true }))
					.toBeInTheDocument();
			}
		}
	});

	it("toggle-group/icons-hidden: hides the leading slot, and gives it the option", async () => {
		const view = await mount("icons");
		const leading = [...view.container.querySelectorAll('[data-slot="leading"]')];
		expect(leading).toHaveLength(14);
		expect(leading.every((part) => part.getAttribute("aria-hidden") === "true")).toBe(true);
		expect(
			[...group(view, "Small").querySelectorAll("[data-icon]")].map((icon) =>
				icon.getAttribute("data-icon"),
			),
		).toEqual(["bold", "italic", "underline"]);
		// The label is out of view.
		const label = group(view, "Small").querySelector('[data-slot="label"]')!;
		expect(label.getBoundingClientRect().width).toBe(1);
	});

	it("toggle-group/label-stays: keeps each label as its item turns on", interactive, async () => {
		const view = await mount("default");
		const labels = () => groups(view).flatMap(items).map(textOf);
		const before = labels();
		await userEvent.click(item(group(view, "View"), "Map"));
		await userEvent.click(item(group(view, "Text style"), "Underline"));
		await expect.poll(() => on(group(view, "Text style"))).toEqual(["Bold", "Underline"]);
		expect(labels()).toEqual(before);
	});

	it("toggle-group/data-attributes: mirrors its props on the root, and marks each part", async () => {
		const view = await mount("vertical");
		for (const root of groups(view)) {
			expect(root.dataset).toMatchObject({ orientation: "vertical", size: "md" });
			expect(root.hasAttribute("data-icon-only")).toBe(false);
		}
		await view.unmount();
		const icons = await mount("icons");
		const root = group(icons, "Large");
		expect(root.dataset).toMatchObject({ orientation: "horizontal", size: "lg", iconOnly: "" });
		const slots = (element: HTMLElement) =>
			[...element.querySelectorAll<HTMLElement>("[data-slot]")].map(({ dataset }) => dataset.slot);
		expect(slots(items(root)[0]!)).toEqual(["control", "leading", "label"]);
		expect(slots(items(group(icons, "Small"))[0]!)).toEqual(["leading", "label"]);
	});

	it("toggle-group/deterministic-dom: renders the same markup for the same props", async () => {
		const first = await mount("default");
		const markup = groups(first).map((root) => textOf(root) + root.className);
		const parts = groups(first).map((root) => root.querySelectorAll("*").length);
		expect(first.container.querySelector(".toggle-group [id]")).toBeNull();
		await first.unmount();
		const second = await mount("default");
		expect(groups(second).map((root) => textOf(root) + root.className)).toEqual(markup);
		expect(groups(second).map((root) => root.querySelectorAll("*").length)).toEqual(parts);
	});

	it("toggle-group/root-attributes: takes a class, an id and other attributes on the root", async () => {
		const view = await mount("attributes");
		const root = group(view, "View");
		expect(root.classList).toContain("mine");
		expect(root.classList).toContain("toggle-group");
		expect([root.id, root.lang, root.title]).toEqual(["view", "en", "How the project looks"]);
	});

	it("toggle-group/root-attributes: takes listeners on the root", interactive, async () => {
		const view = await mount("attributes");
		group(view, "View").dispatchEvent(new AnimationEvent("animationend", { bubbles: true }));
		await expect.poll(() => view.emitted("rootEnd")).toHaveLength(1);
	});

	it("toggle-group/first-render: shows what's on from the start, bound or not", async () => {
		const view = await mount("default");
		expect(on(group(view, "View"))).toEqual(["List"]);
		expect(on(group(view, "Text style"))).toEqual(["Bold"]);
		await view.unmount();
		const unbound = await mount("unbound");
		expect(on(group(unbound, "View"))).toEqual([]);
		expect(on(group(unbound, "Text style"))).toEqual([]);
	});

	// The keyboard, with real keys.

	for (const scenario of ["default", "rtl", "vertical"] as const) {
		const layout = { default: "left to right", rtl: "right to left", vertical: "in a column" }[
			scenario
		];
		// The keys that go to the next and to the previous item.
		const pairs =
			scenario === "rtl"
				? [
						["ArrowDown", "ArrowUp"],
						["ArrowLeft", "ArrowRight"],
					]
				: [
						["ArrowDown", "ArrowUp"],
						["ArrowRight", "ArrowLeft"],
					];

		it(
			`toggle-group/tab-stops: one for a View, one for each enabled style, ${layout}`,
			interactive,
			async () => {
				const view = await mount(scenario);
				await userEvent.click(button(view, "Before"));
				const stops: Array<string> = [];
				for (let i = 0; i < 4; i++) {
					await userEvent.tab();
					stops.push(focused());
				}
				expect(stops).toEqual(["List", "Bold", "Underline", "After"]);
				for (let i = 0; i < 3; i++) {
					await userEvent.tab({ shift: true });
				}
				expect(focused()).toBe("List");
			},
		);

		it(
			`toggle-group/arrow-keys: move and pick, over a disabled item, ${layout}`,
			interactive,
			async () => {
				const view = await mount(scenario);
				const root = group(view, "View");
				await userEvent.click(button(view, "Before"));
				await userEvent.tab();
				for (const [next, previous] of pairs) {
					for (const [key, label] of [
						[next, "Table"],
						[next, "Map"],
						[next, "List"],
						[previous, "Map"],
						[previous, "Table"],
						[previous, "List"],
					]) {
						await userEvent.keyboard(`{${key}}`);
						expect(focused()).toBe(label);
						await expect.poll(() => on(root)).toEqual([label]);
					}
				}
				await expect.poll(() => view.emitted("view")).toHaveLength(12);
				await settled();
				expect(view.emitted("view")).toHaveLength(12);
			},
		);

		it(
			`toggle-group/space-and-enter: turn a style on and off, ${layout}`,
			interactive,
			async () => {
				const view = await mount(scenario);
				const root = group(view, "Text style");
				await userEvent.click(button(view, "Before"));
				for (let i = 0; i < 3; i++) {
					await userEvent.tab();
				}
				expect(focused()).toBe("Underline");
				for (const key of [" ", "{Enter}"]) {
					await userEvent.keyboard(key);
					await expect.poll(() => on(root)).toEqual(["Bold", "Underline"]);
					await userEvent.keyboard(key);
					await expect.poll(() => on(root)).toEqual(["Bold"]);
				}
				// The arrow keys do nothing here.
				await userEvent.keyboard("{ArrowDown}{ArrowUp}{ArrowUp}");
				expect(focused()).toBe("Underline");
			},
		);
	}

	it("toggle-group/arrow-keys: keep one on right after a press", interactive, async () => {
		const view = await mount("default");
		const root = group(view, "View");
		await userEvent.click(item(root, "Table"));
		for (const [key, label] of [
			["ArrowDown", "Map"],
			["ArrowDown", "List"],
			["ArrowUp", "Map"],
			["ArrowUp", "Table"],
		]) {
			await userEvent.keyboard(`{${key}}`);
			await expect.poll(() => on(root)).toEqual([label]);
			await settled();
			expect(on(root)).toEqual([label]);
		}
	});

	// The value.

	it(
		"toggle-group/keeps-one-on: pressing the one that's on leaves it on",
		interactive,
		async () => {
			const view = await mount("default");
			const root = group(view, "View");
			await userEvent.click(item(root, "List"));
			await userEvent.keyboard(" ");
			await settled();
			expect(on(root)).toEqual(["List"]);
			expect(view.emitted("view") ?? []).toEqual([]);
		},
	);

	it(
		"toggle-group/all-can-be-off: turns the last one off, with multiple",
		interactive,
		async () => {
			const view = await mount("default");
			const root = group(view, "Text style");
			await userEvent.click(item(root, "Bold"));
			await expect.poll(() => on(root)).toEqual([]);
			await settled();
			expect(view.emitted("format")).toEqual([[[]]]);
		},
	);

	it(
		"toggle-group/one-event: fires once for each change, with the new value",
		interactive,
		async () => {
			const view = await mount("default");
			await userEvent.click(item(group(view, "View"), "Map"));
			await userEvent.click(item(group(view, "View"), "Table"));
			await expect.poll(() => view.emitted("view")).toEqual([["map"], ["table"]]);
			const root = group(view, "Text style");
			for (const label of ["Underline", "Bold", "Bold"]) {
				await userEvent.click(item(root, label));
			}
			await settled();
			// In the order people turned them on.
			expect(view.emitted("format")).toEqual([
				[["bold", "underline"]],
				[["underline"]],
				[["underline", "bold"]],
			]);
			expect(view.emitted("view")).toHaveLength(2);
		},
	);

	it(
		"toggle-group/value-shape: a string, or an array that's a new one each time",
		interactive,
		async () => {
			const view = await mount("default");
			const root = group(view, "Text style");
			await userEvent.click(item(root, "Underline"));
			await userEvent.click(item(root, "Bold"));
			await expect.poll(() => view.emitted("format")).toHaveLength(2);
			const [first, second] = view.emitted("format").map(([value]) => value);
			// The first array is as it was, so the second press made another.
			expect(first).toEqual(["bold", "underline"]);
			expect(second).toEqual(["underline"]);
			await userEvent.click(item(group(view, "View"), "Map"));
			await expect.poll(() => view.emitted("view")).toEqual([["map"]]);
		},
	);

	it("follows a value the page sets, and is still in step after it", interactive, async () => {
		const view = await mount("default");
		await userEvent.click(button(view, "Set both"));
		await expect.poll(() => on(group(view, "View"))).toEqual(["Map"]);
		await expect.poll(() => on(group(view, "Text style"))).toEqual([]);
		await userEvent.click(item(group(view, "View"), "List"));
		await userEvent.click(item(group(view, "Text style"), "Bold"));
		await expect.poll(() => on(group(view, "View"))).toEqual(["List"]);
		await expect.element(view.getByRole("status")).toHaveTextContent("list|bold");
		expect(view.emitted("view")).toEqual([["map"], ["list"]]);
	});

	it("keeps its own value when nothing is bound", interactive, async () => {
		const view = await mount("unbound");
		await userEvent.click(item(group(view, "View"), "Map"));
		await userEvent.click(item(group(view, "Text style"), "Bold"));
		await expect.poll(() => on(group(view, "View"))).toEqual(["Map"]);
		await expect.poll(() => on(group(view, "Text style"))).toEqual(["Bold"]);
	});

	// The arrow keys and a finger both press faster than a slow view draws.
	/** Turns on each of `picks` in turn, `gap` milliseconds apart, as people do. */
	async function pick(root: HTMLElement, picks: Array<string>, gap: number) {
		await Promise.all(
			picks.map(
				(value, i) =>
					new Promise<void>((resolve) => {
						setTimeout(() => {
							radios(root)
								.find((radio) => radio.value === value)!
								.click();
							resolve();
						}, i * gap);
					}),
			),
		);
	}

	it(
		"toggle-group/one-event: keeps up with two presses while the view is slow to draw",
		interactive,
		async () => {
			const view = await mount("slow");
			const root = group(view, "View");
			await pick(root, ["table", "map"], 150);
			await expect.poll(() => view.emitted("view").at(-1)).toEqual(["map"]);
			await settled();
			expect(view.emitted("view")).toEqual([["table"], ["map"]]);
			expect(on(root)).toEqual(["Map"]);
		},
	);

	it(
		"toggle-group/one-event: keeps up with a held key while the view is slow to draw",
		interactive,
		async () => {
			const view = await mount("slow");
			const root = group(view, "View");
			const picks = ["table", "map", "table", "map", "table", "map", "table", "map", "list"];
			await pick(root, picks, 33);
			// Angular drops picks this fast from native radios, the Radio Group's too, so it may end on another.
			if (currentTarget() !== "angular") {
				await expect.poll(() => view.emitted("view").at(-1)).toEqual(["list"]);
				await expect.poll(() => on(root)).toEqual(["List"]);
			}
			await settled();
			// Angular and Qwik tell the page about several picks at once, so some can be missing. None is made
			// up, and they come in order.
			const heard = view.emitted("view").map(([value]) => value);
			let next = 0;
			for (const value of heard) {
				next = picks.indexOf(value as string, next) + 1 || Infinity;
			}
			expect(next, heard.join()).toBeLessThanOrEqual(picks.length);
			if (!["angular", "qwik"].includes(currentTarget())) {
				expect(heard).toEqual(picks);
			}
		},
	);

	it("toggle-group/works-without-script: keeps a pick made before it", interactive, async () => {
		// The browser has turned Map on by the time the component mounts.
		const checked = vi
			.spyOn(HTMLInputElement.prototype, "checked", "get")
			.mockImplementation(function (this: HTMLInputElement) {
				return this.value === "map";
			});
		try {
			const view = await mount("default");
			await expect.poll(() => view.emitted("view")).toEqual([["map"]]);
			checked.mockRestore();
			await expect.poll(() => on(group(view, "View"))).toEqual(["Map"]);
		} finally {
			checked.mockRestore();
		}
	});

	it("goes back to the page's value when the page refuses a change", interactive, async () => {
		const view = await mount("refused");
		const root = group(view, "View");
		await userEvent.click(item(root, "Map"));
		await settled();
		await expect.poll(() => on(root)).toEqual(["List"]);
		await userEvent.click(item(root, "Table"));
		await expect.poll(() => on(root)).toEqual(["Table"]);
	});

	it(
		"toggle-group/disabled-inert: a disabled item can't be focused, pressed or sent",
		interactive,
		async () => {
			const view = await mount("default");
			// The browser sends no click to a disabled control, whatever is pressed over it.
			await userEvent.click(item(group(view, "View"), "Board"), { force: true });
			await userEvent.click(item(group(view, "Text style"), "Italic"), { force: true });
			await settled();
			expect(on(group(view, "View"))).toEqual(["List"]);
			expect(on(group(view, "Text style"))).toEqual(["Bold"]);
			expect([view.emitted("view") ?? [], view.emitted("format") ?? []]).toEqual([[], []]);
			await view.unmount();

			const disabled = await mount("disabled");
			await userEvent.click(button(disabled, "Before"));
			await userEvent.tab();
			expect(focused()).toBe("After");
			expect(sent(disabled)).toBe("");
		},
	);

	// In a form.

	it("toggle-group/form-value: sends the one that's on, and nothing with multiple", async () => {
		const view = await mount("form");
		expect(sent(view)).toBe("view=list");
	});

	it("toggle-group/form-value: sends what people picked", interactive, async () => {
		const view = await mount("form");
		await userEvent.click(item(group(view, "View"), "Map"));
		await userEvent.click(item(group(view, "Other"), "Table"));
		await expect.poll(() => sent(view)).toBe("view=map&other=table");
	});

	it(
		"toggle-group/form-reset: goes back to the first value, or to none, twice in a row",
		interactive,
		async () => {
			const view = await mount("form");
			const reset = () => userEvent.click(button(view, "Reset"));
			const form = view.container.querySelector("form")!;
			// The form has another id for a moment, and gets back the one it had, or none.
			for (const [round, label, id] of [
				[1, "Map", null],
				[2, "Table", "settings"],
			] as const) {
				if (id !== null) {
					form.id = id;
				}
				await userEvent.click(item(group(view, "View"), label));
				await userEvent.click(item(group(view, "Other"), label));
				await expect.poll(() => view.emitted("other")).toHaveLength(round * 2 - 1);
				await expect.poll(() => view.emitted("view")).toHaveLength(round * 2 - 1);
				const picked = label.toLowerCase();
				expect(sent(view)).toBe(`view=${picked}&other=${picked}`);
				await reset();
				await expect.poll(() => on(group(view, "View"))).toEqual(["List"]);
				await expect.poll(() => on(group(view, "Other"))).toEqual([]);
				await expect.poll(() => view.emitted("view")).toHaveLength(round * 2);
				await expect.poll(() => view.emitted("other")).toHaveLength(round * 2);
				await settled();
				expect(sent(view)).toBe("view=list");
				expect(form.getAttribute("id")).toBe(id);
			}
			// The app hears each change once.
			expect(view.emitted("view")).toEqual([["map"], ["list"], ["table"], ["list"]]);
			expect(view.emitted("other")).toEqual([["map"], [""], ["table"], [""]]);
		},
	);

	it(
		"toggle-group/form-reset: says nothing when nothing changed, and leaves multiple alone",
		interactive,
		async () => {
			const view = await mount("form");
			await userEvent.click(item(group(view, "Text style"), "Underline"));
			await userEvent.click(button(view, "Reset"));
			await settled();
			expect(on(group(view, "View"))).toEqual(["List"]);
			expect(on(group(view, "Text style"))).toEqual(["Bold", "Underline"]);
			expect(view.emitted("view") ?? []).toEqual([]);
			expect(view.emitted("format")).toHaveLength(1);
		},
	);

	it(
		"toggle-group/form-reset: keeps what's on until the first value is back",
		interactive,
		async () => {
			const view = await mount("form");
			await userEvent.click(item(group(view, "View"), "Map"));
			await expect.poll(() => view.emitted("view")).toEqual([["map"]]);
			view.container.querySelector("form")!.reset();
			// The browser has reset the form, and its own idea of the first value never shows.
			expect(on(group(view, "View"))).toEqual(["Map"]);
			await expect.poll(() => on(group(view, "View"))).toEqual(["List"]);
		},
	);

	it(
		"toggle-group/form-reset: leaves a radio outside the form alone, with the same name",
		interactive,
		async () => {
			const view = await mount("form");
			const outside = document.createElement("input");
			Object.assign(outside, { type: "radio", name: "view", checked: true });
			view.container.append(outside);
			await userEvent.click(item(group(view, "View"), "Map"));
			await userEvent.click(button(view, "Reset"));
			await expect.poll(() => on(group(view, "View"))).toEqual(["List"]);
			expect(outside.checked).toBe(true);
			outside.remove();
		},
	);

	it("toggle-group/form-reset: changes nothing when the page cancels it", interactive, async () => {
		const view = await mount("form");
		const form = view.container.querySelector("form")!;
		form.addEventListener("reset", (event) => event.preventDefault());
		await userEvent.click(item(group(view, "View"), "Map"));
		await expect.poll(() => view.emitted("view")).toEqual([["map"]]);
		await userEvent.click(button(view, "Reset"));
		await settled();
		expect(on(group(view, "View"))).toEqual(["Map"]);
		expect(view.emitted("view")).toEqual([["map"]]);
		expect(sent(view)).toBe("view=map");
	});

	it("toggle-group/form-reset: keeps focus on the radio that has it", interactive, async () => {
		const view = await mount("form");
		await userEvent.click(item(group(view, "View"), "Map"));
		await expect.poll(() => view.emitted("view")).toEqual([["map"]]);
		const map = radios(group(view, "View")).find((radio) => radio.value === "map")!;
		expect(document.activeElement).toBe(map);
		const blurred = vi.fn<() => void>();
		map.addEventListener("blur", blurred);
		// From a script, since a press on Reset takes the focus itself.
		view.container.querySelector("form")!.reset();
		await expect.poll(() => view.emitted("view")).toEqual([["map"], ["list"]]);
		await settled();
		expect(document.activeElement).toBe(map);
		expect(blurred).not.toHaveBeenCalled();
	});

	// The layout.

	it("toggle-group/wraps, toggle-group/long-labels: fits a phone with long labels", async () => {
		const view = await mount("long");
		await resize(320);
		view.container.style.width = "304px";
		await settled();
		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
		const edge = view.container.getBoundingClientRect();
		for (const element of groups(view).flatMap(items)) {
			const box = element.getBoundingClientRect();
			expect(box.left).toBeGreaterThanOrEqual(edge.left);
			expect(box.right).toBeLessThanOrEqual(edge.right + 0.5);
			// The whole label is inside its item.
			const label = element.querySelector('[data-slot="label"]')!.getBoundingClientRect();
			expect(label.width).toBeLessThanOrEqual(box.width);
			expect(label.height).toBeLessThanOrEqual(box.height);
		}
	});

	it("toggle-group/target-size: each item is 24px or more, at every size and icon-only", async () => {
		for (const scenario of ["sizes", "icons"] as const) {
			const view = await mount(scenario);
			for (const element of groups(view).flatMap(items)) {
				const { width, height } = element.getBoundingClientRect();
				expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
				// A radio is as big as its item, so the whole item is the target.
				const control = element.querySelector("input")?.getBoundingClientRect();
				if (control) {
					expect(control.width).toBeGreaterThanOrEqual(width - 2);
				}
			}
			await view.unmount();
		}
	});

	it("draws an icon-only item as a square, as tall as one with a label", async () => {
		const icons = await mount("icons");
		const square = (name: string) => items(group(icons, name))[0]!.getBoundingClientRect();
		const boxes = ["Small", "Medium", "Large"].map(square);
		for (const { width, height } of boxes) {
			expect(Math.abs(width - height)).toBeLessThan(0.6);
		}
		await icons.unmount();
		const sizes = await mount("sizes");
		for (const [index, root] of groups(sizes).entries()) {
			const { height } = items(root)[0]!.getBoundingClientRect();
			expect(Math.abs(height - boxes[index]!.height)).toBeLessThan(0.6);
		}
	});

	it("toggle-group/stable-size: turning an item on moves nothing", interactive, async () => {
		const view = await mount("default");
		const boxes = () =>
			groups(view)
				.flatMap(items)
				.map((element) => {
					const { x, y, width, height } = element.getBoundingClientRect();
					return [x, y, width, height];
				});
		const before = boxes();
		await userEvent.click(item(group(view, "View"), "Map"));
		await userEvent.click(item(group(view, "Text style"), "Underline"));
		await expect.poll(() => on(group(view, "Text style"))).toEqual(["Bold", "Underline"]);
		expect(boxes()).toEqual(before);
	});

	it(
		"toggle-group/focus-visible: draws a ring outside the item that has focus",
		interactive,
		async () => {
			const view = await mount("default");
			await userEvent.click(button(view, "Before"));
			for (const label of ["List", "Bold"]) {
				await userEvent.tab();
				expect(focused()).toBe(label);
				const style = getComputedStyle(document.activeElement!.closest('[data-slot="item"]')!);
				expect([style.outlineStyle, style.outlineWidth, style.outlineOffset]).toEqual([
					"solid",
					"2px",
					"2px",
				]);
			}
		},
	);

	// What it tells its author.

	it("toggle-group/dev-warnings: warns about a group with no name", interactive, async () => {
		allowConsole(/has no accessible name/, "the group has no name");
		await mount("nameless");
		await expect
			.poll(() =>
				capturedConsole().filter(({ message }) => message.includes("has no accessible name")),
			)
			.toHaveLength(1);
	});

	it("toggle-group/dev-warnings: warns about iconOnly with no icon", interactive, async () => {
		allowConsole(/looks empty/, "the items have no icon");
		await mount("empty");
		await expect
			.poll(() => capturedConsole().filter(({ message }) => message.includes("looks empty")))
			.toHaveLength(1);
	});
});
