import { jsx } from "@qwik.dev/core";
import type { Component } from "@qwik.dev/core";
import { ssrRenderToDom, trigger } from "@qwik.dev/core/testing";
import { afterEach, expect, it, vi } from "vitest";

// A Qwik page resumes from the server's markup and never runs a component's setup in the browser, so
// what people entered before the script is only in the page. Unframework's target tests mount each
// component in the browser, where the setup does run. So this test renders the package's build on
// Qwik's server, enters a time, and lets the page resume.
type TimePicker = Component<{ id: string; name: string; ariaLabel: string; value: string }>;

// The package's build, loaded by its file path, so the component takes the type of the props above.
const load = (entry: string): Promise<Record<string, TimePicker>> =>
	import(new URL(`../dist/${entry}.qwik.mjs`, import.meta.url).href);
const { ITimePickerBase } = await load("index");

afterEach(() => vi.unstubAllGlobals());

/** The page once it has resumed, with `early` entered before that. */
async function resumed(start: string, early?: string) {
	const { document } = await ssrRenderToDom(
		jsx(ITimePickerBase!, { id: "time", name: "time", ariaLabel: "Pickup time", value: start }),
		{
			onBeforeResume(page) {
				vi.stubGlobal("document", page);
				vi.stubGlobal("requestAnimationFrame", (then: () => void) => setTimeout(then));
				const native = page.querySelector<HTMLInputElement>("#time")!;
				expect(native.type).toBe("time");
				// Qwik's test document has no form validation.
				native.setCustomValidity = () => {};
				if (early !== undefined) {
					native.value = early;
				}
			},
		},
	);
	// Qwik's loader fires this as the page is ready.
	await trigger(document.body, String.raw`[q-d\:qinit]`, "d:qinit");
	return () => ({
		type: document.querySelector<HTMLInputElement>("#time")!.type,
		line: document.querySelector("#time-message")!.textContent,
		sends: document.querySelector<HTMLInputElement>('input[data-slot="value"]')?.value,
	});
}

it.each(["", "09:30"])(
	"time-picker/keeps-early-time: keeps a time entered before the page resumed, over '%s'",
	async (start) => {
		const page = await resumed(start, "21:30");
		await expect.poll(page).toEqual({ type: "text", line: "9:30 at night", sends: "21:30" });
	},
);

it("time-picker/keeps-early-time: keeps the first value of a field nobody touched", async () => {
	const page = await resumed("09:30");
	await expect.poll(page).toEqual({ type: "text", line: "9:30 in the morning", sends: "09:30" });
});
