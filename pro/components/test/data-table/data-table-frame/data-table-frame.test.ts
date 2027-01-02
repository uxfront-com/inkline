import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import { expectSaid, listen, tableIn, wait } from "../page";
import DataTableFrameCase from "./DataTableFrameCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

describeTargets("data-table/data-table-frame", () => {
	it("says how many rows a search leaves, from its view", interactive, async () => {
		const view = await mount(DataTableFrameCase, {});
		const table = tableIn(view);
		await userEvent.click(table.search());
		await wait();
		const { said, stop } = listen();
		await userEvent.fill(table.search(), "zoe");
		await expectSaid(said, ["4 rows"]);
		await userEvent.fill(table.search(), "");
		await expectSaid(said, ["4 rows", "50 rows"]);
		stop();
	});
});
