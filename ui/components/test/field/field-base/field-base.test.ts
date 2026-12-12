import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mountScenario,
} from "@unframework.dev/testing";
import { expect } from "vitest";

import FieldBaseCase from "./FieldBaseCase.uf.tsx";

/** The warnings captured so far that match `pattern`. */
const warnings = (pattern: RegExp) =>
	capturedConsole().filter((entry) => pattern.test(entry.message));

describeTargets("field/field-base", () => {
	it("field/controls-unchanged wires a native control through the slot's props, with no class of its own", async () => {
		const view = await mountScenario(FieldBaseCase, "native");
		await view.expectParity("native");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const root = view.locator.element().querySelector<HTMLElement>("[data-control]")!;
		expect(root.getAttribute("data-control")).toBe("text");
		expect(root.getAttribute("data-size")).toBe("lg");
		expect(root.hasAttribute("class")).toBe(false);
		expect(
			Array.from(root.children).map((child) => child.getAttribute("data-slot") ?? child.localName),
		).toEqual(["label", "hint", "input", "error"]);
		const input = view.getByRole("textbox", { name: "Email address" });
		await expect
			.element(input)
			.toHaveAttribute("aria-describedby", "native-email-hint native-email-error");
		await expect.element(input).toHaveAttribute("aria-invalid", "true");
		await expect.element(input).toBeRequired();
		await expect.element(input).not.toBeDisabled();
	});

	it("field/required-native never asks a Checkbox Group for required", async () => {
		const view = await mountScenario(FieldBaseCase, "group");
		await view.expectParity("group");
		const group = view.getByRole("group", { name: "Contact" });
		await expect.element(group).not.toHaveAttribute("data-required");
		await expect.element(group).toHaveAttribute("aria-describedby", "contact-hint");
	});

	it(
		"field/dev-warnings warns in development when it has no id",
		{ requires: ["interactivity"] },
		async () => {
			const pattern = /\[IField\] has no id/;
			allowConsole(pattern, "The case renders a Field with an empty id on purpose.");
			const view = await mountScenario(FieldBaseCase, "no-id");
			await view.expectParity("no-id");
			await expect.poll(() => warnings(pattern)).toHaveLength(1);
		},
	);

	it(
		"field/dev-warnings warns in development when it labels a control that names itself",
		{ requires: ["interactivity"] },
		async () => {
			const pattern = /\[IField\] has a label, but its checkbox control names itself/;
			allowConsole(pattern, "The case gives a Checkbox's Field a label on purpose.");
			const view = await mountScenario(FieldBaseCase, "checkbox-label");
			await view.expectParity("checkbox-label");
			await expect.poll(() => warnings(pattern)).toHaveLength(1);
			// It renders no label for it either, so the Checkbox keeps its own name (field/one-name).
			await expect
				.element(view.getByRole("checkbox", { name: "I agree to the terms" }))
				.toBeInTheDocument();
			const root = view.locator.element().querySelector("[data-control]")!;
			expect(root.querySelector(':scope > [data-slot="label"]')).toBeNull();
		},
	);

	it(
		"field/dev-warnings warns in development when it holds a native checkbox",
		{ requires: ["interactivity"] },
		async () => {
			const pattern = /\[IField\] has a native checkbox or radio/;
			allowConsole(pattern, "The case puts a native checkbox in a Field on purpose.");
			const view = await mountScenario(FieldBaseCase, "native-checkbox");
			await view.expectParity("native-checkbox");
			await expect.poll(() => warnings(pattern)).toHaveLength(1);
		},
	);

	it(
		"field/dev-warnings warns in development when it holds other than one control",
		{ requires: ["interactivity"] },
		async () => {
			const pattern = /\[IField\] needs exactly one control, and has 2/;
			allowConsole(pattern, "The case puts two inputs in a Field on purpose.");
			const view = await mountScenario(FieldBaseCase, "two-controls");
			await view.expectParity("two-controls");
			await expect.poll(() => warnings(pattern)).toHaveLength(1);
		},
	);
});
