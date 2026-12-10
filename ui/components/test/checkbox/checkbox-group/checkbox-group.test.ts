import { capturedConsole, describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import CheckboxGroupCase from "./CheckboxGroupCase.uf.tsx";

const legend = "Which emails would you like?";

describeTargets("checkbox/checkbox-group", () => {
	it("checkbox-group/role-and-name is a group named by its legend, with a checkbox per option", async () => {
		const view = await mountScenario(CheckboxGroupCase, "default");
		await view.expectParity("default");
		const group = view.getByRole("group", { name: legend });
		await expect.element(group).toBeInTheDocument();
		await expect.element(group.getByRole("checkbox", { name: "Product news" })).toBeChecked();
		await expect
			.element(group.getByRole("checkbox", { name: "Tips and guides" }))
			.not.toBeChecked();
		await expect
			.element(group.getByRole("checkbox", { name: "Events near you" }))
			.not.toBeChecked();
		await expect.element(view.getByRole("status")).toHaveTextContent("news");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("checkbox-group/fieldset is a <fieldset> whose first child is its <legend>", async () => {
		const view = await mountScenario(CheckboxGroupCase, "default");
		await view.expectParity("default-2");
		const fieldset = view.getByRole("group", { name: legend }).element();
		expect(fieldset.localName).toBe("fieldset");
		expect(fieldset.firstElementChild?.localName).toBe("legend");
		expect(fieldset.firstElementChild?.textContent?.trim()).toBe(legend);
	});

	it("checkbox-group/deterministic-dom renders no generated ids, and states change attributes, never elements", async () => {
		const view = await mountScenario(CheckboxGroupCase, "invalid");
		await view.expectParity("invalid-2");
		expect(view.getByRole("group").element().querySelector("[id]")).toBeNull();
		const disabled = await mountScenario(CheckboxGroupCase, "disabled");
		const shape = (root: Element) =>
			[...root.querySelectorAll("fieldset *")].map((element) => element.localName).join(",");
		expect(shape(disabled.container)).toBe(shape(view.container));
	});

	it("names the group with its slot over its legend", async () => {
		const view = await mountScenario(CheckboxGroupCase, "slotted");
		await view.expectParity("slotted");
		await expect.element(view.getByRole("group", { name: "From the slot" })).toBeInTheDocument();
		await expect.element(view.getByText("Overridden")).not.toBeInTheDocument();
	});

	it("checkbox-group/data-attributes mirrors the size and orientation, and marks its parts with data-slot", async () => {
		const view = await mountScenario(CheckboxGroupCase, "horizontal");
		await view.expectParity("horizontal");
		const fieldset = view.getByRole("group", { name: legend }).element();
		expect(fieldset.getAttribute("data-size")).toBe("lg");
		expect(fieldset.getAttribute("data-orientation")).toBe("horizontal");
		expect(fieldset.classList).toContain("checkbox-group");
		expect(fieldset.querySelector(":scope > [data-slot='legend']")?.localName).toBe("legend");
		const options = fieldset.querySelector(":scope > [data-slot='options']");
		expect(options?.querySelectorAll("input[type='checkbox']")).toHaveLength(3);
		for (const box of options?.querySelectorAll("label") ?? []) {
			expect(box.getAttribute("data-size")).toBe("lg");
		}
		expect(fieldset.querySelector("[data-slot='select-all']")).toBeNull();
	});

	it("checkbox-group/composes-checkbox gives every box, select-all included, the group's size and color", async () => {
		const styled = await mountScenario(CheckboxGroupCase, "styled");
		await styled.expectParity("styled");
		const boxes = [...styled.container.querySelectorAll("fieldset input")];
		expect(boxes).toHaveLength(4);
		for (const box of boxes) {
			expect(box.closest("label")?.getAttribute("data-size"), box.getAttribute("value") ?? "").toBe(
				"lg",
			);
			expect(box.className).toBe(boxes[0]!.className);
		}
		// The default color draws a different box, so the class list shows the color reached each one.
		const plain = await mountScenario(CheckboxGroupCase, "horizontal");
		expect(plain.container.querySelector("fieldset input")?.className).not.toBe(
			boxes[0]!.className,
		);
	});

	it("checkbox-group/composes-checkbox gives the select-all box and every option the Checkbox's indicator", async () => {
		const view = await mountScenario(CheckboxGroupCase, "styled");
		await view.expectParity("styled-2");
		const boxes = [...view.container.querySelectorAll("fieldset label")];
		expect(boxes).toHaveLength(4);
		for (const box of boxes) {
			const parts = [...box.querySelectorAll("[data-slot]")].map((part) =>
				part.getAttribute("data-slot"),
			);
			expect(parts).toEqual(["box", "indicator", "label"]);
			expect(box.querySelector("[data-slot='indicator']")?.getAttribute("aria-hidden")).toBe(
				"true",
			);
		}
	});

	it("checkbox-group/data-attributes defaults to md and vertical", async () => {
		const view = await mountScenario(CheckboxGroupCase, "default");
		await view.expectParity("default-3");
		const fieldset = view.getByRole("group", { name: legend }).element();
		expect(fieldset.getAttribute("data-size")).toBe("md");
		expect(fieldset.getAttribute("data-orientation")).toBe("vertical");
	});

	it(
		"checkbox-group/controllable writes the checked options to the bound value, in the options' order",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(CheckboxGroupCase, "default");
			await view.expectParity("default-4");
			await view.user.click(view.getByRole("checkbox", { name: "Events near you" }));
			await view.expectParity("events-clicked");
			await expect.element(view.getByRole("status")).toHaveTextContent("news,events");
			await view.user.click(view.getByRole("checkbox", { name: "Product news" }));
			await view.expectParity("news-clicked");
			await expect.element(view.getByRole("status")).toHaveTextContent("events");
			await view.user.keyboard(" ");
			await view.expectParity("news-spaced");
			await expect.element(view.getByRole("status")).toHaveTextContent("news,events");
			expect(view.emitted("change")).toEqual([["news,events"], ["events"], ["news,events"]]);
		},
	);

	it(
		"checkbox-group/controllable shows the value its parent sets",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(CheckboxGroupCase, "default");
			await view.expectParity("default-5");
			await view.user.click(view.getByRole("button", { name: "Pick events and news" }));
			await view.expectParity("parent-picked");
			await expect.element(view.getByRole("checkbox", { name: "Product news" })).toBeChecked();
			await expect.element(view.getByRole("checkbox", { name: "Events near you" })).toBeChecked();
			await expect
				.element(view.getByRole("checkbox", { name: "Tips and guides" }))
				.not.toBeChecked();
			await view.user.click(view.getByRole("button", { name: "Pick none" }));
			await view.expectParity("parent-cleared");
			await expect.element(view.getByRole("checkbox", { name: "Product news" })).not.toBeChecked();
			// Only the parent's own two changes: the boxes write nothing back.
			expect(view.emitted("change")).toEqual([["events,news"], [""]]);
		},
	);

	it(
		"checkbox-group/controllable keeps its own value when it's unbound",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(CheckboxGroupCase, "unbound");
			await view.expectParity("unbound");
			const email = view.getByRole("checkbox", { name: "Product news" });
			await expect.element(email).not.toBeChecked();
			await view.user.click(email);
			await view.expectParity("unbound-clicked");
			await expect.element(email).toBeChecked();
		},
	);

	// Astro runs no client code, and `indeterminate` is a DOM property only client code sets, so the
	// mixed state is tested where client code runs.
	it(
		"checkbox-group/select-all-state shows mixed while only some options are checked",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(CheckboxGroupCase, "select-all");
			await view.expectParity("select-all");
			const all = view.getByRole("group", { name: legend }).getByRole("checkbox", {
				name: "All emails",
			});
			await expect.element(all).not.toBeChecked();
			await expect.element(all).toBePartiallyChecked();
			expect(all.element().closest("[data-slot='select-all']")).not.toBeNull();
			await expect.element(view.locator).toHaveNoAxeViolations();
		},
	);

	it(
		"checkbox-group/select-all-state is mixed, checked or unchecked as the options are",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(CheckboxGroupCase, "select-all");
			await view.expectParity("select-all-2");
			const all = view.getByRole("checkbox", { name: "All emails" });
			await expect.element(all).toBePartiallyChecked();
			await view.user.click(view.getByRole("checkbox", { name: "Tips and guides" }));
			await view.user.click(view.getByRole("checkbox", { name: "Events near you" }));
			await view.expectParity("select-all-every");
			await expect.element(all).toBeChecked();
			await expect.element(all).not.toBePartiallyChecked();
			await view.user.click(view.getByRole("button", { name: "Pick none" }));
			await view.expectParity("select-all-none");
			await expect.element(all).not.toBeChecked();
			await expect.element(all).not.toBePartiallyChecked();
		},
	);

	it(
		"checkbox-group/select-all-action checks every option from mixed, and clears them all, never restoring the earlier selection",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(CheckboxGroupCase, "select-all");
			await view.expectParity("select-all-3");
			const all = view.getByRole("checkbox", { name: "All emails" });
			await view.user.click(all);
			await view.expectParity("select-all-checked");
			await expect.element(view.getByRole("status")).toHaveTextContent("news,tips,events");
			await expect.element(all).toBeChecked();
			await view.user.click(all);
			await view.expectParity("select-all-cleared");
			await expect.element(view.getByRole("status")).toHaveTextContent("none");
			await expect.element(all).not.toBeChecked();
			await view.user.keyboard(" ");
			await view.expectParity("select-all-spaced");
			await expect.element(view.getByRole("status")).toHaveTextContent("news,tips,events");
			expect(view.emitted("change")).toEqual([["news,tips,events"], [""], ["news,tips,events"]]);
		},
	);

	it("checkbox-group/disabled-inert disables the <fieldset>, and every box in it", async () => {
		const view = await mountScenario(CheckboxGroupCase, "disabled");
		await view.expectParity("disabled");
		const fieldset = view.getByRole("group", { name: legend }).element() as HTMLFieldSetElement;
		expect(fieldset.disabled).toBe(true);
		for (const name of ["All emails", "Product news", "Tips and guides", "Events near you"]) {
			await expect.element(view.getByRole("checkbox", { name })).toBeDisabled();
			await expect.element(view.getByRole("checkbox", { name })).toBeChecked();
		}
	});

	it("checkbox-group/invalid-state marks the group and every option invalid, described by its hint and error", async () => {
		const view = await mountScenario(CheckboxGroupCase, "invalid");
		await view.expectParity("invalid");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const group = view.getByRole("group", { name: legend });
		await expect.element(group).toHaveAttribute("aria-invalid", "true");
		await expect
			.element(group)
			.toHaveAccessibleDescription("Pick at least one. Pick at least one email to sign up for");
		for (const name of ["Product news", "Tips and guides", "Events near you"]) {
			await expect
				.element(view.getByRole("checkbox", { name }))
				.toHaveAttribute("aria-invalid", "true");
		}
		// The select-all box sends nothing, so nothing about it is invalid.
		await expect
			.element(view.getByRole("checkbox", { name: "All emails" }))
			.not.toHaveAttribute("aria-invalid");
	});

	it("checkbox-group/invalid-state leaves a valid group and its options unmarked", async () => {
		const view = await mountScenario(CheckboxGroupCase, "default");
		await view.expectParity("default-6");
		await expect
			.element(view.getByRole("group", { name: legend }))
			.not.toHaveAttribute("aria-invalid");
		await expect
			.element(view.getByRole("checkbox", { name: "Product news" }))
			.not.toHaveAttribute("aria-invalid");
	});

	it("checkbox-group/form-control sends a value per checked option, in the options' order, and nothing for the select-all box", async () => {
		const view = await mountScenario(CheckboxGroupCase, "form");
		await view.expectParity("form");
		const form = view.getByRole("form", { name: "Sign up" }).element() as HTMLFormElement;
		const data = new FormData(form);
		expect([...data.keys()]).toEqual(["emails", "emails", "emails"]);
		expect(data.getAll("emails")).toEqual(["news", "tips", "events"]);
		const all = view.getByRole("checkbox", { name: "All emails" }).element();
		expect(all.hasAttribute("name")).toBe(false);
	});

	it("checkbox-group/fieldset-attributes puts a consumer's attributes, class and style on the <fieldset>", async () => {
		const view = await mountScenario(CheckboxGroupCase, "rest");
		await view.expectParity("rest");
		const fieldset = view.getByRole("group", { name: legend }).element() as HTMLElement;
		expect(fieldset.getAttribute("data-test")).toBe("emails");
		expect(fieldset.getAttribute("title")).toBe("Your emails");
		expect(fieldset.classList).toContain("wide");
		expect(fieldset.classList).toContain("checkbox-group");
		expect(fieldset.style.marginTop).toBe("4px");
		for (const box of fieldset.querySelectorAll("input")) {
			expect(box.hasAttribute("data-test")).toBe(false);
		}
	});

	it(
		"checkbox-group/fieldset-attributes gives a consumer's ref the <fieldset>, and its listeners hear each box",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(CheckboxGroupCase, "rest");
			await view.expectParity("rest-2");
			await view.user.click(view.getByRole("button", { name: "Read the ref" }));
			await view.expectParity("rest-read");
			await expect.element(view.getByText("Ref: fieldset")).toBeInTheDocument();
			await view.user.click(view.getByRole("checkbox", { name: "Tips and guides" }));
			await view.expectParity("rest-clicked");
			expect(view.emitted("native")).toEqual([["input on fieldset"]]);
			expect(view.emitted("change")).toEqual([["tips"]]);
		},
	);

	it(
		"checkbox-group/keyboard reaches every box with Tab, select-all included, and Space toggles the focused one",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(CheckboxGroupCase, "select-all");
			await view.expectParity("select-all-4");
			const all = view.getByRole("checkbox", { name: "All emails" });
			(all.element() as HTMLElement).focus();
			await expect.element(all).toHaveFocus();
			for (const name of ["Product news", "Tips and guides", "Events near you"]) {
				await view.user.tab();
				await expect.element(view.getByRole("checkbox", { name })).toHaveFocus();
			}
			await view.user.keyboard("{ArrowUp}");
			await expect.element(view.getByRole("checkbox", { name: "Events near you" })).toHaveFocus();
			await view.user.keyboard(" ");
			await view.expectParity("keyboard-spaced");
			await expect.element(view.getByRole("status")).toHaveTextContent("news,events");
		},
	);

	it(
		"checkbox-group/dev-warnings stays quiet for a group named by its legend",
		{ requires: ["interactivity"] },
		async () => {
			await mountScenario(CheckboxGroupCase, "default");
			await mountScenario(CheckboxGroupCase, "slotted");
			expect(capturedConsole().filter((entry) => entry.level === "warn")).toEqual([]);
		},
	);
});
