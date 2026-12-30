import { capturedConsole, describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, describe, expect, vi } from "vitest";
import { cdp } from "vitest/browser";

import InputCase from "./InputCase.uf.tsx";

/** The field around a control: its root, which carries `data-size`. */
const rootOf = (control: Element) => control.closest("[data-size]") as HTMLElement;

/** The parts of Chrome's own protocol these tests use, since the types name none of its methods. */
interface Protocol {
	send(
		method: "Emulation.setEmulatedMedia",
		params: { features: Array<{ name: string; value: string }> },
	): Promise<void>;
	send(method: "Emulation.setTouchEmulationEnabled", params: { enabled: boolean }): Promise<void>;
}
const chromium = () => cdp() as Protocol;

/** Gives the page a finger for a pointer, or takes it back. */
async function touch(enabled: boolean) {
	await chromium().send("Emulation.setTouchEmulationEnabled", { enabled });
	await vi.waitFor(() => expect(matchMedia("(any-pointer: coarse)").matches).toBe(enabled));
}

/** Turns forced colors on or off, with Chromium's own emulation. */
async function forcedColors(active: boolean) {
	await chromium().send("Emulation.setEmulatedMedia", {
		features: [{ name: "forced-colors", value: active ? "active" : "none" }],
	});
	await vi.waitFor(() => expect(matchMedia("(forced-colors: active)").matches).toBe(active));
}

/** The class the recipe's `invalid` axis gives the root: its error border. */
const INVALID_BORDER = "_border-color:error";

describeTargets("input/input", () => {
	it("input/role-and-name renders the bound model's value in a native input named by its label alone", async () => {
		const view = await mountScenario(InputCase, "filled");
		await view.expectParity("filled");
		const control = view.getByRole("textbox", { name: "Name" });
		await expect.element(control).toHaveValue("Ada");
		expect(control.element().tagName).toBe("INPUT");
		await expect.element(view.getByRole("status")).toHaveTextContent("Ada");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it(
		"input/controllable writes the model as a person types",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(InputCase, "empty");
			await view.expectParity("empty");
			await view.user.fill(view.getByRole("textbox", { name: "Name" }), "Grace");
			await view.expectParity("typed");
			await expect.element(view.getByRole("status")).toHaveTextContent("Grace");
			expect(view.emitted("input").at(-1)).toEqual(["Grace"]);
		},
	);

	it("keeps a read-only value as a person types", { requires: ["interactivity"] }, async () => {
		const view = await mountScenario(InputCase, "readonly");
		await view.expectParity("readonly");
		const control = view.getByRole("textbox", { name: "Name" });
		await expect.element(control).toHaveAttribute("readonly");
		await view.user.type(control, "x");
		await view.expectParity("readonly-typed");
		await expect.element(control).toHaveValue("Ada");
		expect(view.emitted("input")).toEqual([]);
	});

	it("input/disabled-inert disables the control", async () => {
		const view = await mountScenario(InputCase, "disabled");
		await view.expectParity("disabled");
		await expect.element(view.getByRole("textbox", { name: "Name" })).toBeDisabled();
	});

	it("passes its required state, autofill hint, accessible name and description to each control", async () => {
		const view = await mountScenario(InputCase, "attributes");
		await view.expectParity("attributes");
		await expect.element(view.locator).toHaveNoAxeViolations();
		for (const [name, autocomplete, hint, description] of [
			["Email", "email", "email-hint", "We never share it."],
			["Website", "off", "website-hint", "Starting with https://"],
		]) {
			const field = view.getByRole("textbox", { name });
			await expect.element(field).toBeRequired();
			await expect.element(field).toHaveAttribute("autocomplete", autocomplete);
			await expect.element(field).toHaveAttribute("aria-label", name);
			await expect.element(field).toHaveAttribute("aria-describedby", hint);
			await expect.element(field).toHaveAccessibleDescription(description);
		}
	});

	it(
		"emits focus and blur once each as a control gains and loses focus",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(InputCase, "attributes");
			await view.expectParity("attributes-2");
			await view.user.click(view.getByRole("textbox", { name: "Email" }));
			await view.expectParity("email-focused");
			await view.user.click(view.getByRole("textbox", { name: "Website" }));
			await view.expectParity("website-focused");
			await view.user.click(view.getByText("Starting with https://"));
			await view.expectParity("blurred");
			expect(view.events()).toEqual([
				["focus", "email"],
				["blur", "email"],
				["focus", "website"],
				["blur", "website"],
			]);
		},
	);

	it("input/control-attributes puts a consumer's attributes on the <input>, and its class and style on the root", async () => {
		const view = await mountScenario(InputCase, "rest");
		await view.expectParity("rest");
		const control = view.getByRole("textbox", { name: "Email" }).element() as HTMLElement;
		expect(control.getAttribute("data-test")).toBe("email");
		expect(control.getAttribute("title")).toBe("Your email");
		expect(control.classList).not.toContain("wide");
		expect(control.style.marginTop).toBe("");
		const root = rootOf(control);
		expect(root.classList).toContain("wide");
		expect(root.classList).toContain("input");
		expect(root.style.marginTop).toBe("4px");
		expect(root.hasAttribute("data-test")).toBe(false);
		expect(root.hasAttribute("title")).toBe(false);
	});

	it(
		"input/control-attributes gives a consumer's ref the <input>",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(InputCase, "rest");
			await view.expectParity("rest-2");
			await view.user.click(view.getByRole("button", { name: "Focus the input" }));
			await view.expectParity("rest-focused");
			await expect.element(view.getByRole("textbox", { name: "Email" })).toHaveFocus();
		},
	);

	it(
		"input/control-attributes runs a consumer's input listener beside the bound model",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(InputCase, "rest");
			await view.expectParity("rest-3");
			await view.user.type(view.getByRole("textbox", { name: "Email" }), "Hi");
			await view.expectParity("rest-typed");
			await expect.element(view.getByRole("status")).toHaveTextContent("Hi");
			expect(view.emitted("native")).toEqual([["input on input"], ["input on input"]]);
		},
	);

	it(
		"input/deterministic-dom keeps the same <input>, its focus and its value when its type changes",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(InputCase, "type");
			await view.expectParity("type");
			const control = view.getByLabelText("Code");
			const element = control.element() as HTMLInputElement;
			expect(element.type).toBe("password");
			await view.user.type(control, "4821");
			await view.expectParity("type-typed");
			await view.rerender({ scenario: "type", type: "text" });
			await view.expectParity("type-shown");
			const shown = view.getByRole("textbox", { name: "Code" }).element() as HTMLInputElement;
			expect(shown).toBe(element);
			expect(shown.type).toBe("text");
			expect(shown.value).toBe("4821");
			expect(document.activeElement).toBe(element);
		},
	);

	it(
		"input/action-buttons shows the password with a named toggle in actions, keeping the value",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(InputCase, "password");
			await view.expectParity("password");
			await expect.element(view.locator).toHaveNoAxeViolations();
			const control = view.getByLabelText("Password", { exact: true });
			const element = control.element() as HTMLInputElement;
			await view.user.type(control, "hunter2");
			await view.expectParity("password-typed");
			const toggle = view.getByRole("button", { name: "Show password" });
			await expect.element(toggle).toHaveAttribute("aria-pressed", "false");
			await expect.element(toggle).toHaveAttribute("aria-controls", "password");
			await view.user.click(toggle);
			await view.expectParity("password-shown");
			await expect.element(toggle).toHaveAttribute("aria-pressed", "true");
			expect(view.getByRole("textbox", { name: "Password" }).element()).toBe(element);
			expect(element.type).toBe("text");
			expect(element.value).toBe("hunter2");
		},
	);

	it("input/decorative-slots hides leading and trailing, keeps actions reachable, and marks each part with data-slot", async () => {
		const view = await mountScenario(InputCase, "slots");
		await view.expectParity("slots");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const price = view.getByRole("textbox", { name: "Price, in US dollars" }).element();
		const root = rootOf(price);
		const parts = Array.from(root.querySelectorAll(":scope [data-slot]"))
			.filter(
				(part) => rootOf(part) === root && part.closest("[data-slot='actions'] button") === null,
			)
			.map((part) => [part.getAttribute("data-slot"), part.getAttribute("aria-hidden")]);
		expect(parts).toEqual([
			["leading", "true"],
			["control", null],
			["trailing", "true"],
			["actions", null],
		]);
		await expect.element(view.getByRole("button", { name: "Clear" })).toBeVisible();
		const search = view.getByRole("searchbox", { name: "Search" }).element();
		const icon = rootOf(search).querySelector("[data-slot='leading']");
		expect(icon?.getAttribute("aria-hidden")).toBe("true");
		expect(icon?.querySelector("svg")).not.toBeNull();
		expect(rootOf(search).querySelector("[data-slot='trailing']:not(:empty)")).toBeNull();
		expect(rootOf(search).querySelector("[data-slot='actions']:not(:empty)")).toBeNull();
	});

	it(
		"input/keyboard has Tab reach the input and then its actions, before the next field",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(InputCase, "slots");
			await view.expectParity("slots-2");
			await view.user.click(view.getByRole("textbox", { name: "Price, in US dollars" }));
			await view.user.tab();
			await view.expectParity("slots-tabbed");
			await expect.element(view.getByRole("button", { name: "Clear" })).toHaveFocus();
			await view.user.tab();
			await view.expectParity("slots-tabbed-twice");
			await expect.element(view.getByRole("textbox", { name: "Note" })).toHaveFocus();
		},
	);

	it("input/invalid-state sets aria-invalid and the recipe's invalid axis from ariaInvalid alone", async () => {
		const view = await mountScenario(InputCase, "invalid");
		await view.expectParity("invalid");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const email = view.getByRole("textbox", { name: "Email address" });
		await expect.element(email).toHaveAttribute("aria-invalid", "true");
		await expect
			.element(email)
			.toHaveAccessibleDescription("Enter an email address, like name@example.com");
		await expect
			.element(view.getByRole("textbox", { name: "Full name" }))
			.toHaveAttribute("aria-invalid", "true");
		for (const name of ["Username", "Note"]) {
			await expect.element(view.getByRole("textbox", { name })).not.toHaveAttribute("aria-invalid");
		}
		// The test page loads no styles, so the invalid axis's error border class stands in for it.
		for (const [name, invalid] of [
			["Email address", true],
			["Full name", true],
			["Username", false],
			["Note", false],
		] as const) {
			const root = rootOf(view.getByRole("textbox", { name }).element());
			expect(root.classList.contains(INVALID_BORDER), name).toBe(invalid);
		}
	});

	it("input/data-attributes mirrors each of the five sizes as data-size, with its min-height in rem", async () => {
		const view = await mountScenario(InputCase, "sizes");
		await view.expectParity("sizes");
		// The test page loads no styles, so the recipe's classes stand in for the field's size.
		const sizes = [
			["Extra small", "xs", "1.5rem"],
			["Small", "sm", "2rem"],
			["Medium", "md", "2.25rem"],
			["Large", "lg", "2.5rem"],
			["Extra large", "xl", "3rem"],
		] as const;
		for (const [name, size, height] of sizes) {
			const control = view.getByRole("textbox", { name }).element();
			const root = rootOf(control);
			expect(root.getAttribute("data-size"), name).toBe(size);
			expect(root.classList, name).toContain(`_min-height:[${height}]`);
			expect(control.getAttribute("data-slot"), name).toBe("control");
		}
	});

	it("input/form-control sends its value under its name, bound or not, and a disabled one sends nothing", async () => {
		const view = await mountScenario(InputCase, "form");
		await view.expectParity("form");
		const form = view.getByRole("form", { name: "Contact" }).element() as HTMLFormElement;
		const data = new FormData(form);
		expect(data.get("name")).toBe("Ada");
		expect(data.get("email")).toBe("");
		expect(data.has("draft")).toBe(false);
	});

	it(
		"input/form-control sends what people type in an unbound input, and input/enter-submits submits its form",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(InputCase, "form");
			await view.expectParity("form-2");
			await view.user.click(view.getByRole("textbox", { name: "Name" }));
			await view.user.tab();
			await expect.element(view.getByRole("textbox", { name: "Email" })).toHaveFocus();
			await view.user.keyboard("ada@example.com");
			await view.expectParity("form-typed");
			const form = view.getByRole("form", { name: "Contact" }).element() as HTMLFormElement;
			expect(new FormData(form).get("email")).toBe("ada@example.com");
			await view.user.keyboard("{Enter}");
			await view.expectParity("form-submitted");
			expect(view.emitted("submit")).toEqual([[]]);
		},
	);

	it(
		"input/click-to-focus focuses the input from a press on its leading part or its padding, without a blur",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(InputCase, "press");
			await view.expectParity("press");
			const control = view.getByRole("textbox", { name: "Amount" });
			await view.user.click(view.getByText("$"));
			await view.expectParity("press-leading");
			await expect.element(control).toHaveFocus();
			await view.user.click(view.getByText("$"));
			await view.expectParity("press-leading-again");
			// A press near the field's top start corner, in the scenario's padding, before the `$`. The
			// trace records the position, so it's fixed rather than measured from the layout, which
			// differs between machines. The wrapper starts where the field does.
			const position = { x: 2, y: 2 };
			const wrapper = view.getByTestId("press-field");
			const box = wrapper.element().getBoundingClientRect();
			expect(document.elementFromPoint(box.left + position.x, box.top + position.y)).toBe(
				rootOf(control.element()),
			);
			await view.user.click(wrapper, { position });
			await view.expectParity("press-padding");
			await expect.element(control).toHaveFocus();
			expect(view.events()).toEqual([["focus", "amount"]]);
		},
	);

	it(
		"input/dev-warnings stays quiet for an input named by a label with text",
		{ requires: ["interactivity"] },
		async () => {
			await mountScenario(InputCase, "label");
			expect(capturedConsole().filter((entry) => entry.level === "warn")).toEqual([]);
		},
	);

	it(
		"input/dev-warnings stays quiet for an input named by its aria-label",
		{ requires: ["interactivity"] },
		async () => {
			await mountScenario(InputCase, "aria-label");
			expect(capturedConsole().filter((entry) => entry.level === "warn")).toEqual([]);
		},
	);

	it(
		"input/dev-warnings stays quiet for an input named by aria-labelledby",
		{ requires: ["interactivity"] },
		async () => {
			await mountScenario(InputCase, "labelledby");
			expect(capturedConsole().filter((entry) => entry.level === "warn")).toEqual([]);
		},
	);

	describe("with the stylesheet", () => {
		// The test page loads no styles. Spec files share a page, so the stylesheet leaves with the last test here.
		let sheet: Element | null = null;
		beforeAll(async () => {
			await import("virtual:styleframe.css");
			sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
			expect(sheet).not.toBeNull();
		});
		afterAll(() => sheet?.remove());
		afterEach(async () => {
			await forcedColors(false);
			await touch(false);
		});

		it("input/target-size keeps the 44px hit area on a touch screen in forced colors, with no border to paint", async () => {
			await touch(true);
			const view = await mountScenario(InputCase, "sizes");
			const controls = ["Extra small", "Small", "Medium", "Large", "Extra large"].map((name) =>
				view.getByRole("textbox", { name }).element(),
			);
			const px = (value: string) => Number.parseFloat(value);
			// The hit area's height, where its text starts and how tall the field around it is.
			const measure = () =>
				controls.map((control) => {
					const style = getComputedStyle(control);
					const box = control.getBoundingClientRect();
					return {
						height: box.height,
						text: box.top + px(style.borderTopWidth) + px(style.paddingTop),
						field: rootOf(control).getBoundingClientRect().height,
					};
				});
			const plain = measure();
			await forcedColors(true);
			// Forced colors paint a transparent border, so the input has none there.
			for (const control of controls) {
				const { borderTopWidth, borderBottomWidth } = getComputedStyle(control);
				expect([borderTopWidth, borderBottomWidth], rootOf(control).dataset.size).toEqual([
					"0px",
					"0px",
				]);
			}
			const forced = measure();
			for (const [index, { height }] of forced.entries()) {
				expect(height, rootOf(controls[index]!).dataset.size).toBeGreaterThanOrEqual(44);
			}
			expect(forced).toEqual(plain);
		});
	});
});
