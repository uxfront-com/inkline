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

import ProgressBaseCase from "./ProgressBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type Page = Pick<View, "container">;
const bar = (view: Page) => view.container.querySelector<HTMLElement>('[role="progressbar"]')!;
const fill = (view: Page) => bar(view).querySelector<HTMLElement>('[data-slot="indicator"]')!;
const width = (view: Page) => bar(view).style.getPropertyValue("--progress--value");
const warnings = (pattern: RegExp) =>
	capturedConsole().filter((entry) => pattern.test(entry.message));

interface Values {
	value?: number | null;
	max?: number;
	valueText?: string;
}

/** Mounts a bar with each set of props in turn, and hands it to `check` with the percentage it should say. */
async function each(
	cases: Array<[props: Values, percentage?: number]>,
	check: (view: View, percentage: number | undefined, props: Values) => void,
) {
	for (const [props, percentage] of cases) {
		const view = await mount(ProgressBaseCase, { props: { ...props } });
		check(view, percentage, props);
		await view.unmount();
	}
}

/** With no value, a bar says none, in numbers or in words. */
function expectUnknown(view: View) {
	expect(bar(view).hasAttribute("aria-valuenow")).toBe(false);
	expect(bar(view).hasAttribute("aria-valuetext")).toBe(false);
	expect(bar(view).getAttribute("data-indeterminate")).toBe("");
	expect(width(view)).toBe("");
}

describeTargets("progress/progress-base", () => {
	it("progress/deterministic-dom: renders the same on every target, with no generated ids", async () => {
		for (const scenario of [
			"known",
			"words",
			"hundredths",
			"fraction",
			"nearly",
			"done",
			"unknown",
			"labelled",
			"slotted",
		]) {
			const view = await mountScenario(ProgressBaseCase, scenario);
			await view.expectParity(scenario);
			expect(bar(view).querySelectorAll("[id]")).toHaveLength(0);
			await view.unmount();
		}
	});

	it("progress/role: is a progressbar, with no orientation and no place in the tab order", async () => {
		const view = await mountScenario(ProgressBaseCase, "known");
		expect(bar(view).localName).toBe("div");
		expect(bar(view).hasAttribute("aria-orientation")).toBe(false);
		expect(bar(view).hasAttribute("tabindex")).toBe(false);
	});

	it("progress/accessible-name: takes its name from its label or from visible text, and passes axe", async () => {
		const view = await mountScenario(ProgressBaseCase, "known");
		await expect
			.element(view.getByRole("progressbar", { name: "Uploading files" }))
			.toBeInTheDocument();
		await expect.element(view.locator).toHaveNoAxeViolations();
		await view.unmount();
		const labelled = await mountScenario(ProgressBaseCase, "labelled");
		const named = labelled.getByRole("progressbar", { name: "Uploading files" });
		await expect.element(named).toHaveAccessibleDescription("This can take a few minutes.");
		await expect.element(labelled.locator).toHaveNoAxeViolations();
	});

	it("progress/value: exposes a whole percentage, rounded down", async () => {
		await each(
			[
				[{ value: 0, max: 100 }, 0],
				[{ value: 3, max: 10 }, 30],
				[{ value: 2, max: 3 }, 66],
				// Without the rounding, 0.29 of 1 comes out as 28, and so does 29 of 100 when it divides first.
				[{ value: 29, max: 100 }, 29],
				[{ value: 0.29, max: 1 }, 29],
				// Rounding to fewer decimals would call this one 29.
				[{ value: 28.96, max: 100 }, 28],
				[{ value: -5, max: 100 }, 0],
			],
			(view, percentage) => {
				expect(bar(view).getAttribute("aria-valuenow")).toBe(String(percentage));
				expect(bar(view).getAttribute("aria-valuemin")).toBe("0");
				expect(bar(view).getAttribute("aria-valuemax")).toBe("100");
				expect(width(view)).toBe(`${percentage}%`);
			},
		);
	});

	it("progress/done-is-100: says 100 only once the value reaches max", async () => {
		await each(
			[
				[{ value: 99.9, max: 100 }, 99],
				[{ value: 99.9999999, max: 100 }, 99],
				[{ value: 999, max: 1000 }, 99],
				[{ value: 1, max: 1 }, 100],
				[{ value: 12, max: 10 }, 100],
			],
			(view, percentage) => {
				expect(bar(view).getAttribute("aria-valuenow")).toBe(String(percentage));
			},
		);
	});

	it("progress/default-max: counts to 100 when max is left out", async () => {
		const view = await mountScenario(ProgressBaseCase, "known");
		expect(bar(view).getAttribute("aria-valuenow")).toBe("45");
	});

	it("progress/value-text: says the value in words, next to the percentage", async () => {
		await each(
			[
				[{ value: 0, max: 10, valueText: "0 of 10 files" }, 0],
				[{ value: 3, max: 10, valueText: "3 of 10 files" }, 30],
			],
			(view, percentage, { valueText }) => {
				expect(bar(view).getAttribute("aria-valuetext")).toBe(valueText);
				expect(bar(view).getAttribute("aria-valuenow")).toBe(String(percentage));
			},
		);
	});

	it("progress/unknown: exposes no value, in numbers or in words", async () => {
		const valueText = "3 of 10 files";
		await each([[{ valueText }], [{ value: null, valueText }]], expectUnknown);
	});

	// Astro's harness takes only JSON values, which these aren't.
	it(
		"progress/unknown: takes a value that isn't a finite number as unknown",
		interactive,
		async () => {
			const valueText = "3 of 10 files";
			await each(
				[
					[{ value: Number.NaN, valueText }],
					[{ value: Number.POSITIVE_INFINITY, valueText }],
					[{ value: Number.NEGATIVE_INFINITY, valueText }],
				],
				expectUnknown,
			);
		},
	);

	it(
		"progress/becomes-known: shows a value that arrives later on the same element, and can lose it again",
		interactive,
		async () => {
			// `undefined` rather than left out: the harness's Svelte props miss a key that's added later.
			const view = await mount(ProgressBaseCase, { props: { max: 40, value: undefined } });
			const [root, indicator] = [bar(view), fill(view)];
			expect(root.getAttribute("data-indeterminate")).toBe("");

			await view.rerender({ max: 40, value: 12 });
			await view.expectParity("arrives");
			await expect.poll(() => bar(view).getAttribute("aria-valuenow")).toBe("30");
			expect(bar(view)).toBe(root);
			expect(fill(view)).toBe(indicator);
			expect(width(view)).toBe("30%");
			expect(root.hasAttribute("data-indeterminate")).toBe(false);

			await view.rerender({ max: 40, value: null });
			await view.expectParity("leaves");
			await expect.poll(() => bar(view).hasAttribute("aria-valuenow")).toBe(false);
			expect(bar(view)).toBe(root);
			expect(width(view)).toBe("");
			expect(root.getAttribute("data-indeterminate")).toBe("");
		},
	);

	it(
		"progress/stateless: shows whatever value it's given, and announces nothing",
		interactive,
		async () => {
			const view = await mount(ProgressBaseCase, { props: { value: 80 } });
			// Whether a lower value makes sense is up to the page, so the bar doesn't hold on to the higher one.
			await view.rerender({ value: 20 });
			await view.expectParity("lower");
			await expect.poll(() => bar(view).getAttribute("aria-valuenow")).toBe("20");
			expect(document.querySelector('[aria-live], [role="status"], [role="alert"]')).toBeNull();
		},
	);

	it("progress/decorative-fill: hides the fill from assistive technologies, and puts no text in the bar", async () => {
		const view = await mountScenario(ProgressBaseCase, "words");
		expect(fill(view).getAttribute("aria-hidden")).toBe("true");
		expect(bar(view).textContent?.trim()).toBe("");
	});

	it("progress/root-attributes: puts attributes, a class and a style on the root", async () => {
		const view = await mountScenario(ProgressBaseCase, "labelled");
		expect(bar(view).id).toBe("upload");
		expect([...bar(view).classList]).toEqual(["mine"]);
		expect(bar(view).dataset["page"]).toBe("files");
		// A style of the page's own joins the one that holds the value.
		expect(bar(view).style.marginTop).toBe("1px");
		expect(width(view)).toBe("30%");
	});

	it("progress/data-attributes: marks the fill and an unknown length, and mirrors the color and size it's given", async () => {
		const view = await mount(ProgressBaseCase, {
			props: { value: 30, color: "success", size: "lg" },
		});
		expect(fill(view)).not.toBeNull();
		expect(bar(view).dataset["color"]).toBe("success");
		expect(bar(view).dataset["size"]).toBe("lg");
		expect(bar(view).hasAttribute("data-indeterminate")).toBe(false);
	});

	it("draws the slotted fill in place of its own", async () => {
		const view = await mountScenario(ProgressBaseCase, "slotted");
		expect(bar(view).querySelectorAll('[data-slot="indicator"]')).toHaveLength(1);
		expect(fill(view).classList.contains("fill")).toBe(true);
	});

	it("progress/dev-warnings: warns when it has no name, and only then", interactive, async () => {
		const warning = /\[IProgress\] has no name/;
		const labelled = await mountScenario(ProgressBaseCase, "labelled");
		await labelled.unmount();
		const known = await mountScenario(ProgressBaseCase, "known");
		await known.unmount();
		expect(warnings(/\[IProgress\]/)).toHaveLength(0);

		allowConsole(warning, "The case renders a bar with no name.");
		await mount(ProgressBaseCase, { props: { scenario: "unnamed" } });
		await expect.poll(() => warnings(warning)).toHaveLength(1);
	});

	it(
		"progress/dev-warnings: warns about a max it can't count to, whenever it gets one, and shows no value",
		interactive,
		async () => {
			const warning = /\[IProgress\] has a max of/;
			allowConsole(warning, "The case renders bars with a max of 0 or less.");
			const view = await mount(ProgressBaseCase, { props: { value: 3, max: 0 } });
			await expect.poll(() => warnings(warning)).toHaveLength(1);
			expect(bar(view).hasAttribute("aria-valuenow")).toBe(false);
			expect(bar(view).getAttribute("data-indeterminate")).toBe("");

			await view.rerender({ value: 3, max: 10 });
			await view.expectParity("good-max");
			await expect.poll(() => bar(view).getAttribute("aria-valuenow")).toBe("30");
			expect(warnings(warning)).toHaveLength(1);

			await view.rerender({ value: 3, max: -1 });
			await view.expectParity("bad-max");
			await expect.poll(() => warnings(warning)).toHaveLength(2);
			expect(bar(view).hasAttribute("aria-valuenow")).toBe(false);
		},
	);
});
