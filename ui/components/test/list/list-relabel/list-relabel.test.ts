import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";

import ListRelabelCase from "./ListRelabelCase.uf.tsx";

describeTargets("list/list-relabel", () => {
	it(
		"list/items shows a row's new label when the page changes it",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mount(ListRelabelCase);
			const texts = (part: string) =>
				["styled", "headless"].map((id) =>
					view.container.querySelector(`#${id} [data-slot="${part}"]`)?.textContent.trim(),
				);
			expect(texts("label")).toEqual(["Bob Stone", "Bob Stone"]);
			view.container.querySelector<HTMLButtonElement>("div > button")!.click();
			await expect.poll(() => texts("description")).toEqual(["Owner", "Owner"]);
			expect(texts("label")).toEqual(["Robert Stone", "Robert Stone"]);
		},
	);
});
