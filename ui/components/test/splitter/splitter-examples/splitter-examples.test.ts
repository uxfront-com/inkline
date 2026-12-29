import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { page, userEvent } from "vitest/browser";

import SplitterAnatomy from "../../../src/components/splitter/examples/SplitterAnatomy.example.uf.tsx";
import SplitterFolding from "../../../src/components/splitter/examples/SplitterFolding.example.uf.tsx";
import SplitterLanguages from "../../../src/components/splitter/examples/SplitterLanguages.example.uf.tsx";
import SplitterNested from "../../../src/components/splitter/examples/SplitterNested.example.uf.tsx";
import SplitterSaving from "../../../src/components/splitter/examples/SplitterSaving.example.uf.tsx";
import { at, press } from "../../slider/pointer";
import { hasButtons, inputOf, part, rootOf, said, share, useSplitterPage, widen } from "../page";

const interactive = { requires: ["interactivity"] } as const;

useSplitterPage();

describeTargets("splitter/splitter-examples", () => {
	it(
		"splitter/language, splitter/name and splitter/follows-arrow: speaks German, and Persian right to left",
		interactive,
		async () => {
			const view = await mount(SplitterLanguages);
			widen(view, 700);
			const [german, persian] = [rootOf(view, 0), rootOf(view, 1)];
			await expect.poll(() => inputOf(persian)).not.toBeNull();
			expect([said(german), said(persian)]).toEqual(["40\u00a0%", "۴۰٪"]);
			for (const name of ["Breite der Dateiliste", "پهنای فهرست فایل‌ها"]) {
				expect(page.getByRole("slider", { name, exact: true }).elements()).toHaveLength(1);
			}
			for (const [root, value, less, folded] of [
				[german, 45, "Breite der Dateiliste verkleinern", "Eingeklappt"],
				[persian, 35, "کم کردن پهنای فهرست فایل‌ها", "بسته"],
			] as const) {
				await press(at(part(root, "grip"), 0.5));
				await expect.poll(() => hasButtons(root)).toBe(true);
				expect(part(root, "decrease").getAttribute("aria-label")).toBe(less);
				await userEvent.keyboard("{ArrowRight}");
				await expect.poll(() => share(root)).toBe(value);
				await userEvent.keyboard("{Enter}");
				await expect.poll(() => said(root)).toBe(folded);
				await userEvent.keyboard("{Enter}");
			}
			expect(share(german)).toBe(45);
			await expect.element(view.locator).toHaveNoAxeViolations();
		},
	);

	it("splitter/nested: each handle moves on its own", interactive, async () => {
		const view = await mount(SplitterNested);
		widen(view, 900);
		const [outer, inner] = [rootOf(view, 0), rootOf(view, 1)];
		await expect.poll(() => inputOf(inner)).not.toBeNull();
		inputOf(inner).focus();
		await userEvent.keyboard("{ArrowDown}");
		await expect.poll(() => [share(outer), share(inner)]).toEqual([30, 55]);
		inputOf(outer).focus();
		await userEvent.keyboard("{ArrowRight}");
		await expect.poll(() => [share(outer), share(inner)]).toEqual([35, 55]);
	});

	it("splitter/way-back: folds from the app's button, and comes back", interactive, async () => {
		const view = await mount(SplitterFolding);
		widen(view, 700);
		const root = rootOf(view);
		await expect.poll(() => inputOf(root)).not.toBeNull();
		const button = page.getByRole("button", { name: "Hide files" });
		await userEvent.click(button);
		await expect.poll(() => said(root)).toBe("Folded");
		await userEvent.click(page.getByRole("button", { name: "Show files" }));
		await expect.poll(() => [said(root), share(root)]).toEqual(["35%", 35]);
	});

	it("splitter/commits-once: shows what the app would save", interactive, async () => {
		const view = await mount(SplitterSaving);
		widen(view, 700);
		const root = rootOf(view);
		await expect.poll(() => inputOf(root)).not.toBeNull();
		const code = () => JSON.parse(view.container.querySelector("code")!.textContent) as unknown;
		expect(code()).toEqual({ value: 35, folded: false });
		inputOf(root).focus();
		await userEvent.keyboard("{ArrowRight}");
		await expect.poll(code).toEqual({ value: 40, folded: false });
		await userEvent.keyboard("{Enter}");
		await expect.poll(code).toEqual({ value: 40, folded: true });
	});

	it(
		"splitter/press-steps: the anatomy shows both buttons, and nothing takes focus",
		interactive,
		async () => {
			const view = await mount(SplitterAnatomy);
			widen(view, 700);
			await expect.poll(() => hasButtons(rootOf(view))).toBe(true);
			expect(document.activeElement).toBe(document.body);
			expect(view.container.querySelectorAll("[data-anatomy]")).toHaveLength(8);
		},
	);
});
