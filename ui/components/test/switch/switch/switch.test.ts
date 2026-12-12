import { capturedConsole, describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import SwitchCase from "./SwitchCase.uf.tsx";

describeTargets("switch/switch", () => {
	it("renders the control with its name and state", async () => {
		const view = await mountScenario(SwitchCase, "unchecked");
		await view.expectParity("unchecked");
		await expect.element(view.getByRole("switch", { name: "Accept" })).not.toBeChecked();
		await expect.element(view.getByRole("status")).toHaveTextContent("off");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("renders the bound model's value", async () => {
		const view = await mountScenario(SwitchCase, "checked");
		await view.expectParity("checked");
		await expect.element(view.getByRole("switch", { name: "Accept" })).toBeChecked();
		await expect.element(view.getByRole("status")).toHaveTextContent("on");
	});

	it(
		"follows its parent's change of the model and writes nothing back",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(SwitchCase, "parent");
			await view.expectParity("parent");
			const control = view.getByRole("switch", { name: "Accept" });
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
		const view = await mountScenario(SwitchCase, "unchecked");
		await view.expectParity("unchecked-2");
		const control = view.getByRole("switch", { name: "Accept" });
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
		"switch/keyboard doesn't flip on Enter, as a native checkbox doesn't",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(SwitchCase, "unchecked");
			await view.expectParity("unchecked-3");
			await view.user.focus(view.getByRole("switch", { name: "Accept" }));
			await view.expectParity("focused");
			await view.user.keyboard("{Enter}");
			await view.expectParity("entered");
			await expect.element(view.getByRole("switch", { name: "Accept" })).not.toBeChecked();
			await expect.element(view.getByRole("status")).toHaveTextContent("off");
			expect(view.emitted("change")).toEqual([]);
		},
	);

	it(
		"marks a read-only control and keeps its value on a click, on Space and on Enter",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(SwitchCase, "readonly");
			await view.expectParity("readonly");
			const control = view.getByRole("switch", { name: "Accept" });
			await expect.element(control).toHaveAttribute("aria-readonly", "true");
			await expect.element(control).toBeChecked();
			await view.user.click(control);
			await view.expectParity("readonly-clicked");
			await expect.element(control).toBeChecked();
			await view.user.keyboard(" ");
			await view.expectParity("readonly-spaced");
			await view.user.keyboard("{Enter}");
			await view.expectParity("readonly-entered");
			await expect.element(control).toBeChecked();
			await expect.element(view.getByRole("status")).toHaveTextContent("on");
			expect(view.emitted("change")).toEqual([]);
		},
	);

	it("disables the control", async () => {
		const view = await mountScenario(SwitchCase, "disabled");
		await view.expectParity("disabled");
		await expect.element(view.getByRole("switch", { name: "Accept" })).toBeDisabled();
	});

	it("labels a switch with its slot over its label", async () => {
		const view = await mountScenario(SwitchCase, "unchecked");
		await view.expectParity("unchecked-4");
		await expect.element(view.getByRole("switch", { name: "From the slot" })).toBeInTheDocument();
		await expect.element(view.getByText("Overridden")).not.toBeInTheDocument();
	});

	it("passes its accessible name and description to the native control", async () => {
		const view = await mountScenario(SwitchCase, "attributes");
		await view.expectParity("attributes");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const control = view.getByRole("switch", { name: "Wi-Fi" });
		await expect.element(control).toHaveAttribute("aria-label", "Wi-Fi");
		await expect.element(control).toHaveAttribute("aria-describedby", "wifi-hint");
		await expect.element(control).toHaveAccessibleDescription("Joins known networks.");
	});

	it("switch/invalid-state sets aria-invalid only while asked to, described by its error", async () => {
		const view = await mountScenario(SwitchCase, "invalid");
		await view.expectParity("invalid");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const invalid = view.getByRole("switch", { name: "Price alerts" });
		await expect.element(invalid).toHaveAttribute("aria-invalid", "true");
		await expect
			.element(invalid)
			.toHaveAccessibleDescription("Couldn't turn on price alerts. Try again.");
		await expect
			.element(view.getByRole("switch", { name: "Sync" }))
			.not.toHaveAttribute("aria-invalid");
	});

	it("puts required on the native control", async () => {
		const view = await mountScenario(SwitchCase, "required");
		await view.expectParity("required");
		await expect.element(view.getByRole("switch", { name: "Accept the terms" })).toBeRequired();
	});

	it("switch/form-control sends its value under its name while it's on", async () => {
		const view = await mountScenario(SwitchCase, "form");
		await view.expectParity("form");
		const form = view.getByRole("form", { name: "Settings" }).element() as HTMLFormElement;
		const data = new FormData(form);
		expect(data.getAll("newsletter")).toEqual(["weekly"]);
		expect(data.has("offers")).toBe(false);
	});

	it(
		"switch/form-control sends an unbound switch once it's on, and a bound one no more once it's off",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(SwitchCase, "form");
			await view.expectParity("form-2");
			const form = view.getByRole("form", { name: "Settings" }).element() as HTMLFormElement;
			await view.user.click(view.getByRole("switch", { name: "Offers" }));
			await view.user.click(view.getByRole("switch", { name: "Newsletter" }));
			await view.expectParity("form-flipped");
			const data = new FormData(form);
			expect(data.getAll("offers")).toEqual(["on"]);
			expect(data.has("newsletter")).toBe(false);
			expect(view.emitted("change")).toEqual([[false]]);
		},
	);

	it("switch/data-attributes mirrors the size as data-size and marks its parts with data-slot", async () => {
		const view = await mountScenario(SwitchCase, "sizes");
		await view.expectParity("sizes");
		const control = view.getByRole("switch", { name: "Medium" }).element();
		expect(control.getAttribute("data-slot")).toBe("control");
		const root = control.closest("label");
		expect(root?.getAttribute("data-size")).toBe("md");
		expect(root?.querySelector("[data-slot='label']")?.textContent).toBe("Medium");
	});

	it("switch/decorative-track renders the track after the control, with the thumb inside it, hidden from assistive technologies", async () => {
		const view = await mountScenario(SwitchCase, "sizes");
		await view.expectParity("sizes-2");
		const control = view.getByRole("switch", { name: "Medium" }).element();
		const root = control.closest("label") as HTMLElement;
		const parts = [...root.querySelectorAll("[data-slot]")].map((part) =>
			part.getAttribute("data-slot"),
		);
		expect(parts).toEqual(["control", "track", "thumb", "label"]);
		const track = root.querySelector("[data-slot='track']");
		expect(track?.localName).toBe("span");
		expect(track?.getAttribute("aria-hidden")).toBe("true");
		expect(track?.children).toHaveLength(1);
		expect(track?.firstElementChild?.getAttribute("data-slot")).toBe("thumb");
		expect(track?.firstElementChild?.localName).toBe("span");
	});

	it("switch sizes give each of the five its Open Components track, at 16px text", async () => {
		const view = await mountScenario(SwitchCase, "sizes");
		// The test page loads no styles, so the recipe's classes stand in for the track's size.
		const tracks = [
			["Extra small", "xs", "1.75rem", "1rem"],
			["Small", "sm", "2rem", "1.125rem"],
			["Medium", "md", "2.25rem", "1.25rem"],
			["Large", "lg", "2.75rem", "1.5rem"],
			["Extra large", "xl", "3.25rem", "1.75rem"],
		] as const;
		for (const [name, size, width, height] of tracks) {
			const control = view.getByRole("switch", { name }).element();
			expect(control.closest("label")?.getAttribute("data-size"), name).toBe(size);
			expect(control.classList, name).toContain(`_width:[${width}]`);
			expect(control.classList, name).toContain(`_height:[${height}]`);
			// The hook class the recipe draws the track's size from.
			expect(control.classList, name).toContain(`-size-${size}`);
		}
	});

	it("switch/control-attributes puts a consumer's attributes on the <input>, and its class and style on the <label>", async () => {
		const view = await mountScenario(SwitchCase, "rest");
		await view.expectParity("rest");
		const control = view.getByRole("switch", { name: "Wi-Fi" }).element();
		expect(control.getAttribute("data-test")).toBe("wifi");
		expect(control.getAttribute("title")).toBe("Joins known networks");
		expect(control.classList).not.toContain("wide");
		expect((control as HTMLElement).style.marginTop).toBe("");
		const root = control.closest("label") as HTMLElement;
		expect(root.classList).toContain("wide");
		expect(root.classList).toContain("switch");
		expect(root.style.marginTop).toBe("4px");
		expect(root.hasAttribute("data-test")).toBe(false);
		expect(root.hasAttribute("title")).toBe(false);
	});

	it(
		"switch/control-attributes gives a consumer's ref the <input>",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(SwitchCase, "rest");
			await view.expectParity("rest-2");
			await view.user.click(view.getByRole("button", { name: "Focus the switch" }));
			await view.expectParity("rest-focused");
			await expect.element(view.getByRole("switch", { name: "Wi-Fi" })).toHaveFocus();
		},
	);

	it(
		"switch/control-attributes runs a consumer's click listener beside the bound model",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(SwitchCase, "rest");
			await view.expectParity("rest-3");
			const control = view.getByRole("switch", { name: "Wi-Fi" });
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
		"switch/control-attributes runs a consumer's keydown listener on Enter, which doesn't flip the switch",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(SwitchCase, "rest");
			await view.expectParity("rest-5");
			const control = view.getByRole("switch", { name: "Wi-Fi" });
			await view.user.focus(control);
			await view.user.keyboard("{Enter}");
			await view.expectParity("rest-entered");
			await expect.element(control).not.toBeChecked();
			await expect.element(view.getByRole("status")).toHaveTextContent("off");
			// Enter clicks nothing, so the consumer's click listener hears nothing.
			expect(view.emitted("native")).toEqual([["keydown Enter on input"]]);
			expect(view.emitted("change")).toEqual([]);
		},
	);

	it(
		"switch/control-attributes runs a consumer's click listener on a read-only switch, which still doesn't flip",
		{ requires: ["interactivity"] },
		async () => {
			const view = await mountScenario(SwitchCase, "rest");
			await view.expectParity("rest-4");
			const control = view.getByRole("switch", { name: "Locked" });
			await view.user.click(control);
			await view.expectParity("rest-locked");
			await expect.element(control).toBeChecked();
			expect(view.emitted("native")).toEqual([["locked click on input"]]);
		},
	);

	it(
		"switch/dev-warnings stays quiet for a switch named by its label or aria-label",
		{ requires: ["interactivity"] },
		async () => {
			await mountScenario(SwitchCase, "attributes");
			await mountScenario(SwitchCase, "unchecked");
			expect(capturedConsole().filter((entry) => entry.level === "warn")).toEqual([]);
		},
	);
});
