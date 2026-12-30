import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import { afterEach, expect, onTestFinished, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { stir } from "../../slider/pointer";
import {
	changes,
	control,
	count,
	first,
	heard,
	inSlide,
	list,
	part,
	pause,
	reduceMotion,
	RESTED,
	rootOf,
	seen,
	slides,
	swipe,
	useCarouselPage,
	value,
} from "../page";
import type { Page } from "../page";
import CarouselCase from "./CarouselCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
/** A busy page can hold a scroll up for longer than the second a poll waits by default. */
const ARRIVES = { timeout: 5000 };
/** A list that stalls on the way and then has to be still takes longer. */
const COMES_TO_REST = { timeout: 10_000 };
const PHONE = 320;
const FIVE = ["1 of 5", "2 of 5", "3 of 5", "4 of 5", "5 of 5"];

useCarouselPage();
afterEach(() => {
	vi.restoreAllMocks();
});

/** One slide in view at a time. */
const one = { look: "case-one" };
/** Three of eight slides in view. */
const three = { look: "case-three", total: 8 };

async function ready(props: Record<string, unknown> = {}) {
	const view = await mount(CarouselCase, { props: { ...one, ...props } });
	await expect.poll(() => count(view), ARRIVES).toBeTruthy();
	return view;
}
const next = (view: Page) => part(view, "next");
const previous = (view: Page) => part(view, "previous");
const isOff = (button: HTMLElement) => button.getAttribute("aria-disabled") === "true";
/**
 * Comes to rest at a place, and stays there. The list is at rest once it has been still for a few frames
 * too, since a scroll waits while a busy page draws nothing. Chromium can stop drawing after a long stall
 * until some input comes, so after a second of that this moves the mouse in the page's corner.
 */
async function rests(view: Page, place: string) {
	let at = list(view).scrollLeft;
	let since = performance.now();
	let drawn = 0;
	let drew = since;
	let frame = 0;
	const draw = () => {
		drawn++;
		drew = performance.now();
		frame = requestAnimationFrame(draw);
	};
	draw();
	try {
		await expect
			.poll(async () => {
				if (performance.now() - drew > 1000) {
					await stir();
				}
				const now = list(view).scrollLeft;
				if (now !== at) {
					at = now;
					since = performance.now();
					drawn = 0;
				}
				return performance.now() - since >= RESTED && drawn > 5 && count(view);
			}, COMES_TO_REST)
			.toBe(place);
	} finally {
		cancelAnimationFrame(frame);
	}
}

/** Holds every frame for 200 ms, longer than the pause that ends a scroll. */
function slowly() {
	let slow = true;
	const hold = () => {
		if (!slow) {
			return;
		}
		const end = performance.now() + 200;
		while (performance.now() < end) {
			// The frame waits.
		}
		requestAnimationFrame(hold);
	};
	requestAnimationFrame(hold);
	onTestFinished(() => {
		slow = false;
	});
}

/** Gives the page no frame of its own, as while it's stuck. Each call of what this returns gives it one. */
function holdFrames() {
	let held = new Map<number, FrameRequestCallback>();
	let id = 0;
	vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
		held.set(++id, callback);
		return id;
	});
	vi.spyOn(window, "cancelAnimationFrame").mockImplementation((frame) => {
		held.delete(frame);
	});
	return () => {
		const frame = held;
		held = new Map();
		for (const callback of frame.values()) {
			callback(performance.now());
		}
	};
}

describeTargets("carousel/carousel", () => {
	it("carousel/deterministic-dom: renders the same on every target", interactive, async () => {
		for (const scenario of ["default", "large", "persian"] as const) {
			const view = await mountScenario(CarouselCase, scenario);
			view.container.style.width = "300px";
			await expect.poll(() => count(view)).toBeTruthy();
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("carousel/before-script: reaches every slide with the arrow keys, on Astro too, which runs none", async () => {
		const view = await mount(CarouselCase, { props: one });
		expect(slides(view)).toHaveLength(5);
		list(view).focus();
		for (let slide = 2; slide <= 5; slide++) {
			await userEvent.keyboard("{ArrowRight}");
			await expect.poll(() => seen(view)).toBe(String(slide));
			// The browser drops an arrow pressed while the last one is still moving.
			await pause(300);
		}
	});

	it("carousel/focus-in-view: snaps to the slide with focus on a page with no script", async () => {
		const view = await mount(CarouselCase, { props: one });
		// What the server sends, which no script ever touches.
		const copy = rootOf(view).cloneNode(true) as HTMLElement;
		copy.querySelector('[data-slot="controls"]')?.remove();
		const still = document.createElement("div");
		still.append(copy);
		document.body.append(still);
		copy.querySelector<HTMLElement>('[data-slot="list"]')!.focus();
		await userEvent.keyboard("{Tab}{Tab}");
		const row = copy.querySelector('[data-slot="list"]')!;
		const box = () => row.getBoundingClientRect();
		const second = () => row.children[1]!.getBoundingClientRect();
		expect(row.children[1]!.contains(document.activeElement)).toBe(true);
		await expect.poll(() => second().right <= box().right + 1).toBe(true);
		expect(second().left).toBeGreaterThanOrEqual(box().left - 1);
		still.remove();
	});

	it(
		"carousel/buttons and carousel/controllable: reach every slide by clicks, and report each move once",
		interactive,
		async () => {
			const view = await ready();
			for (let slide = 2; slide <= 5; slide++) {
				await userEvent.click(next(view));
				await expect.poll(() => count(view)).toBe(`${slide} of 5`);
				await expect.poll(() => value(view)).toBe(`s${slide}`);
				expect(seen(view)).toBe(String(slide));
			}
			for (let slide = 4; slide >= 1; slide--) {
				await userEvent.click(previous(view));
				await expect.poll(() => value(view)).toBe(`s${slide}`);
				expect(seen(view)).toBe(String(slide));
			}
			// The page notes a change in a watcher, so React draws it one render after the value.
			await expect.poll(() => changes(view)).toBe("s2 s3 s4 s5 s4 s3 s2 s1");
		},
	);

	it(
		"carousel/next-unseen and carousel/count: go on to the first slide not all in view, and back by as many as fit",
		interactive,
		async () => {
			const view = await ready(three);
			expect(count(view)).toBe("1–3 of 8");
			for (const [button, place] of [
				[next, "4–6 of 8"],
				[next, "6–8 of 8"],
				[previous, "3–5 of 8"],
				[previous, "1–3 of 8"],
			] as const) {
				button(view).click();
				await rests(view, place);
			}
		},
	);

	it(
		"carousel/ends-keep-focus and carousel/stops-at-ends: keep focus on the button at both ends, by clicks and by Enter",
		interactive,
		async () => {
			const view = await ready();
			expect(isOff(previous(view))).toBe(true);
			for (const slide of FIVE.slice(1)) {
				await userEvent.click(next(view));
				await expect.poll(() => count(view)).toBe(slide);
				expect(document.activeElement).toBe(next(view));
			}
			await expect.poll(() => isOff(next(view))).toBe(true);
			await userEvent.keyboard("{Enter}");
			await rests(view, "5 of 5");
			expect(document.activeElement).toBe(next(view));
			previous(view).focus();
			for (const slide of FIVE.slice(0, 4).reverse()) {
				await userEvent.keyboard("{Enter}");
				await expect.poll(() => count(view)).toBe(slide);
				expect(document.activeElement).toBe(previous(view));
			}
			await expect.poll(() => isOff(previous(view))).toBe(true);
			await userEvent.keyboard("{Enter}");
			await rests(view, "1 of 5");
			expect(document.activeElement).toBe(previous(view));
			expect(previous(view).hasAttribute("disabled")).toBe(false);
		},
	);

	it(
		"carousel/quick-presses and carousel/announces-moves: count each press, and say the last place once",
		interactive,
		async () => {
			const view = await ready();
			next(view).click();
			next(view).click();
			next(view).click();
			await rests(view, "4 of 5");
			await expect.poll(heard, ARRIVES).toEqual(["Garden, 4 of 5"]);
			await expect.poll(() => value(view), ARRIVES).toBe("s4");
			await pause(RESTED);
			expect(heard()).toEqual(["Garden, 4 of 5"]);
		},
	);

	it(
		"carousel/quick-presses: turn back at either end, at once and while the list moves",
		interactive,
		async () => {
			const view = await ready();
			for (const wait of [0, 40, 120]) {
				next(view).click();
				await pause(wait);
				previous(view).click();
				await rests(view, "1 of 5");
			}
			list(view).focus();
			await userEvent.keyboard("{End}");
			await rests(view, "5 of 5");
			for (const wait of [0, 40, 120]) {
				previous(view).click();
				await pause(wait);
				next(view).click();
				await rests(view, "5 of 5");
			}
		},
	);

	it(
		"carousel/quick-presses: count from where people swiped to, and not from the press before",
		interactive,
		async () => {
			const view = await ready();
			next(view).click();
			await pause(30);
			swipe(view, 4);
			await rests(view, "4 of 5");
			expect(heard()).toEqual([]);
			next(view).click();
			await rests(view, "5 of 5");
		},
	);

	it(
		"carousel/arrow-keys: move one slide, and Home and End go to the ends",
		interactive,
		async () => {
			const view = await ready(three);
			list(view).focus();
			for (const [key, place] of [
				["{ArrowRight}", "2–4 of 8"],
				["{ArrowRight}", "3–5 of 8"],
				["{ArrowLeft}", "2–4 of 8"],
				["{End}", "6–8 of 8"],
				["{ArrowRight}", "6–8 of 8"],
				["{ArrowLeft}", "5–7 of 8"],
				["{Home}", "1–3 of 8"],
				["{ArrowLeft}", "1–3 of 8"],
			] as const) {
				await userEvent.keyboard(key);
				await rests(view, place);
			}
		},
	);

	it(
		"carousel/arrow-keys and carousel/stops-at-ends: reach every slide, and stop at both ends with one in view",
		interactive,
		async () => {
			const view = await ready();
			list(view).focus();
			await userEvent.keyboard("{ArrowLeft}");
			await rests(view, "1 of 5");
			for (const slide of FIVE.slice(1)) {
				await userEvent.keyboard("{ArrowRight}");
				await expect.poll(() => count(view)).toBe(slide);
			}
			await pause(RESTED);
			await userEvent.keyboard("{ArrowRight}");
			await rests(view, "5 of 5");
		},
	);

	it(
		"carousel/modifier-keys: leave a key with a modifier, or inside a slide, to the browser",
		interactive,
		async () => {
			const view = await ready();
			const taken = (target: HTMLElement, init: KeyboardEventInit) =>
				!target.dispatchEvent(
					new KeyboardEvent("keydown", {
						key: "ArrowRight",
						bubbles: true,
						cancelable: true,
						...init,
					}),
				);
			for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
				expect(taken(list(view), { [modifier]: true })).toBe(false);
			}
			expect(taken(inSlide(view, 0), {})).toBe(false);
			await rests(view, "1 of 5");
			expect(taken(list(view), {})).toBe(true);
		},
	);

	it(
		"carousel/focus-in-view: brings in the whole slide that Tab and Shift+Tab reach, and says nothing",
		interactive,
		async () => {
			const view = await ready();
			list(view).focus();
			for (let slide = 1; slide <= 5; slide++) {
				await userEvent.keyboard("{Tab}");
				expect(document.activeElement).toBe(inSlide(view, slide - 1));
				await expect.poll(() => seen(view), ARRIVES).toBe(String(slide));
			}
			await pause(RESTED);
			for (let slide = 4; slide >= 1; slide--) {
				await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
				expect(document.activeElement).toBe(inSlide(view, slide - 1));
				await expect.poll(() => seen(view), ARRIVES).toBe(String(slide));
			}
			await pause(RESTED);
			expect(heard()).toEqual([]);
		},
	);

	it(
		"carousel/press-stays-put: never moves a cut-off slide people press in, on a link or a text field",
		interactive,
		async () => {
			for (const kind of ["link", "field"]) {
				const view = await ready({ kind });
				const target = inSlide(view, 1);
				let clicked = false;
				target.addEventListener("click", (event) => {
					clicked = true;
					event.preventDefault();
				});
				await userEvent.click(target, { position: { x: 4, y: 6 } });
				await pause(RESTED);
				expect(clicked).toBe(true);
				expect(document.activeElement).toBe(target);
				expect(count(view)).toBe("1 of 5");
				expect(list(view).scrollLeft).toBe(0);
				// The next key is the keyboard's again.
				await userEvent.keyboard("{Tab}");
				await rests(view, "3 of 5");
				await view.unmount();
			}
		},
	);

	it(
		"carousel/never-moves-alone: stays on its slide for 10 seconds",
		{ ...interactive, timeout: 20_000 },
		async () => {
			const view = await ready();
			let scrolls = 0;
			list(view).addEventListener("scroll", () => {
				scrolls += 1;
			});
			await pause(10_000);
			expect(scrolls).toBe(0);
			expect(count(view)).toBe("1 of 5");
			expect(changes(view)).toBe("");
		},
	);

	it(
		"carousel/never-moves-alone: stays where people swiped to when they come back to the window",
		interactive,
		async () => {
			const view = await ready();
			list(view).focus();
			await userEvent.keyboard("{Tab}");
			const link = inSlide(view, 0);
			expect(document.activeElement).toBe(link);
			// The window loses focus, and the link still has it.
			link.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
			swipe(view, 3);
			await rests(view, "3 of 5");
			await userEvent.keyboard("{Shift}");
			link.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
			await rests(view, "3 of 5");
		},
	);

	it(
		"carousel/reduced-motion: slides smoothly, and goes at once with reduced motion",
		interactive,
		async () => {
			const view = await ready();
			const scrolled = vi.spyOn(list(view), "scrollTo");
			next(view).click();
			await rests(view, "2 of 5");
			expect(scrolled).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: "smooth" }));
			await reduceMotion(true);
			next(view).click();
			expect(scrolled).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: "instant" }));
			expect(seen(view)).toBe("3");
		},
	);

	it(
		"carousel/announces-moves: says the label and the place once it stops, or the place alone with several in view",
		interactive,
		async () => {
			const view = await ready();
			await userEvent.click(next(view));
			await expect.poll(heard).toEqual(["Hall, 2 of 5"]);
			list(view).focus();
			await userEvent.keyboard("{End}");
			await expect.poll(heard).toEqual(["Hall, 2 of 5", "Attic, 5 of 5"]);
			await view.unmount();
			const several = await ready(three);
			await userEvent.click(next(several));
			await expect.poll(() => heard().at(-1)).toBe("4–6 of 8");
		},
	);

	it(
		"carousel/silent-otherwise: says nothing after a swipe, a resize or a key with nowhere to go",
		interactive,
		async () => {
			const view = await ready();
			list(view).focus();
			await userEvent.keyboard("{Home}");
			swipe(view, 3);
			await rests(view, "3 of 5");
			expect(value(view)).toBe("s3");
			rootOf(view).style.width = "260px";
			await rests(view, "3 of 5");
			expect(heard()).toEqual([]);
		},
	);

	it(
		"carousel/find-in-page: finds text in the last slide, and keeps the slide it brings in",
		interactive,
		async () => {
			const view = await ready();
			expect(window.find("Attic")).toBe(true);
			const found = inSlide(view, 4);
			expect(found.contains(getSelection()?.anchorNode ?? null)).toBe(true);
			// `window.find` only selects a match. The find bar brings it to the middle as well.
			found.scrollIntoView({ block: "center", inline: "center" });
			await rests(view, "5 of 5");
			getSelection()?.removeAllRanges();
		},
	);

	it(
		"carousel/all-fit and carousel/list-focusable: have a tab stop only while the list scrolls",
		interactive,
		async () => {
			const scrolling = await ready();
			expect(list(scrolling).tabIndex).toBe(0);
			await scrolling.unmount();
			const view = await mount(CarouselCase, { props: { look: "case-three", total: 2 } });
			await expect.poll(() => list(view).hasAttribute("tabindex")).toBe(false);
			expect(part(view, "controls")).toBeNull();
			await view.unmount();
			const empty = await mount(CarouselCase, { props: { ...one, total: 0 } });
			await expect.poll(() => list(empty).hasAttribute("tabindex")).toBe(false);
			control(empty, "after").click();
			control(empty, "before").click();
			await expect.poll(() => count(empty)).toMatch(/of 2$/);
		},
	);

	it(
		"carousel/keeps-focus: keeps the button until focus leaves, once every slide fits",
		interactive,
		async () => {
			const view = await ready();
			await userEvent.click(next(view));
			await rests(view, "2 of 5");
			control(view, "wide").click();
			await pause(RESTED);
			expect(document.activeElement).toBe(next(view));
			expect(isOff(next(view))).toBe(true);
			control(view, "end").focus();
			await expect.poll(() => part(view, "controls")).toBeNull();
			expect(list(view).hasAttribute("tabindex")).toBe(false);
		},
	);

	it(
		"carousel/language: takes its words from labels and its numbers from locale",
		interactive,
		async () => {
			const view = await ready({ persian: true, dir: "rtl" });
			expect(count(view)).toBe("۱ از ۵");
			expect(next(view).getAttribute("aria-label")).toBe("بعدی");
			expect(list(view).getAttribute("aria-label")).toBe("اسلایدها");
			await userEvent.click(next(view));
			await expect.poll(heard).toEqual(["Hall، ۲ از ۵"]);
		},
	);

	it(
		"carousel/follows-direction and carousel/fits-screen: go on to the next slide at 320px, in both directions",
		interactive,
		async () => {
			await page.viewport(PHONE, 800);
			await expect.poll(() => window.innerWidth).toBe(PHONE);
			for (const dir of ["ltr", "rtl"] as const) {
				const view = await mount(CarouselCase, { props: { dir } });
				view.container.style.width = "auto";
				view.container.style.display = "block";
				await expect.poll(() => count(view)).toBe("1 of 5");
				expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(PHONE);
				for (const slide of slides(view)) {
					expect(slide.getBoundingClientRect().width).toBeLessThanOrEqual(PHONE);
				}
				const [one, two] = slides(view).map((slide) => slide.getBoundingClientRect().left);
				expect(two! > one!).toBe(dir === "ltr");
				expect(getComputedStyle(next(view).querySelector("svg")!).scale).toBe(
					dir === "ltr" ? "none" : "-1 1",
				);
				await userEvent.click(next(view));
				await rests(view, "2 of 5");
				expect(first(view)).toBe("Hall");
				list(view).focus();
				await userEvent.keyboard(dir === "ltr" ? "{ArrowRight}" : "{ArrowLeft}");
				await rests(view, "3 of 5");
				await view.unmount();
			}
			await page.viewport(1024, 768);
		},
	);

	it("carousel/shows-more, carousel/slide-width and carousel/focus-not-clipped: shows the next slide's edge, by one variable", async () => {
		const view = await mount(CarouselCase, { props: one });
		const box = list(view).getBoundingClientRect();
		const edge = slides(view)[1]!.getBoundingClientRect().left;
		expect(edge).toBeLessThan(box.right - 8);
		// A ring is 2px wide and 2px out, and a slide starts that far inside the list.
		expect(slides(view)[0]!.getBoundingClientRect().left - box.left).toBeGreaterThanOrEqual(4);
		rootOf(view).style.setProperty("--carousel--slide--width", "100%");
		expect(slides(view)[1]!.getBoundingClientRect().left).toBeGreaterThan(box.right - 8);
	});

	it(
		"carousel/target-size and carousel/ends-look: has buttons of 24px or more, dashed at an end",
		interactive,
		async () => {
			for (const size of ["sm", "md", "lg"]) {
				const view = await ready({ size });
				const { width, height } = next(view).getBoundingClientRect();
				expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
				expect(getComputedStyle(previous(view)).borderStyle).toBe("dashed");
				expect(getComputedStyle(next(view)).borderStyle).toBe("solid");
				await view.unmount();
			}
		},
	);

	it(
		"carousel/stable-size: keeps the slides in place as the buttons come and the count changes",
		interactive,
		async () => {
			const view = await ready();
			const top = () => list(view).getBoundingClientRect().top;
			const heading = () => part(view, "heading").getBoundingClientRect().width;
			const after = [top(), heading()];
			const controls = part(view, "controls");
			controls.style.display = "none";
			expect([top(), heading()]).toEqual(after);
		},
	);

	it(
		"carousel/resizable: keeps the heading readable on a phone with text at 200%",
		interactive,
		async () => {
			document.documentElement.style.fontSize = "200%";
			try {
				const view = await ready();
				rootOf(view).style.width = "256px";
				expect(part(view, "heading").getBoundingClientRect().width).toBeGreaterThanOrEqual(80);
				expect(rootOf(view).scrollWidth).toBeLessThanOrEqual(256);
			} finally {
				document.documentElement.style.fontSize = "";
			}
		},
	);

	it(
		"carousel/focus-in-view: brings in the whole slide when focus moves on before the list has stopped",
		{ requires: ["interactivity"], timeout: 30_000 },
		async () => {
			const rests: Array<string> = [];
			for (const wait of [20, 50, 80, 110]) {
				const view = await mount(CarouselCase, { props: { look: "case-one" } });
				await expect.poll(() => count(view)).toBeTruthy();
				inSlide(view, 0).focus();
				await userEvent.keyboard("{Tab}");
				await pause(wait);
				await userEvent.keyboard("{Tab}");
				expect(document.activeElement).toBe(inSlide(view, 2));
				await pause(2 * RESTED);
				rests.push(`${wait}: ${seen(view) || `none, at ${Math.round(list(view).scrollLeft)}`}`);
				await view.unmount();
			}
			expect(rests).toEqual(["20: 3", "50: 3", "80: 3", "110: 3"]);
			expect(heard()).toEqual([]);
		},
	);

	it(
		"carousel/focus-in-view: brings in the whole slide when focus moves while a press is on its way",
		{ requires: ["interactivity"], timeout: 30_000 },
		async () => {
			const rests: Array<string> = [];
			for (const wait of [20, 50, 80, 110]) {
				const view = await mount(CarouselCase, { props: { look: "case-one" } });
				await expect.poll(() => count(view)).toBeTruthy();
				part(view, "next").click();
				await pause(wait);
				inSlide(view, 1).focus();
				await pause(2 * RESTED);
				rests.push(`${wait}: ${seen(view) || `none, at ${Math.round(list(view).scrollLeft)}`}`);
				await view.unmount();
			}
			expect(rests).toEqual(["20: 2", "50: 2", "80: 2", "110: 2"]);
			expect(heard()).toEqual(Array.from({ length: 4 }, () => "Hall, 2 of 5"));
		},
	);

	it(
		"carousel/focus-in-view: goes on once, and then leaves a list that can't rest at the slide's start",
		{ requires: ["interactivity"], timeout: 30_000 },
		async () => {
			const view = await ready(three);
			for (const slide of slides(view)) {
				slide.style.scrollSnapAlign = "center";
			}
			await pause(RESTED);
			const scrolls = vi.spyOn(list(view), "scrollTo");
			inSlide(view, 4).focus({ preventScroll: true });
			await pause(4 * RESTED);
			expect(scrolls).toHaveBeenCalledTimes(2);
		},
	);

	it(
		"carousel/never-moves-alone: leaves the list where people wheel it while focus is bringing a slide in",
		{ requires: ["interactivity"], timeout: 30_000 },
		async () => {
			const view = await mount(CarouselCase, { props: { look: "case-one" } });
			await expect.poll(() => count(view)).toBeTruthy();
			inSlide(view, 0).focus();
			await userEvent.keyboard("{Tab}");
			await pause(60);
			await userEvent.wheel(list(view), { delta: { x: -600 } });
			await pause(2 * RESTED);
			expect(seen(view)).toBe("1");
		},
	);

	it(
		"carousel/announces-moves: says a press once when people scroll the page meanwhile",
		{ requires: ["interactivity"], timeout: 30_000 },
		async () => {
			const view = await mount(CarouselCase, { props: { look: "case-one" } });
			await expect.poll(() => count(view)).toBeTruthy();
			part(view, "next").click();
			await pause(100);
			await userEvent.wheel(list(view), { delta: { y: 40 } });
			await pause(2 * RESTED);
			expect([seen(view), ...heard()]).toEqual(["2", "Hall, 2 of 5"]);
		},
	);

	it(
		"carousel/quick-presses: counts a second press when people scroll the page meanwhile",
		{ requires: ["interactivity"], timeout: 30_000 },
		async () => {
			const view = await mount(CarouselCase, { props: { look: "case-one" } });
			await expect.poll(() => count(view), ARRIVES).toBeTruthy();
			part(view, "next").click();
			await pause(30);
			await userEvent.wheel(list(view), { delta: { y: 40 } });
			part(view, "next").click();
			await rests(view, "3 of 5");
			expect(seen(view)).toBe("3");
		},
	);

	it(
		"carousel/quick-presses: says no slide on the way on a page that draws slowly",
		{ requires: ["interactivity"], timeout: 30_000 },
		async () => {
			const view = await ready();
			slowly();
			for (const wait of [40, 120]) {
				next(view).click();
				await pause(wait);
				previous(view).click();
				await rests(view, "1 of 5");
			}
			expect(heard()).toEqual([]);
			expect(changes(view)).toBe("");
		},
	);

	it(
		"carousel/quick-presses: ends a press only once the page has drawn the list at rest for two frames",
		{ requires: ["interactivity"], timeout: 30_000 },
		async () => {
			const view = await ready();
			const draw = holdFrames();
			const reported = async () => {
				await pause(50);
				return [changes(view), ...heard()];
			};
			next(view).click();
			await expect.poll(() => seen(view), ARRIVES).toBe("2");
			await pause(RESTED);
			expect(await reported()).toEqual([""]);
			draw();
			expect(await reported()).toEqual([""]);
			// The list moves again, so the frame before doesn't count.
			list(view).dispatchEvent(new Event("scroll"));
			draw();
			expect(await reported()).toEqual([""]);
			await expect
				.poll(() => {
					draw();
					return value(view);
				}, ARRIVES)
				.toBe("s2");
			await expect.poll(heard, ARRIVES).toEqual(["Hall, 2 of 5"]);
		},
	);

	it(
		"carousel/quick-presses: says nothing of a press once people wheel the list sideways",
		{ requires: ["interactivity"], timeout: 30_000 },
		async () => {
			for (const wheel of [{ deltaX: 40 }, { deltaY: 40, shiftKey: true }]) {
				const view = await ready();
				next(view).click();
				list(view).dispatchEvent(new WheelEvent("wheel", wheel));
				await rests(view, "2 of 5");
				await expect.poll(() => value(view), ARRIVES).toBe("s2");
				await pause(RESTED);
				expect(heard()).toEqual([]);
				await view.unmount();
			}
		},
	);

	it(
		"carousel/quick-presses: goes on to the slide when scrolling the page stops the press",
		{ requires: ["interactivity"], timeout: 60_000 },
		async () => {
			const said: Array<string> = [];
			for (const wait of [0, 15, 30, 45]) {
				const view = await ready();
				next(view).click();
				await pause(wait);
				await userEvent.wheel(list(view), { delta: { y: 40 } });
				await rests(view, "2 of 5");
				said.push("Hall, 2 of 5");
				await expect.poll(heard, ARRIVES).toEqual(said);
				await view.unmount();
			}
		},
	);

	it(
		"carousel/quick-presses: goes on to the slide when people keep scrolling the page after the press",
		{ requires: ["interactivity"], timeout: 30_000 },
		async () => {
			const view = await ready();
			const element = list(view);
			const scrollTo = element.scrollTo.bind(element) as (options: ScrollToOptions) => void;
			const stops = 3;
			let stopped = 0;
			const scrolls = vi.spyOn(element, "scrollTo").mockImplementation(((
				options: ScrollToOptions,
			) => {
				scrollTo(options);
				if (stopped === stops) {
					return;
				}
				stopped++;
				// The wheel comes with the stop, since a busy page can hold a real one up until the press is over.
				// Both wait for the Carousel to finish starting the scroll, or it would miss the wheel.
				queueMicrotask(() => {
					scrollTo({ left: element.scrollLeft, behavior: "instant" });
					element.dispatchEvent(new WheelEvent("wheel", { deltaY: 40 }));
				});
			}) as typeof element.scrollTo);
			next(view).click();
			await expect.poll(() => scrolls.mock.calls.length, COMES_TO_REST).toBe(stops + 1);
			await rests(view, "2 of 5");
			await expect.poll(heard, ARRIVES).toEqual(["Hall, 2 of 5"]);
		},
	);
});
