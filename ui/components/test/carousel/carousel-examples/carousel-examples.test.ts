import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { page, userEvent } from "vitest/browser";

import CarouselFew from "../../../src/components/carousel/examples/CarouselFew.example.uf.tsx";
import CarouselLanguages from "../../../src/components/carousel/examples/CarouselLanguages.example.uf.tsx";
import CarouselPicker from "../../../src/components/carousel/examples/CarouselPicker.example.uf.tsx";
import { part, pause, RESTED, useCarouselPage } from "../page";

const interactive = { requires: ["interactivity"] } as const;
const PHONE = 320;

useCarouselPage();

describeTargets("carousel/carousel-examples", () => {
	it(
		"carousel/language and carousel/follows-direction: count in German and in Persian, on a page of 320px",
		interactive,
		async () => {
			await page.viewport(PHONE, 1200);
			await expect.poll(() => window.innerWidth).toBe(PHONE);
			const view = await mount(CarouselLanguages);
			view.container.style.width = "auto";
			view.container.style.display = "block";
			const counts = () =>
				[...view.container.querySelectorAll('[data-slot="count"]')].map(
					(count) => count.textContent,
				);
			await expect.poll(counts).toEqual(["1 von 5", "۱ از ۵"]);
			expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(PHONE);
			for (const button of view.container.querySelectorAll<HTMLElement>('[data-slot="next"]')) {
				await userEvent.click(button);
			}
			await expect.poll(counts).toEqual(["2 von 5", "۲ از ۵"]);
			// axe takes a link to `#kitchen` that's past the page's left edge for a skip link, and wants its target.
			await expect.element(view.locator).toHaveNoAxeViolations({ expected: ["skip-link"] });
			await view.unmount();
			await page.viewport(1024, 768);
		},
	);

	it(
		"carousel/controllable: moves for a thumbnail, and marks the one that shows after a press",
		interactive,
		async () => {
			const view = await mount(CarouselPicker);
			const thumbnails = () => [...view.container.querySelectorAll("button.carousel-thumbnail")];
			const current = () =>
				thumbnails().findIndex((thumbnail) => thumbnail.getAttribute("aria-current") === "true") +
				1;
			await expect.poll(() => part(view, "count")?.textContent).toBe("1 of 5");
			expect(current()).toBe(1);
			await userEvent.click(thumbnails()[3]!);
			await expect.poll(() => part(view, "count").textContent).toBe("4 of 5");
			expect(current()).toBe(4);
			await pause(RESTED);
			await userEvent.click(part(view, "next"));
			await expect.poll(current).toBe(5);
			await expect.element(view.locator).toHaveNoAxeViolations();
		},
	);

	it(
		"carousel/all-fit: has nothing to press when two photos fit side by side",
		interactive,
		async () => {
			const view = await mount(CarouselFew);
			await expect.poll(() => part(view, "list").hasAttribute("tabindex")).toBe(false);
			expect(part(view, "controls")).toBeNull();
		},
	);
});
