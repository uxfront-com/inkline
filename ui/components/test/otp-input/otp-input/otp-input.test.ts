import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import { compose, endComposing, insert, select, writeValue } from "../edit";
import OtpInputCase from "./OtpInputCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

type View = Awaited<ReturnType<typeof mountScenario>>;

const controlOf = (view: View, name = "Security code") => view.getByRole("textbox", { name });
const inputOf = (view: View, name?: string) => controlOf(view, name).element() as HTMLInputElement;

/** The root around a control, which carries `data-length`. */
const rootOf = (control: Element) => control.closest<HTMLElement>("[data-length]")!;
const cellsOf = (control: Element) =>
	Array.from(rootOf(control).querySelectorAll<HTMLElement>('[data-slot="cell"]'));

/** The value the parent holds, which it shows. */
const bound = (view: View) => view.getByRole("status").element().textContent;

/** Each code `complete` fired with, beside the bound value at that moment. */
const completed = (view: View) => view.emitted("complete");

describeTargets("otp-input/otp-input", () => {
	it("otp-input/one-input holds the whole code in one native input, whatever the number of cells", async () => {
		const view = await mountScenario(OtpInputCase, "grouped");
		await view.expectParity("grouped");
		expect(view.container.querySelectorAll("input")).toHaveLength(1);
		expect(cellsOf(inputOf(view))).toHaveLength(8);
		expect(inputOf(view).value).toBe("12345678");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("otp-input/role-and-name is a textbox, named by its label, and the only field there", async () => {
		const view = await mountScenario(OtpInputCase, "filled");
		await view.expectParity("filled");
		await expect.element(controlOf(view)).toHaveValue("123456");
		expect(inputOf(view).tagName).toBe("INPUT");
		expect(view.getByRole("textbox").elements()).toEqual([inputOf(view)]);
		expect(view.getByRole("group").elements()).toEqual([]);
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("otp-input/role-and-name takes its name from aria-label or aria-labelledby", async () => {
		for (const scenario of ["aria-label", "labelledby"]) {
			const view = await mountScenario(OtpInputCase, scenario);
			await view.expectParity(scenario);
			await expect.element(controlOf(view)).toBeVisible();
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("otp-input/cells-hidden hides every cell, with the dash that's drawn in it", async () => {
		const view = await mountScenario(OtpInputCase, "grouped-even");
		await view.expectParity("grouped-even");
		const cells = cellsOf(inputOf(view));
		expect(cells).toHaveLength(6);
		for (const cell of cells) {
			expect(cell.getAttribute("aria-hidden")).toBe("true");
			expect(cell.textContent).toBe("");
		}
	});

	it("otp-input/drawn-groups marks the end of each group but the last, and keeps the dash out of the value", async () => {
		const ends = (view: View) =>
			cellsOf(inputOf(view)).flatMap((cell, index) =>
				cell.hasAttribute("data-group-end") ? [index + 1] : [],
			);
		const uneven = await mountScenario(OtpInputCase, "grouped");
		expect(ends(uneven)).toEqual([3, 6]);
		expect(inputOf(uneven).value).toBe("12345678");
		await uneven.unmount();
		const even = await mountScenario(OtpInputCase, "grouped-even");
		expect(ends(even)).toEqual([3]);
	});

	it("otp-input/one-time-code asks for a one-time code, unless the app turns it off", async () => {
		const view = await mountScenario(OtpInputCase, "empty");
		await view.expectParity("empty");
		await expect.element(controlOf(view)).toHaveAttribute("autocomplete", "one-time-code");
		await view.unmount();
		const off = await mountScenario(OtpInputCase, "short");
		await off.expectParity("short");
		await expect.element(controlOf(off)).toHaveAttribute("autocomplete", "off");
	});

	it("otp-input/fitting-keyboard is a text input that brings up digits, or letters for a code that has them", async () => {
		const digits = await mountScenario(OtpInputCase, "empty");
		const attributes = (view: View) =>
			["type", "inputmode", "autocapitalize", "spellcheck"].map((name) =>
				inputOf(view).getAttribute(name),
			);
		expect(attributes(digits)).toEqual(["text", "numeric", "off", "false"]);
		await digits.unmount();
		const letters = await mountScenario(OtpInputCase, "letters");
		await letters.expectParity("letters");
		expect(attributes(letters)).toEqual(["text", "text", "characters", "false"]);
	});

	it("otp-input/no-maxlength has no maxlength, which would cut a code before it's cleaned", async () => {
		const view = await mountScenario(OtpInputCase, "empty");
		expect(inputOf(view).hasAttribute("maxlength")).toBe(false);
	});

	it("otp-input/left-to-right runs left to right on a right-to-left page", async () => {
		const view = await mountScenario(OtpInputCase, "rtl");
		await view.expectParity("rtl");
		expect(inputOf(view).getAttribute("dir")).toBe("ltr");
		const [first, second] = cellsOf(inputOf(view)).map((cell) => cell.getBoundingClientRect().x);
		expect(first).toBeLessThanOrEqual(second!);
	});

	it("otp-input/data-attributes mirrors its length and size, and marks its parts", async () => {
		const view = await mountScenario(OtpInputCase, "sizes");
		await view.expectParity("sizes");
		for (const [name, size] of [
			["Small", "sm"],
			["Medium", "md"],
			["Large", "lg"],
		] as const) {
			const root = rootOf(inputOf(view, name));
			expect([root.dataset.length, root.dataset.size]).toEqual(["6", size]);
			expect(
				Array.from(root.querySelectorAll("[data-slot]"), (part) => part.getAttribute("data-slot")),
			).toEqual([...Array.from({ length: 6 }, () => "cell"), "control"]);
		}
	});

	it("otp-input/deterministic-dom renders the same markup every time, with no generated ids", async () => {
		const markup = async () => {
			const view = await mountScenario(OtpInputCase, "aria-label");
			const root = rootOf(inputOf(view));
			const ids = [root, ...root.querySelectorAll("*")].filter((element) => element.id);
			const attributes = [root, ...root.querySelectorAll("[data-slot]")].map((element) =>
				["class", "data-slot", "data-length", "data-size", "aria-hidden"].map((name) =>
					element.getAttribute(name),
				),
			);
			await view.unmount();
			return { ids, attributes };
		};
		const first = await markup();
		expect(first.ids).toEqual([]);
		expect(await markup()).toEqual(first);
	});

	it("otp-input/works-without-script shows, takes and sends a code from the markup alone", async () => {
		const view = await mountScenario(OtpInputCase, "form");
		await view.expectParity("form");
		const input = inputOf(view, "Unbound");
		// What the browser does with an ordinary text field needs nothing the component adds.
		expect([input.type, input.name, input.readOnly, input.disabled]).toEqual([
			"text",
			"unbound",
			false,
			false,
		]);
		expect(inputOf(view, "Bound").getAttribute("value") ?? inputOf(view, "Bound").value).toBe(
			"123456",
		);
	});

	it(
		"otp-input/allow-paste takes a pasted code, and leaves the paste to the browser",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "rest");
			await view.expectParity("rest");
			const input = inputOf(view);
			select(input, 0);
			const paste = new ClipboardEvent("paste", { bubbles: true, cancelable: true });
			input.dispatchEvent(paste);
			expect(paste.defaultPrevented).toBe(false);
			insert(input, "123456");
			await expect.poll(() => bound(view)).toBe("123456");
			expect(view.emitted("native")[0]).toEqual(["paste false"]);
		},
	);

	it(
		"otp-input/allow-paste takes a code that a browser or a password manager sets all at once",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "half");
			await view.expectParity("half");
			const input = inputOf(view);
			writeValue(input, "654 321");
			input.dispatchEvent(new Event("input", { bubbles: true }));
			expect(input.value).toBe("654321");
			await expect.poll(() => bound(view)).toBe("654321");
		},
	);

	it(
		"otp-input/cleans-code gives the bound value 123456 for a pasted 123-456",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "empty");
			await view.expectParity("empty-2");
			const input = inputOf(view);
			select(input, 0);
			insert(input, "123-456");
			expect(input.value).toBe("123456");
			await expect.poll(() => bound(view)).toBe("123456");
			expect(view.emitted("input")).toEqual([["123456"]]);
		},
	);

	it(
		"otp-input/cleans-code leaves out what a code can't hold as people type, and keeps the caret",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "half");
			await view.expectParity("half-2");
			const input = inputOf(view);
			select(input, 2);
			await view.user.keyboard("x");
			expect(input.value).toBe("1234");
			expect(input.selectionStart).toBe(2);
			select(input, 1, 3);
			await view.user.keyboard("-");
			expect(input.value).toBe("1234");
			expect([input.selectionStart, input.selectionEnd]).toEqual([1, 3]);
			expect(view.emitted("input")).toEqual([]);
			await view.expectParity("not-taken");
		},
	);

	it("otp-input/cleans-code keeps letters as they were typed", interactive, async () => {
		const view = await mountScenario(OtpInputCase, "letters");
		await view.expectParity("letters-2");
		const input = inputOf(view);
		select(input, 0);
		insert(input, "wM4k-ｚ7qé!A");
		await expect.poll(() => bound(view)).toBe("wM4kz7qA");
		expect(input.value).toBe("wM4kz7qA");
	});

	it("otp-input/cleans-code cleans a value the app sets", interactive, async () => {
		const view = await mountScenario(OtpInputCase, "empty");
		await view.expectParity("empty-3");
		await view.user.click(view.getByRole("button", { name: "Set a code" }));
		await expect.poll(() => bound(view)).toBe("765432");
		expect(inputOf(view).value).toBe("765432");
		await view.expectParity("app-set");
	});

	it(
		"otp-input/cleans-code gives the bound value the end of a composition",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "empty");
			await view.expectParity("empty-4");
			const input = inputOf(view);
			select(input, 0);
			compose(input, ["１", "１２"]);
			endComposing(input);
			expect(input.value).toBe("12");
			await expect.poll(() => bound(view)).toBe("12");
		},
	);

	it(
		"otp-input/replaces-whole replaces what's there with a whole code, wherever the caret is",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "half");
			await view.expectParity("half-3");
			const input = inputOf(view);
			select(input, 1);
			insert(input, "654-321");
			expect(input.value).toBe("654321");
			expect(input.selectionStart).toBe(6);
			await expect.poll(() => bound(view)).toBe("654321");
		},
	);

	it(
		"otp-input/types-over replaces the character after the caret, and does nothing past the last cell",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "filled");
			await view.expectParity("filled-2");
			const input = inputOf(view);
			select(input, 2);
			await view.user.keyboard("9");
			await expect.poll(() => bound(view)).toBe("129456");
			expect(input.selectionStart).toBe(3);
			select(input, 6);
			await view.user.keyboard("7");
			expect(input.value).toBe("129456");
			expect(bound(view)).toBe("129456");
			await view.expectParity("typed-over");
		},
	);

	it("deletes as any text field does, and the rest closes up", interactive, async () => {
		const view = await mountScenario(OtpInputCase, "filled");
		await view.expectParity("filled-3");
		const input = inputOf(view);
		select(input, 3);
		await view.user.keyboard("{Backspace}");
		await expect.poll(() => bound(view)).toBe("12456");
		expect(input.selectionStart).toBe(2);
		await view.expectParity("deleted");
	});

	it(
		"otp-input/complete-event fires once with the clean code, after the value is updated",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "empty");
			await view.expectParity("empty-5");
			await view.user.type(controlOf(view), "1234-567");
			await expect.poll(() => completed(view)).toEqual([["123456", "123456"]]);
			await view.expectParity("typed");
		},
	);

	it(
		"otp-input/complete-event fires once for a code that's pasted with a dash",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "empty");
			await view.expectParity("empty-6");
			select(inputOf(view), 0);
			insert(inputOf(view), "123-456");
			await expect.poll(() => completed(view)).toEqual([["123456", "123456"]]);
		},
	);

	it(
		"otp-input/complete-event fires for a different code, and not for the same one or one the app sets",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "filled");
			await view.expectParity("filled-4");
			const input = inputOf(view);
			select(input, 0);
			insert(input, "123 456");
			await view.user.click(view.getByRole("button", { name: "Set a code" }));
			await expect.poll(() => bound(view)).toBe("765432");
			select(input, 0);
			insert(input, "654321");
			await expect.poll(() => completed(view)).toEqual([["654321", "654321"]]);
			await view.expectParity("another-code");
		},
	);

	it(
		"otp-input/complete-event fires while a phone's keyboard is still composing",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "empty");
			await view.expectParity("empty-7");
			const input = inputOf(view);
			select(input, 0);
			compose(input, ["123", "123456"]);
			await expect.poll(() => completed(view)).toEqual([["123456", "123456"]]);
			endComposing(input);
			await expect.poll(() => bound(view)).toBe("123456");
			expect(completed(view)).toHaveLength(1);
		},
	);

	it(
		"otp-input/never-submits doesn't submit or move focus as the last character goes in",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "form");
			await view.expectParity("form-2");
			await view.user.type(controlOf(view, "Unbound"), "123456");
			await expect.poll(() => inputOf(view, "Unbound").value).toBe("123456");
			expect(view.emitted("submit")).toEqual([]);
			await expect.element(controlOf(view, "Unbound")).toHaveFocus();
			await view.expectParity("filled-form");
		},
	);

	it("otp-input/enter-submits submits its form on Enter", interactive, async () => {
		const view = await mountScenario(OtpInputCase, "form");
		await view.expectParity("form-3");
		await view.user.type(controlOf(view, "Unbound"), "123456");
		await view.user.keyboard("{Enter}");
		await expect.poll(() => view.emitted("submit")).toHaveLength(1);
		await view.expectParity("submitted");
	});

	it(
		"otp-input/form-control sends the code under its name, bound or not, and leaves it out while disabled",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "form");
			await view.expectParity("form-4");
			const unbound = inputOf(view, "Unbound");
			select(unbound, 0);
			insert(unbound, "654-321");
			const form = view.getByRole("form").element() as HTMLFormElement;
			await expect
				.poll(() => Object.fromEntries(new FormData(form)))
				.toEqual({ bound: "123456", unbound: "654321" });
		},
	);

	it("otp-input/invalid-state is invalid only when the app says so, with its message", async () => {
		const view = await mountScenario(OtpInputCase, "invalid");
		await view.expectParity("invalid");
		await expect.element(controlOf(view)).toHaveAttribute("aria-invalid", "true");
		await expect.element(controlOf(view)).toHaveAccessibleDescription("Check the message we sent.");
		await view.unmount();
		const half = await mountScenario(OtpInputCase, "half");
		expect(inputOf(half).hasAttribute("aria-invalid")).toBe(false);
	});

	it("otp-input/keeps-code keeps the code when an error shows", interactive, async () => {
		const view = await mountScenario(OtpInputCase, "valid");
		await view.expectParity("valid");
		await view.user.type(controlOf(view), "123456");
		await expect.poll(() => bound(view)).toBe("123456");
		await view.rerender({ invalid: true });
		await expect.element(controlOf(view)).toHaveAttribute("aria-invalid", "true");
		expect(inputOf(view).value).toBe("123456");
		await view.expectParity("error-shown");
	});

	it("is read-only, disabled and required on the native input", interactive, async () => {
		const readonly = await mountScenario(OtpInputCase, "readonly");
		await readonly.expectParity("readonly");
		await readonly.user.type(controlOf(readonly), "9");
		await readonly.expectParity("readonly-typed");
		expect(inputOf(readonly).value).toBe("123456");
		await readonly.unmount();
		const disabled = await mountScenario(OtpInputCase, "disabled");
		await disabled.expectParity("disabled");
		await expect.element(controlOf(disabled)).toBeDisabled();
		await disabled.unmount();
		const required = await mountScenario(OtpInputCase, "required");
		await required.expectParity("required");
		await expect.element(controlOf(required)).toBeRequired();
	});

	it("emits focus and blur once each", interactive, async () => {
		const view = await mountScenario(OtpInputCase, "empty");
		await view.expectParity("empty-8");
		await view.user.click(controlOf(view));
		await view.user.click(view.getByText("Check the message we sent."));
		expect(view.events()).toEqual([["focus"], ["blur"]]);
		await view.expectParity("blurred");
	});

	it("otp-input/control-attributes puts attributes on the <input>, and class and style on the root", async () => {
		const view = await mountScenario(OtpInputCase, "rest");
		const input = inputOf(view);
		expect([input.dataset.test, input.title]).toEqual(["code", "Your code"]);
		expect(input.classList).not.toContain("wide");
		const root = rootOf(input);
		expect(root.classList).toContain("wide");
		expect(root.classList).toContain("otp-input");
		expect(root.style.marginTop).toBe("4px");
		expect([root.hasAttribute("data-test"), root.hasAttribute("title")]).toEqual([false, false]);
	});

	it(
		"otp-input/control-attributes gives a ref the <input>, and an input listener the clean code",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "rest");
			await view.expectParity("rest-2");
			await view.user.click(view.getByRole("button", { name: "Focus the code" }));
			await expect.element(controlOf(view)).toHaveFocus();
			insert(inputOf(view), "123-");
			insert(inputOf(view), "456");
			await expect.poll(() => bound(view)).toBe("123456");
			// Once for each edit, so nothing hears the dash.
			expect(view.emitted("native")).toEqual([["input 123"], ["input 123456"]]);
			await view.expectParity("focused");
		},
	);

	it(
		"otp-input/controllable follows a bound value, and tells the app what goes in",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "empty");
			await view.expectParity("empty-9");
			await view.user.type(controlOf(view), "12 34");
			await expect.poll(() => bound(view)).toBe("1234");
			await view.user.click(view.getByRole("button", { name: "Clear" }));
			await expect.element(controlOf(view)).toHaveValue("");
			await view.expectParity("cleared");
		},
	);

	it(
		"otp-input/controllable shows what the app makes of a value, and keeps the caret",
		interactive,
		async () => {
			const view = await mountScenario(OtpInputCase, "uppercase");
			await view.expectParity("uppercase");
			const input = inputOf(view, "Recovery code");
			await view.user.type(controlOf(view, "Recovery code"), "ab1");
			await expect.poll(() => input.value).toBe("AB1");
			select(input, 0);
			await view.user.keyboard("c");
			await expect.poll(() => input.value).toBe("CB1");
			expect(input.selectionStart).toBe(1);
			await view.expectParity("capitals");
		},
	);
});
