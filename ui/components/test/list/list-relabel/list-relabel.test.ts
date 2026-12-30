import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import ListRelabelCase from "./ListRelabelCase.uf.tsx";

describeTargets("list/list-relabel", () => {
	it("shows each row's new label", { requires: ["interactivity"] }, async () => {
		const view = await mount(ListRelabelCase);
		const labels = () =>
			[...view.container.querySelectorAll('[data-slot="label"]')].map((label) =>
				label.textContent.trim(),
			);
		await expect.poll(labels).toEqual(["Ada", "Bob"]);
		await userEvent.click(view.container.querySelector("button")!);
		await expect.poll(labels).toEqual(["Ada renamed", "Bob renamed"]);
	});
});
