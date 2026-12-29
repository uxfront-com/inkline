import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import { CONTROLS } from "./controls";
import ControlsCase from "./ControlsCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

const $ = <T extends HTMLElement = HTMLInputElement>(selector: string) =>
	document.querySelector<T>(selector)!;
const text = (selector: string) => document.querySelector(selector)?.textContent?.trim() ?? "";
const form = () => $<HTMLFormElement>("#form");
/** What each control would send, and nothing for a file nobody chose, whose date is now. */
const sent = () =>
	CONTROLS.map((name) => [
		name,
		new FormData(form())
			.getAll(name)
			.map((value) => (typeof value === "string" ? value : value.name))
			.join(),
	]);
const changedFrom = (before: Array<Array<string | undefined>>) =>
	sent()
		.filter(([, value], index) => value !== before[index]![1])
		.map(([name]) => name);

/** Changes every control as people would, one after the other. */
async function changeAll() {
	const focus = async (selector: string) => {
		$(selector).focus();
		await expect.poll(() => document.activeElement?.closest("#form")).not.toBeNull();
	};
	await userEvent.fill($("#input"), "x");
	await userEvent.fill($("#textarea"), "x");
	await userEvent.click($("#number"));
	await userEvent.keyboard("5");
	await userEvent.click($("#otp"));
	await userEvent.keyboard("123456");
	for (const selector of ["#checkbox", '[name="checks"]', '[name="radio"]', "#switch"]) {
		await focus(selector);
		await userEvent.keyboard(" ");
	}
	await focus("#select");
	await userEvent.keyboard("{Enter}{ArrowDown}{Enter}");
	await userEvent.click($("#combo"));
	await userEvent.keyboard("B");
	await expect.poll(() => document.querySelectorAll('[role="option"]').length).toBeGreaterThan(0);
	await userEvent.keyboard("{ArrowDown}{Enter}");
	await focus('[name="toggle"][value="a"]');
	await userEvent.keyboard(" ");
	await focus("#slider");
	await userEvent.keyboard("{ArrowRight}");
	await userEvent.click($("#date"));
	await userEvent.keyboard("01/02/2027");
	await userEvent.click($("#time"));
	await userEvent.keyboard("09:30");
	await userEvent.click($("#color"));
	await userEvent.keyboard("{Control>}a{/Control}#ff0000");
	$<HTMLElement>("#form > :has(> #file) button, #form :has(> #file) button").focus();
	await userEvent.upload($('input[type="file"]'), new File(["x"], "cv.pdf"));
	await focus("#reset");
}

describeTargets("form/form-controls", () => {
	it("has no axe violations around any control", async () => {
		const view = await mount(ControlsCase);
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("form/links-work reaches every control", interactive, async () => {
		await mount(ControlsCase);
		await userEvent.click($("#send"));
		await expect.poll(() => document.querySelectorAll('[data-slot="summary"] a').length).toBe(16);
		const missed: Array<string> = [];
		for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-slot="summary"] a')) {
			const name = link.dataset["name"]!;
			$("#send").focus();
			link.click();
			// What the Form has as a child holds the whole control.
			let box: Element = $(`[name="${name}"]`);
			while (box.parentElement !== form()) {
				box = box.parentElement!;
			}
			if (!box.contains(document.activeElement)) {
				missed.push(name);
			}
		}
		expect(missed).toEqual([]);
	});

	it("form/check-late and form/reset hold for every control", interactive, async () => {
		await mount(ControlsCase);
		// The Slider's and the pickers' first values come with their script.
		await new Promise((done) => {
			setTimeout(done, 200);
		});
		const before = sent();
		await changeAll();
		await expect.poll(() => changedFrom(before)).toEqual(CONTROLS);
		// Each is checked once, as people leave it.
		await expect.poll(() => text("#checked").split(" ").sort()).toEqual([...CONTROLS].sort());
		await userEvent.click($("#reset"));
		await expect.poll(sent).toEqual(before);
	});
});
