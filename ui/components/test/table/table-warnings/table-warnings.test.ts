import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import { tableProblems } from "../../../src/components/table/data";
import { narrow } from "../narrow";
import TableWarningsCase from "./TableWarningsCase.uf.tsx";

const warnings = () =>
	capturedConsole()
		.map(({ message }) => message)
		.filter((message) => message.includes("[ITable]"));

describeTargets("table/table-warnings", () => {
	it("renders the same on every target, and warns about nothing", async () => {
		const view = await mountScenario(TableWarningsCase, "fine");
		await narrow(view);
		await view.expectParity("fine");
		expect(warnings()).toEqual([]);
	});

	for (const [scenario, message] of [
		["caption", "has no caption"],
		["label", 'has no label for the column "role"'],
	] as const) {
		it(
			`table/dev-warnings: warns once that it ${message}`,
			{ requires: ["interactivity"] },
			async () => {
				allowConsole(/\[ITable\]/, "The case makes the mistake on purpose.");
				await mount(TableWarningsCase, { props: { scenario } });
				await expect.poll(warnings).toHaveLength(1);
				expect(warnings()[0]).toContain(message);
			},
		);
	}

	// Svelte stops at a repeated key before the table can say so, so this asks for the message.
	it("table/dev-warnings: names a key and an id that are there twice, each one time", () => {
		const ada = { id: "ada" };
		const name = { key: "name", label: "Name" };
		const problems = tableProblems("Team", [name, name, name], [ada, { id: "alan" }, ada]);
		expect(problems.split("\n")).toEqual([
			expect.stringContaining('two columns with the key "name"'),
			expect.stringContaining('two rows with the id "ada"'),
		]);
		expect(tableProblems("Team", [name], [ada])).toBe("");
	});

	it(
		"table/dev-warnings: warns about a caption that goes later",
		{ requires: ["interactivity"] },
		async () => {
			allowConsole(/\[ITable\]/, "The case makes the mistake on purpose.");
			const view = await mount(TableWarningsCase, { props: { scenario: "late" } });
			expect(warnings()).toEqual([]);
			await userEvent.click(view.getByRole("button", { name: "Clear the caption" }));
			await expect.poll(warnings).toHaveLength(1);
			expect(warnings()[0]).toContain("has no caption");
		},
	);
});
