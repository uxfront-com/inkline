import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import { followReset } from "../../../src/reset/reset";
import FormResetCase from "./FormResetCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
const BOUND = "Ada|12|true|b|b|true";

const form = () => document.querySelector<HTMLFormElement>("#form")!;
const field = (name: string, value?: string) =>
	form().querySelector<HTMLInputElement>(
		`[name="${name}"]${value === undefined ? "" : `[value="${value}"]`}`,
	)!;
const sent = () => [...new FormData(form())].map(([name, value]) => `${name}=${value as string}`);
const state = () => document.querySelector("output")!.textContent;
const reset = () => userEvent.click(form().querySelector('[type="reset"]')!);
/** Longer than a reset takes, for what mustn't change. */
const settle = () => new Promise((done) => setTimeout(done, 100));

async function changeAll() {
	await userEvent.fill(field("input"), "Grace");
	await userEvent.fill(field("otp"), "345");
	await userEvent.click(field("checkbox"));
	for (const value of ["a", "b", "c"]) {
		await userEvent.click(field("checks", value));
	}
	await userEvent.click(field("radio", "c"));
	await userEvent.click(field("switch"));
}

describeTargets("form/form-reset", () => {
	it("form/reset sends the first value right away, and keeps the markup's own", async () => {
		const plain = document.createElement("form");
		plain.innerHTML = '<input name="a" value="markup"><input name="b" type="checkbox">';
		document.body.append(plain);
		const [text, box] = plain.querySelectorAll("input");
		const stop = new AbortController();
		followReset(text!, "first", stop.signal);
		followReset(box!, true, stop.signal);
		text!.value = "changed";
		plain.reset();
		// A framework reads the control in the same task, so it can't hold the markup's value even then.
		expect([text!.value, box!.checked]).toEqual(["first", true]);
		await settle();
		expect([text!.value, box!.checked]).toEqual(["first", true]);
		expect([text!.defaultValue, box!.defaultChecked]).toEqual(["markup", false]);
		stop.abort();
		plain.remove();
	});

	it("form/reset puts every bound value back, in the page's state too", interactive, async () => {
		await mountScenario(FormResetCase, "bound");
		const before = sent();
		await changeAll();
		await expect.poll(state).toBe("Grace|345|false|a+c|c|false");
		await reset();
		await expect.poll(state).toBe(BOUND);
		await expect.poll(sent).toEqual(before);
		// And again, from other values.
		await changeAll();
		await expect.poll(state).toBe("Grace|345|false|a+c|c|false");
		await reset();
		await expect.poll(state).toBe(BOUND);
		await expect.poll(sent).toEqual(before);
	});

	it("form/reset puts every value the page doesn't bind back", interactive, async () => {
		await mountScenario(FormResetCase, "unbound");
		const before = sent();
		await changeAll();
		await expect
			.poll(sent)
			.toEqual([
				"input=Grace",
				"otp=345",
				"checkbox=on",
				"checks=a",
				"checks=b",
				"checks=c",
				"radio=c",
				"switch=on",
			]);
		await reset();
		await expect.poll(sent).toEqual(before);
	});

	it("form/reset still hears people type what they had typed before it", interactive, async () => {
		await mountScenario(FormResetCase, "bound");
		await userEvent.fill(field("input"), "x");
		await expect.poll(state).toMatch(/^x\|/);
		await reset();
		await expect.poll(state).toBe(BOUND);
		await userEvent.fill(field("input"), "x");
		await expect.poll(state).toMatch(/^x\|/);
		expect(field("input").value).toBe("x");
	});

	it("form/reset keeps every value when the page cancels it", interactive, async () => {
		await mountScenario(FormResetCase, "bound");
		await changeAll();
		await expect.poll(state).toBe("Grace|345|false|a+c|c|false");
		const changed = sent();
		form().addEventListener("reset", (event) => event.preventDefault());
		await reset();
		await settle();
		expect(sent()).toEqual(changed);
		expect(state()).toBe("Grace|345|false|a+c|c|false");
	});
});
