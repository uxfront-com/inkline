import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import RadioGroupCase from "./RadioGroupCase.uf.tsx";

describeTargets("radio/radio-group", () => {
	it("renders a radio for each option, and checks the model's value", async () => {
		const view = await mountScenario(RadioGroupCase, "default");
		await view.expectParity("default");
		await expect.element(view.getByRole("radiogroup", { name: "Fruit" })).toHaveAriaTree(`
      - radiogroup "Fruit":
        - text: Fruit
        - radio "Apple" [checked]
        - text: Apple
        - radio "Pear"
        - text: Pear
        - radio "Plum" [disabled]
        - text: Plum
        - radio "fig"
        - text: fig
    `);
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("checks an option whose value is empty only when the model holds it", async () => {
		const view = await mountScenario(RadioGroupCase, "none-unset");
		await view.expectParity("none-unset");
		await expect.element(view.getByRole("radio", { name: "No vegetable" })).not.toBeChecked();
		await expect.element(view.getByRole("radio", { name: "None" })).not.toBeChecked();
		await expect.element(view.getByRole("radio", { name: "Apple" })).toBeChecked();
	});

	it("checks an option whose value is empty when the model is set to it", async () => {
		const view = await mountScenario(RadioGroupCase, "none-set");
		await view.expectParity("none-set");
		await expect.element(view.getByRole("radio", { name: "None" })).toBeChecked();
		await expect.element(view.getByRole("radio", { name: "Apple" })).not.toBeChecked();
	});

	it("writes the model on a click and an arrow key", { requires: ["interactivity"] }, async () => {
		const view = await mountScenario(RadioGroupCase, "default");
		await view.expectParity("default-2");
		await view.user.click(view.getByRole("radio", { name: "Pear" }));
		await view.expectParity("pear");
		await expect.element(view.getByRole("status")).toHaveTextContent("pear");
		await view.user.keyboard("{ArrowRight}");
		await view.expectParity("fig");
		await expect.element(view.getByRole("radio", { name: "fig" })).toBeChecked();
		expect(view.emitted("change")).toEqual([["pear"], ["fig"]]);
	});

	it(
		"keeps a read-only selection on a click, Space and the arrow keys",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(RadioGroupCase, "readonly");
			await view.expectParity("readonly");
			await expect
				.element(view.getByRole("radiogroup", { name: "Fruit" }))
				.toHaveAttribute("aria-readonly", "true");
			const apple = view.getByRole("radio", { name: "Apple" });
			const pear = view.getByRole("radio", { name: "Pear" });
			await view.user.click(pear);
			await view.expectParity("readonly-clicked");
			await view.user.keyboard(" ");
			await view.expectParity("readonly-spaced");
			await view.user.focus(apple);
			await view.expectParity("readonly-focused");
			await view.user.keyboard("{ArrowRight}");
			await view.expectParity("readonly-arrowed");
			await view.user.click(apple);
			await view.expectParity("readonly-clicked-checked");
			await view.user.keyboard(" ");
			await view.expectParity("readonly-spaced-checked");
			await expect.element(apple).toBeChecked();
			await expect.element(pear).not.toBeChecked();
			await expect.element(view.getByRole("status")).toHaveTextContent("apple");
			expect(view.emitted("change")).toEqual([]);
		},
	);

	it("disables every option through its fieldset, and dims each one", async () => {
		const view = await mountScenario(RadioGroupCase, "disabled");
		await view.expectParity("disabled");
		await expect.element(view.getByRole("radio", { name: "Apple" })).toBeDisabled();
		await expect.element(view.getByRole("radio", { name: "Pear" })).toBeDisabled();
		// The disabled `<fieldset>` disables the radios, so only an option's own `disabled` is on its
		// radio. The radio recipes style `:disabled`, which a radio in a disabled fieldset matches.
		for (const name of ["Apple", "Pear", "fig"]) {
			const control = view.getByRole("radio", { name }).element();
			expect(control.hasAttribute("disabled"), name).toBe(false);
			expect(control.matches(".radio-field:disabled"), name).toBe(true);
			expect(control.closest("label")?.matches(".radio:has(.radio-field:disabled)"), name).toBe(
				true,
			);
		}
		expect(view.getByRole("radio", { name: "Plum" }).element().hasAttribute("disabled")).toBe(true);
	});

	it("passes its description to the radiogroup", async () => {
		const view = await mountScenario(RadioGroupCase, "attributes");
		await view.expectParity("attributes");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const group = view.getByRole("radiogroup", { name: "Fruit" });
		await expect.element(group).toHaveAttribute("aria-describedby", "fruit-note");
		await expect.element(group).toHaveAccessibleDescription("Pick one.");
	});

	it("radio-group/fieldset-legend renders the radios in a <fieldset> named by its <legend>", async () => {
		const view = await mountScenario(RadioGroupCase, "default");
		await view.expectParity("default-3");
		const group = view.getByRole("radiogroup", { name: "Fruit" }).element();
		expect(group.tagName).toBe("FIELDSET");
		const legend = group.firstElementChild;
		expect(legend?.tagName).toBe("LEGEND");
		expect(legend?.textContent).toBe("Fruit");
		expect(group.getAttribute("aria-labelledby")).toBe(legend?.id);
		expect(legend?.id).toBe("fruit-legend");
		expect(group.hasAttribute("aria-invalid")).toBe(false);
		expect(group.hasAttribute("aria-describedby")).toBe(false);
	});

	it("radio-group/described links its hint to the group", async () => {
		const view = await mountScenario(RadioGroupCase, "hint");
		await view.expectParity("hint");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const group = view.getByRole("radiogroup", { name: "Fruit" });
		await expect.element(group).toHaveAttribute("aria-describedby", "fruit-hint");
		await expect.element(group).toHaveAccessibleDescription("Pick what's ripe.");
		await expect.element(group).not.toHaveAttribute("aria-invalid");
	});

	it("radio-group/invalid-state marks the group invalid and described by its error", async () => {
		const view = await mountScenario(RadioGroupCase, "error");
		await view.expectParity("error");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const group = view.getByRole("radiogroup", { name: "Fruit" });
		await expect.element(group).toHaveAttribute("aria-invalid", "true");
		await expect.element(group).toHaveAttribute("aria-describedby", "fruit-error");
		await expect.element(group).toHaveAccessibleDescription("Choose a fruit.");
	});

	it("radio-group/invalid-state and target-size: the recipe's group selectors match the markup on every target", async () => {
		const view = await mountScenario(RadioGroupCase, "error");
		await view.expectParity("error-2");
		// The selectors `useRadioGroupRecipe` and `useRadioRecipe` register. Angular puts a host element
		// between the <label> and its <input>, so they can't use a child combinator.
		for (const name of ["Apple", "Pear", "fig"]) {
			const control = view.getByRole("radio", { name }).element();
			expect(control.matches('.radio-group[aria-invalid="true"] .radio .radio-field'), name).toBe(
				true,
			);
			expect(control.closest("label")?.matches(".radio:has(.radio-field)"), name).toBe(true);
		}
	});

	it("radio-group/described joins the hint, the error and the consumer's description, in that order", async () => {
		const view = await mountScenario(RadioGroupCase, "described");
		await view.expectParity("described");
		const group = view.getByRole("radiogroup", { name: "Fruit" });
		await expect
			.element(group)
			.toHaveAttribute("aria-describedby", "fruit-hint fruit-error fruit-note");
		await expect
			.element(group)
			.toHaveAccessibleDescription("Pick what's ripe. Choose a fruit. Pick one.");
	});

	it("radio-group/required makes every radio required", async () => {
		const view = await mountScenario(RadioGroupCase, "required");
		await view.expectParity("required");
		for (const name of ["Apple", "Pear", "Plum", "fig"]) {
			await expect.element(view.getByRole("radio", { name })).toBeRequired();
		}
	});

	it("radio-group/data-attributes mirrors the size and orientation and marks its parts with data-slot", async () => {
		const view = await mountScenario(RadioGroupCase, "described");
		await view.expectParity("described-2");
		const group = view.getByRole("radiogroup", { name: "Fruit" }).element();
		expect(group.getAttribute("data-size")).toBe("lg");
		expect(group.getAttribute("data-orientation")).toBe("horizontal");
		expect(group.querySelector(":scope > [data-slot='legend']")?.textContent).toBe("Fruit");
		expect(group.querySelector(":scope > [data-slot='hint']")?.textContent).toBe(
			"Pick what's ripe.",
		);
		expect(group.querySelector(":scope > [data-slot='error']")?.textContent).toBe(
			"Choose a fruit.",
		);
		// The radios sit in an `options` box of their own, after the legend, hint and error.
		expect(Array.from(group.children, (part) => part.getAttribute("data-slot"))).toEqual([
			"legend",
			"hint",
			"error",
			"options",
		]);
		const options = group.querySelector(":scope > [data-slot='options']");
		expect(options?.tagName).toBe("DIV");
		expect(options?.querySelectorAll("[data-slot='radio']")).toHaveLength(4);
		const control = view.getByRole("radio", { name: "Apple" }).element();
		expect(control.getAttribute("data-slot")).toBe("control");
		const row = control.closest("label");
		expect(row?.getAttribute("data-slot")).toBe("radio");
		expect(row?.getAttribute("data-size")).toBe("lg");
		expect(row?.querySelector("[data-slot='label']")?.textContent).toBe("Apple");
	});

	it("radio-group sizes give each of the five its row and circle in rem", async () => {
		const view = await mountScenario(RadioGroupCase, "sizes");
		await view.expectParity("sizes");
		// The test page loads no styles, so the recipe's classes stand in for the sizes.
		const sizes = [
			["Extra small", "xs", "1.5rem", "0.875rem"],
			["Small", "sm", "2rem", "0.875rem"],
			["Medium", "md", "2.25rem", "1rem"],
			["Large", "lg", "2.5rem", "1.25rem"],
			["Extra large", "xl", "3rem", "1.25rem"],
		] as const;
		for (const [name, size, height, circle] of sizes) {
			const group = view.getByRole("radiogroup", { name }).element();
			expect(group.getAttribute("data-size"), name).toBe(size);
			const control = group.querySelector("input") as HTMLInputElement;
			expect(control.closest("label")?.classList, name).toContain(`_min-height:[${height}]`);
			expect(control.classList, name).toContain(`_width:[${circle}]`);
		}
	});

	it("radio-group/form-control sends the checked radio's value under the group's name", async () => {
		const view = await mountScenario(RadioGroupCase, "form");
		await view.expectParity("form");
		const form = view.getByRole("form", { name: "Order" }).element() as HTMLFormElement;
		expect(new FormData(form).getAll("fruit")).toEqual(["apple"]);
	});

	it("radio-group/disabled-inert leaves a disabled group out of its form", async () => {
		const view = await mountScenario(RadioGroupCase, "form-disabled");
		await view.expectParity("form-disabled");
		const group = view.getByRole("radiogroup", { name: "Fruit" }).element();
		expect((group as HTMLFieldSetElement).disabled).toBe(true);
		const form = view.getByRole("form", { name: "Order" }).element() as HTMLFormElement;
		expect(new FormData(form).has("fruit")).toBe(false);
	});

	it(
		"radio-group/keyboard stops Tab once per group, on the checked radio",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(RadioGroupCase, "form");
			await view.user.tab();
			await view.expectParity("form-tabbed");
			await expect.element(view.getByRole("radio", { name: "Apple" })).toHaveFocus();
			await view.user.tab();
			await view.expectParity("form-tabbed-out");
			await expect.element(view.getByRole("button", { name: "Next" })).toHaveFocus();
		},
	);

	it("renders its default slot after the radios, inside the options", async () => {
		const view = await mountScenario(RadioGroupCase, "extra");
		await view.expectParity("extra");
		const group = view.getByRole("radiogroup", { name: "Fruit" }).element();
		const extra = Array.from(group.querySelectorAll("p")).find(
			(p) => p.textContent === "Pick what's in season.",
		) as HTMLElement;
		expect(extra).toBeDefined();
		expect(extra.parentElement?.getAttribute("data-slot")).toBe("options");
		const fig = view.getByRole("radio", { name: "fig" }).element();
		expect(fig.compareDocumentPosition(extra) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
	});
});
