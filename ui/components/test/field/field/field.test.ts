import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import FieldCase from "./FieldCase.uf.tsx";

/** The Field's root: Angular renders a host element around it, so it's found by its class. */
function rootOf(view: { locator: { element(): Element } }): HTMLElement {
	const root = view.locator.element().querySelector<HTMLElement>(".field");
	expect(root, "the Field's root").not.toBeNull();
	return root!;
}

/** The root's children, each as its `data-slot`, or `control` for the control. */
function parts(root: Element): Array<string> {
	return Array.from(root.children).map((child) => child.getAttribute("data-slot") ?? "control");
}

describeTargets("field/field", () => {
	it("field/label-position puts a text control's label above it, with the hint between them, and field/error-after the error after it", async () => {
		const view = await mountScenario(FieldCase, "text");
		await view.expectParity("text");
		await expect.element(view.locator).toHaveNoAxeViolations();
		expect(parts(rootOf(view))).toEqual(["label", "hint", "control", "error"]);
	});

	it("field/label-for points the label at the control's id, from the Field's id (field/stable-id)", async () => {
		const view = await mountScenario(FieldCase, "text");
		const root = rootOf(view);
		const input = view.getByRole("textbox", { name: "Email address" });
		await expect.element(input).toHaveAttribute("id", "text-email");
		expect(root.querySelector('[data-slot="label"]')?.getAttribute("for")).toBe("text-email");
		expect(root.querySelector('[data-slot="hint"]')?.id).toBe("text-email-hint");
		expect(root.querySelector('[data-slot="error"]')?.id).toBe("text-email-error");
	});

	it("field/described describes the control by its hint, then its error, and field/invalid-state marks it invalid", async () => {
		const view = await mountScenario(FieldCase, "text");
		const input = view.getByRole("textbox", { name: "Email address" });
		await expect
			.element(input)
			.toHaveAttribute("aria-describedby", "text-email-hint text-email-error");
		await expect
			.element(input)
			.toHaveAccessibleDescription(
				"We'll only use it to send your receipt Enter your email address",
			);
		await expect.element(input).toHaveAttribute("aria-invalid", "true");
		await expect.element(input).toBeRequired();
	});

	it("field/not-live renders the error as plain text, not a live region", async () => {
		const view = await mountScenario(FieldCase, "text");
		const error = rootOf(view).querySelector('[data-slot="error"]')!;
		expect(error.tagName).toBe("P");
		expect(error.hasAttribute("role")).toBe(false);
		expect(error.hasAttribute("aria-live")).toBe(false);
	});

	it("field/no-empty-error renders no hint or error, and sets no description or invalid state, without them", async () => {
		const view = await mountScenario(FieldCase, "plain");
		await view.expectParity("plain");
		const root = rootOf(view);
		expect(parts(root)).toEqual(["label", "control"]);
		const input = view.getByRole("textbox", { name: "Full name" });
		await expect.element(input).not.toHaveAttribute("aria-describedby");
		await expect.element(input).not.toHaveAttribute("aria-invalid");
		await expect.element(input).not.toBeRequired();
	});

	it("field/described puts a Textarea's count after the Field's hint", async () => {
		const view = await mountScenario(FieldCase, "textarea");
		await view.expectParity("textarea");
		await expect.element(view.locator).toHaveNoAxeViolations();
		await expect
			.element(view.getByRole("textbox", { name: "Bio" }))
			.toHaveAttribute("aria-describedby", "bio-hint bio-count");
	});

	it("field/one-name gives a Checkbox no label, so it keeps its own, with the hint and error after it", async () => {
		const view = await mountScenario(FieldCase, "checkbox");
		await view.expectParity("checkbox");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const root = rootOf(view);
		expect(root.getAttribute("data-control")).toBe("checkbox");
		expect(parts(root)).toEqual(["control", "hint", "error"]);
		const box = view.getByRole("checkbox", { name: "I agree to the terms" });
		await expect.element(box).toHaveAttribute("id", "terms");
		await expect.element(box).toHaveAttribute("aria-describedby", "terms-hint terms-error");
		await expect.element(box).toHaveAttribute("aria-invalid", "true");
		await expect.element(box).toBeRequired();
	});

	it("field/label-position puts a Switch after its label, with the hint and error under them", async () => {
		const view = await mountScenario(FieldCase, "switch");
		await view.expectParity("switch");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const root = rootOf(view);
		expect(parts(root)).toEqual(["label", "control", "hint", "error"]);
		const control = view.getByRole("switch", { name: "Price alerts" });
		await expect.element(control).toHaveAttribute("aria-describedby", "alerts-hint alerts-error");
		await expect.element(control).toHaveAttribute("aria-invalid", "true");
		await expect.element(control).toBeRequired();
	});

	it("field/required-native never requires a Checkbox Group, which its legend names, with the hint and error after it", async () => {
		const view = await mountScenario(FieldCase, "checkbox-group");
		await view.expectParity("checkbox-group");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const root = rootOf(view);
		expect(parts(root)).toEqual(["control", "hint", "error"]);
		const group = view.getByRole("group", { name: "How can we contact you?" });
		await expect.element(group).toHaveAttribute("aria-describedby", "contact-hint contact-error");
		await expect.element(group).toHaveAttribute("aria-invalid", "true");
		for (const name of ["Email", "Text message"]) {
			await expect.element(view.getByRole("checkbox", { name })).not.toBeRequired();
		}
	});

	it("field/required-native requires each radio of a Radio Group, which renders the Field's hint and error itself", async () => {
		const view = await mountScenario(FieldCase, "radio-group");
		await view.expectParity("radio-group");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const root = rootOf(view);
		expect(root.getAttribute("data-control")).toBe("radio-group");
		expect(parts(root)).toEqual(["control"]);
		expect(root.querySelector(":scope > label")).toBeNull();
		const group = view.getByRole("radiogroup", { name: "Delivery" });
		await expect.element(group).toHaveAttribute("aria-describedby", "delivery-hint delivery-error");
		await expect.element(group).toHaveAttribute("aria-invalid", "true");
		await expect
			.element(group)
			.toHaveAccessibleDescription("Express arrives the next working day Choose a delivery option");
		for (const name of ["Standard", "Express"]) {
			await expect.element(view.getByRole("radio", { name })).toBeRequired();
		}
	});

	it("field/disabled disables each kind of control, which field/role-and-name finds by its label or legend", async () => {
		const view = await mountScenario(FieldCase, "disabled");
		await view.expectParity("disabled");
		await expect.element(view.getByRole("textbox", { name: "Full name" })).toBeDisabled();
		await expect.element(view.getByRole("textbox", { name: "Bio" })).toBeDisabled();
		await expect.element(view.getByRole("checkbox", { name: "Terms" })).toBeDisabled();
		await expect.element(view.getByRole("switch", { name: "Alerts" })).toBeDisabled();
		await expect.element(view.getByRole("group", { name: "Contact" })).toHaveAttribute("disabled");
		for (const name of ["Email", "Text message"]) {
			await expect.element(view.getByRole("checkbox", { name })).toBeDisabled();
		}
		for (const name of ["Standard", "Express"]) {
			await expect.element(view.getByRole("radio", { name })).toBeDisabled();
		}
	});

	it("field/data-attributes mirrors the size and the kind of control, and marks its parts", async () => {
		const view = await mountScenario(FieldCase, "sizes");
		await view.expectParity("sizes");
		const roots = Array.from(view.locator.element().querySelectorAll(".field"));
		expect(roots.map((root) => root.getAttribute("data-size"))).toEqual(["xs", "md", "xl"]);
		expect(roots.map((root) => root.getAttribute("data-control"))).toEqual([
			"text",
			"text",
			"text",
		]);
		// The Field hands its size to the control.
		expect(roots.map((root) => root.querySelector(".input")?.getAttribute("data-size"))).toEqual([
			"xs",
			"md",
			"xl",
		]);
	});

	it(
		"field/deterministic-dom keeps the control and what people typed while an error and a hint come and go",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(FieldCase, "toggle");
			await view.expectParity("toggle");
			const input = view.getByRole("textbox", { name: "Email address" });
			await view.user.type(input, "ada@");
			const element = input.element();
			await view.user.click(view.getByRole("button", { name: "Toggle the error" }));
			await view.expectParity("toggle-error");
			await expect.element(input).toHaveAttribute("aria-invalid", "true");
			await expect.element(input).toHaveAttribute("aria-describedby", "toggle-email-error");
			await expect.element(input).toHaveAccessibleDescription("Enter a full email address");
			await view.user.click(view.getByRole("button", { name: "Add the hint" }));
			await view.expectParity("toggle-hint");
			await expect
				.element(input)
				.toHaveAttribute("aria-describedby", "toggle-email-hint toggle-email-error");
			await view.user.click(view.getByRole("button", { name: "Toggle the error" }));
			await view.expectParity("toggle-cleared");
			await expect.element(input).not.toHaveAttribute("aria-invalid");
			await expect.element(input).toHaveAttribute("aria-describedby", "toggle-email-hint");
			expect(rootOf(view).querySelector('[data-slot="error"]')).toBeNull();
			await expect.element(input).toHaveValue("ada@");
			if (view.target === "solid") {
				// A known gap: Solid calls the slot again when one of its props changes, which renders a
				// new control, so it loses focus and the caret. Unframework's Solid output would need to
				// pass the slot's props as getters. This fails once it does, so the gap can be closed.
				expect(input.element()).not.toBe(element);
			} else {
				expect(input.element()).toBe(element);
			}
		},
	);
});
