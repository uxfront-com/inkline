import { capturedConsole, describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import CheckboxCase from "./CheckboxCase.uf.tsx";

describeTargets("checkbox/checkbox", () => {
	it("renders the control with its name and state", async () => {
		const view = await mountScenario(CheckboxCase, "unchecked");
		await view.expectParity("unchecked");
		await expect.element(view.getByRole("checkbox", { name: "Accept" })).not.toBeChecked();
		await expect.element(view.getByRole("status")).toHaveTextContent("off");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("renders the bound model's value", async () => {
		const view = await mountScenario(CheckboxCase, "checked");
		await view.expectParity("checked");
		await expect.element(view.getByRole("checkbox", { name: "Accept" })).toBeChecked();
		await expect.element(view.getByRole("status")).toHaveTextContent("on");
	});

	it(
		"follows its parent's change of the model and writes nothing back",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(CheckboxCase, "parent");
			await view.expectParity("parent");
			const control = view.getByRole("checkbox", { name: "Accept" });
			await view.user.click(view.getByRole("button", { name: "Select all" }));
			await view.expectParity("parent-checked");
			await expect.element(control).toBeChecked();
			await expect.element(view.getByRole("status")).toHaveTextContent("on");
			await view.user.click(view.getByRole("button", { name: "Select all" }));
			await view.expectParity("parent-unchecked");
			await expect.element(control).not.toBeChecked();
			await expect.element(view.getByRole("status")).toHaveTextContent("off");
			// Only the parent's own two changes. A write back of the same value is invisible here, since
			// the parent's setter ignores it: `ui/react` and `ui/solid` test the change callback itself.
			expect(view.emitted("change")).toEqual([[true], [false]]);
		},
	);

	it("writes the model on a click and on Space", { requires: ["interactivity"] }, async () => {
		const view = await mountScenario(CheckboxCase, "unchecked");
		await view.expectParity("unchecked-2");
		const control = view.getByRole("checkbox", { name: "Accept" });
		await view.user.click(control);
		await view.expectParity("clicked");
		await expect.element(control).toBeChecked();
		await expect.element(view.getByRole("status")).toHaveTextContent("on");
		await view.user.keyboard(" ");
		await view.expectParity("spaced");
		await expect.element(control).not.toBeChecked();
		expect(view.emitted("change")).toEqual([[true], [false]]);
	});

	it(
		"marks a read-only control and keeps its value on a click and on Space",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(CheckboxCase, "readonly");
			await view.expectParity("readonly");
			const control = view.getByRole("checkbox", { name: "Accept" });
			await expect.element(control).toHaveAttribute("aria-readonly", "true");
			await expect.element(control).toBeChecked();
			await view.user.click(control);
			await view.expectParity("readonly-clicked");
			await expect.element(control).toBeChecked();
			await view.user.keyboard(" ");
			await view.expectParity("readonly-spaced");
			await expect.element(control).toBeChecked();
			await expect.element(view.getByRole("status")).toHaveTextContent("on");
			expect(view.emitted("change")).toEqual([]);
		},
	);

	it("disables the control", async () => {
		const view = await mountScenario(CheckboxCase, "disabled");
		await view.expectParity("disabled");
		await expect.element(view.getByRole("checkbox", { name: "Accept" })).toBeDisabled();
	});

	it("shows the mixed state", { requires: ["interactivity"] }, async () => {
		const view = await mountScenario(CheckboxCase, "indeterminate");
		await view.expectParity("indeterminate");
		const control = view.getByRole("checkbox", { name: "Accept" });
		expect((control.element() as HTMLInputElement).indeterminate).toBe(true);
		await expect.element(control).toBePartiallyChecked();
	});

	it("labels a box with its slot over its label", async () => {
		const view = await mountScenario(CheckboxCase, "unchecked");
		await view.expectParity("unchecked-3");
		await expect.element(view.getByRole("checkbox", { name: "From the slot" })).toBeInTheDocument();
		await expect.element(view.getByText("Overridden")).not.toBeInTheDocument();
	});

	it("passes its accessible name and description to the native control", async () => {
		const view = await mountScenario(CheckboxCase, "attributes");
		await view.expectParity("attributes");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const control = view.getByRole("checkbox", { name: "Accept the terms" });
		await expect.element(control).toHaveAttribute("aria-label", "Accept the terms");
		await expect.element(control).toHaveAttribute("aria-describedby", "terms-hint");
		await expect.element(control).toHaveAccessibleDescription("You can withdraw at any time.");
	});

	it("checkbox/invalid-state sets aria-invalid only while asked to, described by its error", async () => {
		const view = await mountScenario(CheckboxCase, "invalid");
		await view.expectParity("invalid");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const invalid = view.getByRole("checkbox", { name: "I agree to the terms" });
		await expect.element(invalid).toHaveAttribute("aria-invalid", "true");
		await expect
			.element(invalid)
			.toHaveAccessibleDescription("Agree to the terms to create an account");
		await expect
			.element(view.getByRole("checkbox", { name: "Remember me" }))
			.not.toHaveAttribute("aria-invalid");
	});

	it("checkbox/form-control sends its value under its name while it's checked", async () => {
		const view = await mountScenario(CheckboxCase, "form");
		await view.expectParity("form");
		const form = view.getByRole("form", { name: "Sign up" }).element() as HTMLFormElement;
		const data = new FormData(form);
		expect(data.getAll("updates")).toEqual(["weekly"]);
		expect(data.has("remember")).toBe(false);
	});

	it(
		"checkbox/form-control sends an unbound box once it's checked, and a bound one no more once it's unchecked",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(CheckboxCase, "form");
			await view.expectParity("form-2");
			const form = view.getByRole("form", { name: "Sign up" }).element() as HTMLFormElement;
			await view.user.click(view.getByRole("checkbox", { name: "Remember me" }));
			await view.user.click(view.getByRole("checkbox", { name: "Updates" }));
			await view.expectParity("form-flipped");
			const data = new FormData(form);
			expect(data.getAll("remember")).toEqual(["on"]);
			expect(data.has("updates")).toBe(false);
			expect(view.emitted("change")).toEqual([[false]]);
		},
	);

	it("checkbox/data-attributes mirrors the size as data-size and marks its parts with data-slot", async () => {
		const view = await mountScenario(CheckboxCase, "sizes");
		await view.expectParity("sizes");
		const control = view.getByRole("checkbox", { name: "Medium" }).element();
		expect(control.getAttribute("data-slot")).toBe("box");
		const root = control.closest("label");
		expect(root?.getAttribute("data-size")).toBe("md");
		expect(root?.querySelector("[data-slot='label']")?.textContent).toBe("Medium");
	});

	it("checkbox/decorative-indicator renders the indicator between the box and the label, with both marks, hidden from assistive technologies", async () => {
		const view = await mountScenario(CheckboxCase, "invalid");
		await view.expectParity("invalid-2");
		const control = view.getByRole("checkbox", { name: "I agree to the terms" }).element();
		const root = control.closest("label") as HTMLElement;
		const parts = [...root.querySelectorAll("[data-slot]")].map((part) =>
			part.getAttribute("data-slot"),
		);
		expect(parts).toEqual(["box", "indicator", "label"]);
		const indicator = root.querySelector("[data-slot='indicator']");
		expect(indicator?.localName).toBe("svg");
		expect(indicator?.getAttribute("aria-hidden")).toBe("true");
		const marks = [...(indicator?.children ?? [])].map((mark) => mark.getAttribute("data-mark"));
		expect(marks).toEqual(["check", "dash"]);
	});

	it("checkbox sizes give each of the five its box in rem", async () => {
		const view = await mountScenario(CheckboxCase, "sizes");
		// The test page loads no styles, so the recipe's classes stand in for the box's size.
		const boxes = [
			["Extra small", "xs", "0.75rem"],
			["Small", "sm", "0.875rem"],
			["Medium", "md", "1rem"],
			["Large", "lg", "1.25rem"],
			["Extra large", "xl", "1.5rem"],
		] as const;
		for (const [name, size, width] of boxes) {
			const control = view.getByRole("checkbox", { name }).element();
			expect(control.closest("label")?.getAttribute("data-size"), name).toBe(size);
			expect(control.classList, name).toContain(`_width:[${width}]`);
			expect(control.classList, name).toContain(`_height:[${width}]`);
		}
	});

	it("checkbox/control-attributes puts a consumer's attributes on the <input>, and its class and style on the <label>", async () => {
		const view = await mountScenario(CheckboxCase, "rest");
		await view.expectParity("rest");
		const control = view.getByRole("checkbox", { name: "Remember me" }).element();
		expect(control.getAttribute("data-test")).toBe("remember");
		expect(control.getAttribute("title")).toBe("Keeps you signed in");
		expect(control.classList).not.toContain("wide");
		expect((control as HTMLElement).style.marginTop).toBe("");
		const root = control.closest("label") as HTMLElement;
		expect(root.classList).toContain("wide");
		expect(root.classList).toContain("checkbox");
		expect(root.style.marginTop).toBe("4px");
		expect(root.hasAttribute("data-test")).toBe(false);
		expect(root.hasAttribute("title")).toBe(false);
	});

	it(
		"checkbox/control-attributes gives a consumer's ref the <input>",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(CheckboxCase, "rest");
			await view.expectParity("rest-2");
			await view.user.click(view.getByRole("button", { name: "Focus the box" }));
			await view.expectParity("rest-focused");
			await expect.element(view.getByRole("checkbox", { name: "Remember me" })).toHaveFocus();
		},
	);

	it(
		"checkbox/control-attributes runs a consumer's click listener beside the bound model",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(CheckboxCase, "rest");
			await view.expectParity("rest-3");
			const control = view.getByRole("checkbox", { name: "Remember me" });
			await view.user.click(control);
			await view.expectParity("rest-checked");
			await expect.element(control).toBeChecked();
			await expect.element(view.getByRole("status")).toHaveTextContent("on");
			await view.user.click(control);
			await view.expectParity("rest-unchecked");
			await expect.element(view.getByRole("status")).toHaveTextContent("off");
			expect(view.emitted("native")).toEqual([["click on input"], ["click on input"]]);
			expect(view.emitted("change")).toEqual([[true], [false]]);
		},
	);

	it(
		"checkbox/control-attributes runs a consumer's click listener on a read-only box, which still doesn't toggle",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(CheckboxCase, "rest");
			await view.expectParity("rest-4");
			const control = view.getByRole("checkbox", { name: "Locked" });
			await view.user.click(control);
			await view.expectParity("rest-locked");
			await expect.element(control).toBeChecked();
			expect(view.emitted("native")).toEqual([["locked click on input"]]);
		},
	);

	it(
		"checkbox/indeterminate sets and clears the mixed state from its prop, and a click clears it",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(CheckboxCase, "mixed");
			await view.expectParity("mixed");
			const control = view.getByRole("checkbox", { name: "Select all" });
			const toggle = view.getByRole("button", { name: "Toggle mixed" });
			await expect.element(control).not.toBePartiallyChecked();
			await view.user.click(toggle);
			await view.expectParity("mixed-set");
			await expect.element(control).toBePartiallyChecked();
			await view.user.click(toggle);
			await view.expectParity("mixed-cleared");
			await expect.element(control).not.toBePartiallyChecked();
			await expect.element(control).not.toBeChecked();
			await view.user.click(toggle);
			await view.user.click(control);
			await view.expectParity("mixed-clicked");
			expect((control.element() as HTMLInputElement).indeterminate).toBe(false);
			await expect.element(control).toBeChecked();
		},
	);

	it(
		"checkbox/dev-warnings stays quiet for a box named by its label or aria-label",
		{ requires: ["interactivity"] },
		async () => {
			await mountScenario(CheckboxCase, "attributes");
			await mountScenario(CheckboxCase, "unchecked");
			expect(capturedConsole().filter((entry) => entry.level === "warn")).toEqual([]);
		},
	);
});
