import { describeTargets, it, mount } from "@unframework.dev/testing";
import { afterEach, expect, vi } from "vitest";
import { userEvent } from "vitest/browser";

import { NO_NAME, slideProblems } from "../../../src/components/carousel/state";
import ICarousel from "../../../src/components/carousel/styled/ICarousel.uf.tsx";
import CarouselCase from "../carousel/CarouselCase.uf.tsx";
import {
	changes,
	control,
	count,
	first,
	heard,
	inSlide,
	list,
	listen,
	part,
	pause,
	RESTED,
	rootOf,
	swipe,
	useCarouselPage,
	value,
} from "../page";
import type { Page } from "../page";

const interactive = { requires: ["interactivity"] } as const;

useCarouselPage();
afterEach(() => {
	vi.restoreAllMocks();
});

async function ready(props: Record<string, unknown> = {}) {
	const view = await mount(CarouselCase, { props: { look: "case-one", ...props } });
	await expect.poll(() => count(view)).toBeTruthy();
	return view;
}
/** What the count says, what the page's value is and which slide shows, once the list is at rest. */
async function rested(view: Page) {
	await pause(RESTED);
	return [count(view), value(view), first(view)];
}

describeTargets("carousel/carousel-changes", () => {
	it(
		"carousel/controllable: starts on value, follows the page and says nothing",
		interactive,
		async () => {
			const view = await ready({ start: "s3" });
			expect(await rested(view)).toEqual(["3 of 5", "s3", "Bathroom"]);
			expect(changes(view)).toBe("");
			control(view, "fourth").click();
			expect(await rested(view)).toEqual(["4 of 5", "s4", "Garden"]);
			expect(changes(view)).toBe("s4");
			expect(heard()).toEqual([]);
		},
	);

	it(
		"carousel/controllable: moves for a button in a slide that sets value, with focus still in it",
		interactive,
		async () => {
			const view = await ready({ kind: "button" });
			list(view).focus();
			await userEvent.keyboard("{Tab}");
			expect(document.activeElement).toBe(inSlide(view, 0));
			expect(document.activeElement!.matches(":focus-visible")).toBe(true);
			await userEvent.keyboard("{Enter}");
			expect(await rested(view)).toEqual(["4 of 5", "s4", "Garden"]);
			swipe(view, 2);
			expect(await rested(view)).toEqual(["2 of 5", "s2", "Hall"]);
		},
	);

	it(
		"carousel/controllable: goes back when the page changes its mind mid-scroll",
		interactive,
		async () => {
			for (const wait of [30, 100, 250]) {
				const view = await ready({ start: "s4" });
				await pause(RESTED);
				control(view, "last").click();
				await pause(wait);
				control(view, "fourth").click();
				expect(await rested(view), `after ${wait}ms`).toEqual(["4 of 5", "s4", "Garden"]);
				expect(changes(view), `after ${wait}ms`).toBe("s5 s4");
				expect(heard(), `after ${wait}ms`).toEqual([]);
				await view.unmount();
			}
		},
	);

	it(
		"carousel/controllable: gives back the first slide in view, for a last one that can't come first",
		interactive,
		async () => {
			const view = await ready({ look: "case-three", total: 8 });
			control(view, "last").click();
			expect(await rested(view)).toEqual(["6–8 of 8", "s6", "Cellar"]);
			// Nothing moves the second time, and the page still hears where it is.
			control(view, "last").click();
			expect(await rested(view)).toEqual(["6–8 of 8", "s6", "Cellar"]);
		},
	);

	it(
		"carousel/keeps-place: opens on its slide when it was hidden at first, or later",
		interactive,
		async () => {
			const view = await mount(CarouselCase, {
				props: { look: "case-one", start: "s3", closed: true },
			});
			await pause(RESTED);
			control(view, "hide").click();
			expect(await rested(view)).toEqual(["3 of 5", "s3", "Bathroom"]);
			control(view, "hide").click();
			await pause(300);
			control(view, "fourth").click();
			await pause(300);
			control(view, "hide").click();
			expect(await rested(view)).toEqual(["4 of 5", "s4", "Garden"]);
		},
	);

	it(
		"carousel/slides-change: keeps the slide in view as others come and go",
		interactive,
		async () => {
			const view = await ready({ start: "s3" });
			await pause(RESTED);
			control(view, "before").click();
			expect(await rested(view)).toEqual(["4 of 6", "s3", "Bathroom"]);
			control(view, "drop-first").click();
			expect(await rested(view)).toEqual(["3 of 5", "s3", "Bathroom"]);
			expect(heard()).toEqual([]);
			// What it says next is about the slides there are now.
			await userEvent.click(part(view, "next"));
			await expect.poll(heard).toEqual(["Garden, 4 of 5"]);
		},
	);

	it(
		"carousel/slides-change: shows the slide that takes the place of the one that went",
		interactive,
		async () => {
			const view = await ready({ start: "s2" });
			await pause(RESTED);
			control(view, "drop-second").click();
			expect(await rested(view)).toEqual(["2 of 4", "s3", "Bathroom"]);
			control(view, "last").click();
			await pause(RESTED);
			control(view, "drop-last").click();
			expect(await rested(view)).toEqual(["3 of 3", "s4", "Garden"]);
		},
	);

	it(
		"carousel/slides-change: goes on to the slide people pressed for as others come and go",
		interactive,
		async () => {
			for (const [change, place, now, shows, says] of [
				["after", "2 of 6", "s2", "Hall", "Hall, 2 of 6"],
				["before", "3 of 6", "s2", "Hall", "Hall, 3 of 6"],
				["drop-second", "2 of 4", "s3", "Bathroom", "Bathroom, 2 of 4"],
			] as const) {
				for (const wait of [0, 60]) {
					listen();
					const view = await ready({ start: "s1" });
					part(view, "next").click();
					await pause(wait);
					control(view, change).click();
					expect(await rested(view), `${change} after ${wait}ms`).toEqual([place, now, shows]);
					expect(heard(), `${change} after ${wait}ms`).toEqual([says]);
					await view.unmount();
				}
			}
		},
	);

	it(
		"carousel/slides-change: leaves a swipe alone when a slide is added after it",
		interactive,
		async () => {
			const view = await ready();
			swipe(view, 3);
			await pause(60);
			control(view, "after").click();
			expect(await rested(view)).toEqual(["3 of 6", "s3", "Bathroom"]);
			expect(heard()).toEqual([]);
		},
	);

	it(
		"carousel/resize-keeps-slide: keeps the first slide in view when its size changes",
		interactive,
		async () => {
			const view = await ready();
			list(view).focus();
			await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
			expect(await rested(view)).toEqual(["4 of 5", "s4", "Garden"]);
			rootOf(view).style.width = "480px";
			expect(await rested(view)).toEqual(["4 of 5", "s4", "Garden"]);
			rootOf(view).style.width = "280px";
			expect(await rested(view)).toEqual(["4 of 5", "s4", "Garden"]);
		},
	);

	it("carousel/dev-warnings: warns once about a value with no slide", interactive, async () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		const said = () =>
			warn.mock.calls.map(([text]) => String(text)).filter((text) => text.includes("[ICarousel]"));
		const view = await ready();
		expect(said()).toEqual([]);
		control(view, "unknown").click();
		await expect.poll(said).toHaveLength(1);
		expect(said()[0]).toContain('no slide with the value "nope"');
		expect(count(view)).toBe("1 of 5");
	});

	it("carousel/dev-warnings: warns once about a Carousel with no name", interactive, async () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		await mount(ICarousel, { props: { slides: [{ value: "a", label: "A" }] } });
		await expect
			.poll(() => warn.mock.calls.map(([text]) => String(text)))
			.toEqual([`[ICarousel] ${NO_NAME}`]);
	});

	// React and Svelte report a repeated key themselves, and Svelte draws nothing, so this reads the text alone.
	it("carousel/dev-warnings: names a value that two slides have, once", async () => {
		const slides = ["a", "b", "a", "a"].map((value) => ({ value, label: value }));
		expect(slideProblems(slides)).toEqual([expect.stringContaining('the value "a"')]);
		expect(slideProblems(slides.slice(0, 2))).toEqual([]);
	});

	it("leaves nothing in the page once it's gone", interactive, async () => {
		const view = await ready();
		part(view, "next").click();
		await view.unmount();
		await pause(RESTED);
		expect(document.querySelector("[data-inkline-announcer]")).toBeNull();
	});
});
