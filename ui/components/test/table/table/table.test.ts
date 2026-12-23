import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { userEvent } from "vitest/browser";

import { dropMeasured, narrow } from "../narrow";
import TableCase from "./TableCase.uf.tsx";
import type { TableCaseProps } from "./TableCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and what a table is to a screen reader depends on them. Spec files
// share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

/** A message waits up to 100 ms for a region that has just arrived, so this is when it's there. */
const settled = () => new Promise((resolve) => setTimeout(resolve, 150));

// Each message stays in the page's live region for 5 seconds, so every test starts with it empty.
afterEach(async () => {
	await settled();
	document.querySelector("[data-inkline-announcer]")?.replaceChildren();
});

type Page = Pick<View, "container">;
const SCENARIOS = [
	"plain",
	"sorted",
	"chosen",
	"unbound",
	"empty",
	"loading",
	"error",
	"reloading",
	"failed",
	"custom",
	"messages",
	"gaps",
	"named",
	"attributes",
	"sizes",
	"none",
] as const;
const mount = (scenario: NonNullable<TableCaseProps["scenario"]>) =>
	mountScenario(TableCase, scenario);

const rootOf = (view: Page) => view.container.querySelector<HTMLElement>(".table")!;
const tableOf = (view: Page) => view.container.querySelector("table")!;
const slots = (view: Page, slot: string) => [
	...view.container.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`),
];
const texts = (view: Page, slot: string) =>
	slots(view, slot).map((element) => element.textContent.trim());
const rows = (view: Page) => slots(view, "row");
const box = (view: Page, name: string) =>
	view.container.querySelector<HTMLInputElement>(`input[aria-label="${name}"]`)!;
/** Each checkbox in turn, the header's first: `x` for checked, `-` for mixed, `o` for neither. */
const boxes = (view: Page) =>
	[...view.container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')]
		.map((input) => (input.indeterminate ? "-" : input.checked ? "x" : "o"))
		.join("");
const sortButton = (view: Page, index: number) => slots(view, "sort")[index]!;
const sorts = (view: Page) =>
	slots(view, "column").map((column) => column.getAttribute("aria-sort"));
const heard = () =>
	[...(document.querySelector("[data-inkline-announcer]")?.children ?? [])].map(
		(message) => message.textContent,
	);
async function press(view: Page, name: string) {
	const button = [...view.container.querySelectorAll("button")].find(
		(each) => each.textContent.trim() === name,
	)!;
	await userEvent.click(button);
}

describeTargets("table/table", () => {
	it("table/deterministic-dom: renders the same on every target, with no axe violation", async () => {
		for (const scenario of SCENARIOS) {
			const view = await mount(scenario);
			await narrow(view);
			await view.expectParity(scenario);
			// Its columns are what gives a table its headers, and it has none.
			if (scenario !== "none") {
				await expect(view.container).toHaveNoAxeViolations();
			}
			await view.unmount();
		}
	});

	// No attribute makes a checkbox mixed, so Astro, which runs no script, shows an unchecked one.
	it("table/deterministic-dom: and with only some rows selected", interactive, async () => {
		const view = await mount("default");
		await narrow(view);
		await view.expectParity("default");
		await expect(view.container).toHaveNoAxeViolations();
	});

	// What sticks is measured by a script too.
	it("table/deterministic-dom: and with every option on", interactive, async () => {
		const view = await mount("options");
		await narrow(view);
		await dropMeasured(view);
		await view.expectParity("options");
		await expect(view.container).toHaveNoAxeViolations();
	});

	it("table/deterministic-dom: the ids are made from id, and nothing else has one", async () => {
		const view = await mount("plain");
		expect([...rootOf(view).querySelectorAll("[id]")].map((element) => element.id)).toEqual([
			"team",
			"team-caption",
		]);
	});

	it("table/native-table: it's a table, with a row and a cell for each in its data", async () => {
		const view = await mount("default");
		const table = tableOf(view);
		expect([...table.children].map((part) => part.localName)).toEqual([
			"caption",
			"thead",
			"tbody",
		]);
		expect(table.querySelectorAll("tr")).toHaveLength(4);
		expect(rows(view).map((row) => row.children.length)).toEqual([4, 4, 4]);
		expect(table.closest("[role='grid']")).toBeNull();
		expect(table.hasAttribute("role")).toBe(false);
		const shown = (selector: string) => getComputedStyle(table.querySelector(selector)!).display;
		expect(getComputedStyle(table).display).toBe("table");
		expect(shown("caption")).toBe("table-caption");
		expect(shown("thead")).toBe("table-header-group");
		expect(shown("tbody")).toBe("table-row-group");
		expect(shown("tbody tr")).toBe("table-row");
		expect(shown("tbody th")).toBe("table-cell");
		expect(shown("tbody td")).toBe("table-cell");
	});

	it("table/named, table/column-headers and table/row-headers: what a screen reader is told", async () => {
		const view = await mount("plain");
		await narrow(view);
		await expect.element(view.getByRole("table", { name: "Team" })).toBeVisible();
		expect(slots(view, "column").every((column) => column.getAttribute("scope") === "col")).toBe(
			true,
		);
		expect(slots(view, "name").map((name) => [name.localName, name.getAttribute("scope")])).toEqual(
			[
				["th", "row"],
				["th", "row"],
				["th", "row"],
			],
		);
		await expect.element(view.locator).toHaveAriaTree(`
- region "Team":
  - table "Team":
    - caption: Team
    - rowgroup:
      - row "Name Role Amount":
        - columnheader "Name"
        - columnheader "Role"
        - columnheader "Amount"
    - rowgroup:
      - row "Ada Lovelace Owner 1200":
        - rowheader "Ada Lovelace"
        - cell "Owner"
        - cell "1200"
      - row "Grace Hopper Admin 80":
        - rowheader "Grace Hopper"
        - cell "Admin"
        - cell "80"
      - row "Alan Turing Member 950":
        - rowheader "Alan Turing"
        - cell "Member"
        - cell "950"
- button "Pick Grace"
- button "Sort Z to A"
`);
	});

	it("table/column-headers: a header hidden from sight still has its name", async () => {
		const view = await mount("named");
		const label = slots(view, "column")[2]!.querySelector('[data-slot="label"]')!;
		expect(label.hasAttribute("data-hidden")).toBe(true);
		expect(label.getBoundingClientRect().width).toBeLessThanOrEqual(1);
		await expect.element(view.getByRole("button", { name: "Betrag" })).toBeInTheDocument();
	});

	it("table/no-empty-header: the cell above the checkboxes is a td", async () => {
		const view = await mount("default");
		expect(slots(view, "check").map((check) => check.localName)).toEqual(["td", "td", "td", "td"]);
	});

	it("table/sort-button: a sortable header holds a button named by its label", async () => {
		const view = await mount("default");
		expect(slots(view, "sort").map((button) => button.localName)).toEqual(["button", "button"]);
		await expect.element(view.getByRole("button", { name: "Name" })).toBeVisible();
		await expect.element(view.getByRole("button", { name: "Amount" })).toBeVisible();
		expect(slots(view, "column")[1]!.querySelector("button")).toBeNull();
	});

	it(
		"table/sort-order and table/aria-sort: ascending first, then the other direction, one column at a time",
		interactive,
		async () => {
			const view = await mount("default");
			expect(sorts(view)).toEqual([null, null, null]);
			sortButton(view, 0).focus();
			await userEvent.keyboard("{Enter}");
			await expect
				.poll(() => texts(view, "name"))
				.toEqual(["Ada Lovelace", "Alan Turing", "Grace Hopper"]);
			expect(sorts(view)).toEqual(["ascending", null, null]);
			await userEvent.keyboard(" ");
			await expect
				.poll(() => texts(view, "name"))
				.toEqual(["Grace Hopper", "Alan Turing", "Ada Lovelace"]);
			expect(sorts(view)).toEqual(["descending", null, null]);
			await userEvent.keyboard("{Enter}");
			await expect.poll(() => sorts(view)).toEqual(["ascending", null, null]);
			await userEvent.click(sortButton(view, 1));
			await expect.poll(() => sorts(view)).toEqual([null, null, "ascending"]);
			expect(texts(view, "name")).toEqual(["Grace Hopper", "Alan Turing", "Ada Lovelace"]);
		},
	);

	it("table/aria-sort: a sorted column with no button shows its arrow too", async () => {
		const view = await mount("sorted");
		expect(sorts(view)).toEqual([null, null, "descending"]);
		expect(texts(view, "name")).toEqual(["Ada Lovelace", "Alan Turing", "Grace Hopper"]);
		expect(slots(view, "sort")).toEqual([]);
		expect(slots(view, "arrow")).toHaveLength(1);
		expect(slots(view, "column")[2]!.contains(slots(view, "arrow")[0]!)).toBe(true);
	});

	it(
		"table/sort-keeps-focus and table/stable-rows: the button keeps focus, and each row its elements",
		interactive,
		async () => {
			const view = await mount("default");
			const button = sortButton(view, 1);
			const before = rows(view);
			button.focus();
			await userEvent.keyboard("{Enter}");
			await expect
				.poll(() => texts(view, "name"))
				.toEqual(["Grace Hopper", "Alan Turing", "Ada Lovelace"]);
			expect(document.activeElement).toBe(button);
			// The same three elements, moved.
			expect(rows(view)[0]).toBe(before[1]);
			expect(rows(view)[1]).toBe(before[2]);
			expect(rows(view)[2]).toBe(before[0]);
		},
	);

	it(
		"table/sort-announced: says the new order politely, once the rows are in it",
		interactive,
		async () => {
			const view = await mount("default");
			sortButton(view, 0).focus();
			await userEvent.keyboard("{Enter}");
			await expect.poll(heard).toEqual(["Sorted by Name, ascending"]);
			expect(document.querySelector("[data-inkline-announcer]")!.getAttribute("role")).toBe(
				"status",
			);
			await userEvent.keyboard("{Enter}");
			await expect.poll(heard).toEqual(["Sorted by Name, ascending", "Sorted by Name, descending"]);
			await press(view, "Sort Z to A");
			await settled();
			// The same order again says nothing.
			expect(heard()).toHaveLength(2);
		},
	);

	it("table/select-named: each checkbox is named by its row", async () => {
		const view = await mount("default");
		const names = [...view.container.querySelectorAll('input[type="checkbox"]')].map((input) =>
			input.getAttribute("aria-label"),
		);
		expect(names).toEqual([
			"Select all rows",
			"Select Ada Lovelace",
			"Select Grace Hopper",
			"Select Alan Turing",
		]);
	});

	it(
		"table/select-all-shown and table/selection-kept: the header's box selects the rows shown and no others",
		interactive,
		async () => {
			const view = await mount("default");
			await expect.poll(() => boxes(view)).toBe("-oox");
			// From mixed, it selects the rest of the rows shown.
			box(view, "Select all rows").focus();
			await userEvent.keyboard(" ");
			await expect.poll(() => boxes(view)).toBe("xxxx");
			expect(view.emitted("selectedchange")).toEqual([["elsewhere ada grace alan"]]);
			await userEvent.click(box(view, "Select Grace Hopper"));
			await expect.poll(() => boxes(view)).toBe("-xox");
			expect(rows(view).map((row) => row.hasAttribute("data-selected"))).toEqual([
				true,
				false,
				true,
			]);
			await userEvent.click(box(view, "Select all rows"));
			await expect.poll(() => boxes(view)).toBe("xxxx");
			await userEvent.click(box(view, "Select all rows"));
			await expect.poll(() => boxes(view)).toBe("oooo");
			// The row on another page is still selected.
			expect(view.emitted("selectedchange").at(-1)).toEqual(["elsewhere"]);
		},
	);

	it("a row's box looks like the header's, which is a Checkbox", async () => {
		const view = await mount("chosen");
		const [head, row] = ["thead", "tbody"].map((part) =>
			tableOf(view).querySelector(`${part} [data-slot="check"] .checkbox`)!,
		);
		const looks = (checkbox: Element) => ({
			classes: [...checkbox.classList].filter((name) => !name.startsWith("ng-")).sort(),
			size: checkbox.getAttribute("data-size"),
			field: [...checkbox.querySelector("input")!.classList]
				.filter((name) => !name.startsWith("ng-"))
				.sort(),
			marks: [...checkbox.querySelectorAll("svg path")].map((path) => [
				path.getAttribute("data-mark"),
				path.getAttribute("d"),
			]),
			width: checkbox.querySelector("input")!.getBoundingClientRect().width,
		});
		expect(looks(row!)).toEqual(looks(head!));
	});

	it(
		"table/controllable: follows what the page sets, and reports each change once",
		interactive,
		async () => {
			const view = await mount("default");
			await press(view, "Pick Grace");
			await expect.poll(() => boxes(view)).toBe("-oxo");
			expect(view.emitted("selectedchange")).toEqual([["grace"]]);
			await press(view, "Sort Z to A");
			await expect.poll(() => sorts(view)).toEqual(["descending", null, null]);
			await userEvent.click(sortButton(view, 0));
			await userEvent.click(sortButton(view, 1));
			await expect.poll(() => view.emitted("sortchange")).toHaveLength(3);
			expect(view.emitted("sortchange")).toEqual([
				["name", "descending"],
				["name", "ascending"],
				["amount", "ascending"],
			]);
			await userEvent.click(box(view, "Select Ada Lovelace"));
			await expect.poll(() => view.emitted("selectedchange")).toHaveLength(2);
			await settled();
			expect(view.emitted("selectedchange")).toHaveLength(2);
			expect(view.emitted("sortchange")).toHaveLength(3);
		},
	);

	it(
		"table/controllable and table/leaves-data: with nothing bound it keeps its own state, and never moves a row",
		interactive,
		async () => {
			const view = await mount("unbound");
			await userEvent.click(sortButton(view, 0));
			await expect.poll(() => sorts(view)).toEqual(["ascending", null, null]);
			await userEvent.click(sortButton(view, 0));
			await expect.poll(() => sorts(view)).toEqual(["descending", null, null]);
			await userEvent.click(box(view, "Select Ada Lovelace"));
			await expect.poll(() => boxes(view)).toBe("-xoo");
			await userEvent.click(box(view, "Select all rows"));
			await expect.poll(() => boxes(view)).toBe("xxxx");
			expect(texts(view, "name")).toEqual(["Ada Lovelace", "Grace Hopper", "Alan Turing"]);
		},
	);

	it("table/no-aria-selected and table/no-aria-busy: neither is ever there", async () => {
		for (const scenario of ["default", "reloading", "loading"] as const) {
			const view = await mount(scenario);
			expect(view.container.querySelector("[aria-selected], [aria-busy]")).toBeNull();
			await view.unmount();
		}
	});

	it("table/empty, table/loading and table/error: a row under the headers says why there are no rows", async () => {
		for (const [scenario, state, message] of [
			["empty", "empty", "Nothing to show"],
			// An old failure isn't shown while the table loads.
			["loading", "loading", "Loading"],
			["error", "error", "Couldn't load the team."],
		] as const) {
			const view = await mount(scenario);
			expect(texts(view, "column")).toEqual(["Name", "Role", "Amount"]);
			expect(rows(view)).toEqual([]);
			const [row] = slots(view, "message");
			expect(row!.getAttribute("data-state")).toBe(state);
			expect(row!.textContent.trim()).toBe(message);
			const cell = row!.querySelector("td")!;
			expect(cell.colSpan).toBe(slots(view, "column").length + (scenario === "error" ? 0 : 1));
			await view.unmount();
		}
	});

	it("table/keeps-rows: the rows stay while new ones load, and when that fails", async () => {
		const loading = await mount("reloading");
		expect(rows(loading)).toHaveLength(3);
		expect(slots(loading, "message")).toEqual([]);
		expect(rootOf(loading).hasAttribute("data-loading")).toBe(true);
		await loading.unmount();
		const failed = await mount("failed");
		expect(rows(failed)).toHaveLength(3);
		expect(texts(failed, "message")).toEqual(["Couldn't load the team."]);
		expect(rootOf(failed).hasAttribute("data-loading")).toBe(false);
	});

	it("table/custom-cells: a cell, a header and each message can be the page's own", async () => {
		const view = await mount("custom");
		await expect.element(view.getByRole("button", { name: "Owner of Ada Lovelace" })).toBeVisible();
		await expect.element(view.getByRole("button", { name: "Name of the team" })).toBeVisible();
		expect(texts(view, "column")[1]).toBe("Role of the team");
		// The checkbox is named by the data, whatever its cell shows.
		expect(box(view, "Select Ada Lovelace")).not.toBeNull();
		await view.unmount();
		const messages = await mount("messages");
		expect(
			slots(messages, "content").map((content) => content.querySelector("b")!.textContent),
		).toEqual(["No one's on the team yet", "Couldn't load the team."]);
		await expect.element(messages.getByRole("button", { name: "Try again" })).toBeVisible();
	});

	it("table/custom-cells: a field that's missing shows nothing, and any other shows as text", async () => {
		const view = await mount("gaps");
		expect(texts(view, "cell")).toEqual(["", "", "false", "0"]);
	});

	it("table/leaves-data: no columns, no cells", async () => {
		const view = await mount("none");
		expect(rows(view)).toEqual([]);
	});

	it("table/translatable: every text it says can be replaced", interactive, async () => {
		const view = await mount("named");
		expect(box(view, "Alle Zeilen auswählen")).not.toBeNull();
		expect(box(view, "Ada Lovelace auswählen")).not.toBeNull();
		await userEvent.click(sortButton(view, 0));
		await expect.poll(heard).toEqual(["Nach Name ($&) sortiert, aufsteigend"]);
		await userEvent.click(sortButton(view, 0));
		await expect
			.poll(heard)
			.toEqual(["Nach Name ($&) sortiert, aufsteigend", "Nach Name ($&) sortiert, absteigend"]);
	});

	it(
		"table/root-attributes: attributes, classes and listeners land on the root, and id on the table",
		interactive,
		async () => {
			const view = await mount("attributes");
			const root = rootOf(view);
			expect(root.classList.contains("roster")).toBe(true);
			expect(root.dataset.testid).toBe("roster");
			expect(root.title).toBe("Everyone on the team");
			expect(root.hasAttribute("id")).toBe(false);
			expect(tableOf(view).id).toBe("team");
			root.dispatchEvent(new AnimationEvent("animationend", { bubbles: true }));
			await expect.poll(() => view.emitted("rootEnd")).toHaveLength(1);
		},
	);

	it("table/data-attributes: the parts, the size and the state are in data attributes", async () => {
		const view = await mount("default");
		const parts = new Set(
			[...rootOf(view).querySelectorAll("[data-slot]")].map((part) =>
				part.getAttribute("data-slot"),
			),
		);
		for (const part of [
			"scroll",
			"table",
			"caption",
			"head",
			"body",
			"column",
			"sort",
			"label",
			"arrow",
			"row",
			"check",
			"name",
			"cell",
		]) {
			expect(parts).toContain(part);
		}
		expect(rows(view).map((row) => row.hasAttribute("data-selected"))).toEqual([
			false,
			false,
			true,
		]);
		await view.unmount();
		const sizes = await mount("sizes");
		const roots = [...sizes.container.querySelectorAll(".table")];
		expect(roots.map((root) => root.getAttribute("data-size"))).toEqual(["sm", "md", "lg"]);
		const heights = roots.map(
			(root) => root.querySelector("tbody tr")!.getBoundingClientRect().height,
		);
		expect(heights[0]).toBeLessThan(heights[1]!);
		expect(heights[1]).toBeLessThan(heights[2]!);
	});

	it(
		"table/tab-order: each control is a tab stop in reading order, and no cell is",
		interactive,
		async () => {
			const view = await mount("default");
			view.container.style.width = "800px";
			await expect.poll(() => slots(view, "scroll")[0]!.hasAttribute("tabindex")).toBe(false);
			const stops: Array<string> = [];
			(document.activeElement as HTMLElement | null)?.blur();
			for (let step = 0; step < 8; step++) {
				await userEvent.tab();
				const stop = document.activeElement!;
				stops.push(stop.getAttribute("aria-label") ?? stop.textContent.trim());
			}
			expect(stops).toEqual([
				"Select all rows",
				"Name",
				"Amount",
				"Select Ada Lovelace",
				"Select Grace Hopper",
				"Select Alan Turing",
				"Pick Grace",
				"Sort Z to A",
			]);
			expect(tableOf(view).querySelector("tr[tabindex], td[tabindex], th[tabindex]")).toBeNull();
		},
	);
});
