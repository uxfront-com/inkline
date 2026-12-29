import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import { afterEach, beforeEach, expect, vi } from "vitest";
import type { MockInstance } from "vitest";
import { userEvent } from "vitest/browser";

import IFormBase from "../../../src/components/form/headless/IFormBase.uf.tsx";
import type { FormError, FormProps } from "../../../src/components/form/types";
import FormBaseCase from "./FormBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

let warn: MockInstance;
beforeEach(() => {
	warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
	vi.restoreAllMocks();
});
/** What the Form warned about, and not what a framework did. */
const warnings = () =>
	warn.mock.calls
		.map(([message]) => String(message))
		.filter((message) => message.startsWith("[IForm]"));

const $ = <T extends HTMLElement = HTMLInputElement>(selector: string) =>
	document.querySelector<T>(selector)!;
const text = (selector: string) => document.querySelector(selector)?.textContent?.trim() ?? "";
const form = () => $<HTMLFormElement>("#form");
const summary = () => document.querySelector<HTMLElement>('form [data-slot="summary"]');
const failed = () => expect.poll(() => document.activeElement === summary()).toBe(true);
const settle = () =>
	new Promise((done) => {
		setTimeout(done, 200);
	});

describeTargets("form/form-base", () => {
	it("form/deterministic-dom renders the same on every target", interactive, async () => {
		for (const scenario of [
			"default",
			"errors",
			"words",
			"loading",
			"status",
			"short",
			"mistakes",
		]) {
			const view = await mountScenario(FormBaseCase, scenario);
			expect(form().id).toBe("form");
			await view.expectParity(scenario);
			await view.unmount();
		}
	});

	it("form/native-form is a form that takes your class and attributes", async () => {
		await mountScenario(FormBaseCase, "default");
		expect(form().tagName).toBe("FORM");
		expect(form().classList.contains("mine")).toBe(true);
		expect(form().getAttribute("data-testid")).toBe("invite");
		expect(form().getAttribute("action")).toBe("/invite");
		expect(form().getAttribute("aria-label")).toBe("Invitation");
	});

	it("form/native-form hears your listeners", interactive, async () => {
		await mountScenario(FormBaseCase, "default");
		await userEvent.click($("#send"));
		await expect.poll(() => text("#submits")).toBe("1");
	});

	it("form/novalidate keeps what its controls check", async () => {
		await mountScenario(FormBaseCase, "default");
		expect(form().noValidate).toBe(true);
		expect($("#email").required).toBe(true);
		expect($("#email").type).toBe("email");
		expect($("#email").validity.valueMissing).toBe(true);
	});

	it("form/same-data and form/app-values add nothing and change nothing", async () => {
		await mountScenario(FormBaseCase, "errors");
		expect([...new FormData(form(), $("#send"))]).toEqual([
			["email", ""],
			["event", "42"],
			["how", "now"],
		]);
		// It marks no control as wrong either, since that's the field's part.
		expect(form().querySelector("[aria-invalid]")).toBeNull();
	});

	it("form/summary-role is a named group, with an alert, a heading and a list in it", async () => {
		await mountScenario(FormBaseCase, "errors");
		const group = summary()!;
		expect(group.getAttribute("role")).toBe("group");
		expect(group.getAttribute("aria-label")).toBe("There's a problem");
		expect(group.tabIndex).toBe(-1);
		const alert = group.querySelector('[role="alert"]')!;
		expect(alert.querySelector("h2")?.textContent).toBe("There's a problem");
		expect([...alert.querySelectorAll("ul > li > *")].map((item) => item.outerHTML)).toHaveLength(
			3,
		);
		expect([...alert.querySelectorAll("a")].map((link) => link.getAttribute("href"))).toEqual([
			"#email",
			"#size-group",
		]);
	});

	it("form/not-color-alone says Error in words, and has an icon", async () => {
		await mountScenario(FormBaseCase, "errors");
		expect(summary()!.querySelector('svg[data-slot="icon"]')).not.toBeNull();
		expect(text('#form [data-slot="type"]')).toBe("Error:");
	});

	it("form/translatable says every word of its own in your language", async () => {
		await mountScenario(FormBaseCase, "words");
		expect(summary()!.getAttribute("aria-label")).toBe("Er is een probleem");
		expect(text("#form h3")).toBe("Er is een probleem");
		expect(text('#form [data-slot="type"]')).toBe("Fout:");
		expect(summary()!.textContent).not.toMatch(/Error|There's/);
	});

	it("form/data-attributes marks its parts and a submit on its way", async () => {
		await mountScenario(FormBaseCase, "loading");
		expect(form().getAttribute("data-loading")).toBe("");
		expect(form().querySelectorAll(':scope > [data-slot="status"]')).toHaveLength(1);
		expect(form().lastElementChild?.getAttribute("data-slot")).toBe("status");
	});

	it("form/one-submit drops one while it's loading from the start", interactive, async () => {
		await mountScenario(FormBaseCase, "loading");
		await settle();
		await userEvent.click($("#send"));
		await userEvent.click($("#email"));
		await userEvent.keyboard("{Enter}");
		await settle();
		expect(text("#submits")).toBe("0");
	});

	it("form/error-summary has none for a short form that arrives with field errors", async () => {
		await mountScenario(FormBaseCase, "short");
		// An error about the whole form still brings it up.
		expect(summary()).not.toBeNull();
		expect(text('#form > [data-slot="status"]')).toBe("");
	});

	it("form/says-result says the status in a live region", async () => {
		await mountScenario(FormBaseCase, "status");
		expect(form().querySelector('[role="status"]')?.textContent?.trim()).toBe("Invitation sent");
	});

	it("form/controllable follows errors the page binds and replaces", interactive, async () => {
		await mountScenario(FormBaseCase, "errors");
		await failed();
		await userEvent.click($("#replace"));
		await expect
			.poll(() => [...summary()!.querySelectorAll("li")].map((item) => item.textContent?.trim()))
			.toEqual(["That address bounced"]);
		await userEvent.click($("#reset"));
		await expect.poll(summary).toBeNull();
		expect(text("#count")).toBe("0");
	});

	it("form/controllable takes errors the page only passes in", interactive, async () => {
		const props = { summary: true, errors: [{ message: "This event is full" }] };
		const view = await mount(IFormBase, { props });
		await failed();
		document.querySelector("form")!.reset();
		await settle();
		if (["react", "solid", "qwik"].includes(view.target)) {
			// There, a prop is the page's, so it stays until the page changes it.
			expect(document.querySelector('[data-slot="summary"]')).not.toBeNull();
		} else {
			expect(document.querySelector('[data-slot="summary"]')).toBeNull();
		}
	});

	it("form/reset keeps the errors when a listener cancels it", interactive, async () => {
		await mountScenario(FormBaseCase, "errors");
		await failed();
		// A plain listener, since Qwik's own runs too late to cancel anything.
		form().addEventListener("reset", (event) => event.preventDefault());
		await userEvent.click($("#reset"));
		await settle();
		expect(text("#count")).toBe("3");
		expect(summary()).not.toBeNull();
	});

	it("form/links-work follows an error's id to its group", interactive, async () => {
		await mountScenario(FormBaseCase, "errors");
		await failed();
		await userEvent.click($('a[href="#size-group"]'));
		expect(document.activeElement).toBe($('[name="size"][value="s"]'));
	});

	it("form/dev-warnings names an error with no control, or with no id", interactive, async () => {
		await mountScenario(FormBaseCase, "mistakes");
		await expect.poll(warnings).toHaveLength(2);
		expect(warnings()[0]).toContain('an error for "emial", and no control with that name');
		expect(warnings()[1]).toContain('nothing with the id "color"');
	});

	it("form/dev-warnings says nothing about a form that's right", interactive, async () => {
		await mountScenario(FormBaseCase, "errors");
		await failed();
		await settle();
		expect(warnings()).toEqual([]);
	});

	it("form/typed and form/shared-vocabulary: an error needs a message", () => {
		// @ts-expect-error An error with no message says nothing.
		const wrong: FormError = { name: "email" };
		const props: FormProps = { size: "sm", loading: true, heading: "Problem", headingLevel: 3 };
		expect(wrong.message).toBeUndefined();
		expect(Object.keys(props)).toEqual(["size", "loading", "heading", "headingLevel"]);
	});
});
