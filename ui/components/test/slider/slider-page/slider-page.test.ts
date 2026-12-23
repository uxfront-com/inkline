import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";

import { at, drag } from "../pointer.ts";
import SliderPageCase from "./SliderPageCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

const thumb = (view: View, name: string) =>
	view.getByRole("slider", { name }).element() as HTMLInputElement;
const status = (view: View) => view.getByRole("status").element().textContent?.trim();
/** What the form sends. */
const sent = (view: View) =>
	new URLSearchParams(
		[...new FormData(view.getByRole("form").element() as HTMLFormElement)].map(
			([name, value]): [string, string] => [name, value as string],
		),
	).toString();
/** What screen readers say for each thumb. */
const said = (view: View) =>
	["Volume", "Lowest price", "Highest price", "Fixed"]
		.map((name) => thumb(view, name).getAttribute("aria-valuetext"))
		.join(" ");
const press = (view: View, name: string) => view.user.click(view.getByRole("button", { name }));

/** Where a thumb is across its input, as a share of its width. The scale starts at 0. */
const drawnAt = (input: HTMLInputElement) => input.valueAsNumber / Number(input.max);

/** How far along the track the drawn thumb is, from 0 to 1. */
const drawn = (view: View, name: string) =>
	thumb(view, name)
		.closest<HTMLElement>("[data-orientation]")
		?.style.getPropertyValue("--slider--end");

describeTargets("slider/slider-page", () => {
	it("slider/controllable goes back to the value the page caps", interactive, async () => {
		const view = await mountScenario(SliderPageCase, "default");
		await view.expectParity("default");
		thumb(view, "Volume").focus();
		await view.user.keyboard("{PageUp}");
		await expect.poll(() => status(view)).toBe("60, 20 to 80, 50, saved 60-60");
		// The page's 60 doesn't change here, so nothing of the page's tells the Slider to go back.
		await view.user.keyboard("{PageUp}");
		await expect.poll(() => thumb(view, "Volume").value).toBe("60");
		await view.user.keyboard("{End}");
		await expect.poll(() => thumb(view, "Volume").value).toBe("60");
		thumb(view, "Highest price").focus();
		await view.user.keyboard("{End}");
		await expect.poll(() => status(view)).toBe("60, 20 to 85, 50, saved 60-60 20-85");
		await view.user.keyboard("{End}");
		await expect.poll(() => sent(view)).toBe("volume=60&price=20&price=85&fixed=50");
		expect(said(view)).toBe("60 20 85 50");
		await view.expectParity("capped");
	});

	it("slider/controllable goes back after a drag the page caps", interactive, async () => {
		const view = await mountScenario(SliderPageCase, "default");
		const volume = thumb(view, "Volume");
		for (let time = 0; time < 2; time++) {
			await drag(at(volume, drawnAt(volume)), at(volume, 0.8), at(volume, 0.9));
			await expect.poll(() => volume.value).toBe("60");
			await expect.poll(() => drawn(view, "Volume")).toBe("0.6");
		}
		await expect.poll(() => status(view)).toBe("60, 20 to 80, 50, saved 60-60");
	});

	it("slider/controllable goes back when the page takes no change", interactive, async () => {
		const view = await mountScenario(SliderPageCase, "default");
		const fixed = thumb(view, "Fixed");
		fixed.focus();
		// Twice, since a second change to the same value has to be heard too.
		for (let time = 0; time < 2; time++) {
			await view.user.keyboard("{PageUp}");
			await expect.poll(() => fixed.value).toBe("50");
			await expect.poll(() => fixed.getAttribute("aria-valuetext")).toBe("50");
		}
		await expect.poll(() => drawn(view, "Fixed")).toBe("0.5");
		await view.expectParity("refused");
		expect(status(view)).toBe("50, 20 to 80, 50, saved");
	});

	for (const [buttons, form, words] of [
		[["Raise the top"], "volume=150&price=20&price=150&fixed=50", "150 20 150 50"],
		[["Lower the bottom"], "volume=-50&price=-50&price=80&fixed=50", "-50 -50 80 50"],
		[["Shrink"], "volume=40&price=20&price=40&fixed=50", "40 20 40 50"],
		[["Shrink", "Put back"], "volume=50&price=20&price=80&fixed=50", "50 20 80 50"],
		[["Coarse", "Put back"], "volume=59&price=24&price=80&fixed=50", "59 24 80 50"],
	] as const) {
		it(
			`slider/controllable follows a new scale: ${buttons.join(", then ")}`,
			interactive,
			async () => {
				const view = await mountScenario(SliderPageCase, "default");
				for (const name of buttons) {
					await press(view, name);
				}
				await expect.poll(() => said(view)).toBe(words);
				await expect.poll(() => sent(view)).toBe(form);
				await view.expectParity(buttons.join("-").toLowerCase().replaceAll(" ", "-"));
				// The page moved the values, so there's nothing to save.
				expect(status(view)).toMatch(/saved$/);
			},
		);
	}
});
