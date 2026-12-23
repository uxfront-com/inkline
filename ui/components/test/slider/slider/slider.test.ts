import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { page } from "vitest/browser";

import { at, drag, emulate, press } from "../pointer";
import SliderCase from "./SliderCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipe lays the inputs over the track. Spec files share a
// page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
	await page.viewport(1280, 800);
});
afterAll(() => sheet?.remove());
afterEach(async () => {
	await emulate();
});

const thumb = (view: View, name: string) =>
	view.getByRole("slider", { name }).element() as HTMLInputElement;
const rootOf = (view: View, name: string) => thumb(view, name).parentElement!;
const drawnThumb = (view: View, name: string) =>
	[...rootOf(view, name).querySelectorAll<HTMLElement>('[data-slot="thumb"]')].at(
		name === "Lowest price" ? 0 : -1,
	)!;
const status = (view: View) => view.getByRole("status").element().textContent?.trim();
const submitted = (view: View) =>
	[...new FormData(thumb(view, "Volume").form!)]
		.map(([name, value]) => `${name}=${value as string}`)
		.join("&");
/** Where something sits in its slider, from 0 to 1, by its middle. */
const across = (part: Element, root: Element, axis: "x" | "y" = "x") => {
	const [inner, outer] = [part.getBoundingClientRect(), root.getBoundingClientRect()];
	return axis === "x"
		? (inner.left + inner.width / 2 - outer.left) / outer.width
		: (inner.top + inner.height / 2 - outer.top) / outer.height;
};

describeTargets("slider/slider", () => {
	it("slider/native-element renders a native range input for each thumb, and passes axe", async () => {
		const view = await mountScenario(SliderCase, "default");
		await view.expectParity("default");
		const inputs = view.getByRole("slider").elements();
		expect(inputs).toHaveLength(4);
		for (const input of inputs) {
			expect(input.matches('input[type="range"]')).toBe(true);
		}
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("slider/first-render shows 150 of 100 to 200, and an unbound one its min", async () => {
		const view = await mountScenario(SliderCase, "default");
		expect(thumb(view, "Volume").value).toBe("150");
		expect(across(drawnThumb(view, "Volume"), rootOf(view, "Volume"))).toBeCloseTo(0.5, 2);
		expect(thumb(view, "Lowest price").value).toBe("20");
		expect(thumb(view, "Highest price").value).toBe("80");
		expect(thumb(view, "Unbound").value).toBe("0");
	});

	it("slider/thumb-names names each thumb of a range, and the pair", async () => {
		const view = await mountScenario(SliderCase, "default");
		const group = view.getByRole("group", { name: "Price" });
		expect(group.getByRole("slider", { name: "Lowest price" }).elements()).toHaveLength(1);
		expect(group.getByRole("slider", { name: "Highest price" }).elements()).toHaveLength(1);
	});

	it("slider/value-text says the page's words, or else the number", async () => {
		const view = await mountScenario(SliderCase, "default");
		expect(thumb(view, "Volume").getAttribute("aria-valuetext")).toBe("150 dB");
		expect(thumb(view, "Lowest price").getAttribute("aria-valuetext")).toBe("20");
	});

	it("slider/native-bounds sets min and max, and no ARIA in their place", async () => {
		const view = await mountScenario(SliderCase, "default");
		const volume = thumb(view, "Volume");
		expect([volume.min, volume.max]).toEqual(["100", "200"]);
		for (const input of view.getByRole("slider").elements()) {
			expect(input.hasAttribute("aria-valuemin")).toBe(false);
			expect(input.hasAttribute("aria-valuemax")).toBe(false);
		}
	});

	it("slider/decorative-parts hides the track, the thumbs and the marks", async () => {
		const view = await mountScenario(SliderCase, "default");
		const parts = rootOf(view, "Lowest price").querySelectorAll(":scope > span");
		expect([...parts].map((part) => (part as HTMLElement).dataset["slot"])).toEqual([
			"track",
			"thumb",
			"thumb",
			"marks",
		]);
		for (const part of parts) {
			expect(part.getAttribute("aria-hidden")).toBe("true");
		}
	});

	it(
		"slider/single-press sets a value, and moves the nearer end of a range",
		interactive,
		async () => {
			const view = await mountScenario(SliderCase, "default");
			await press(at(thumb(view, "Volume"), 0.25));
			await expect.poll(() => status(view)).toMatch(/^123, 20 to 80, 1 saved/);
			await press(at(thumb(view, "Lowest price"), 0.35));
			await press(at(thumb(view, "Lowest price"), 0.65));
			await expect.poll(() => status(view)).toBe("123, 34 to 66, 3 saved: 66 34 66");
		},
	);

	it("slider/single-press follows the direction and the axis", interactive, async () => {
		const rtl = await mountScenario(SliderCase, "rtl");
		// Each save makes the `<output>` wider, which moves the form, so the next press waits for it.
		await press(at(thumb(rtl, "Volume"), 0.25));
		await expect.poll(() => status(rtl)).toContain("1 saved");
		await press(at(thumb(rtl, "Lowest price"), 0.65));
		await expect.poll(() => status(rtl)).toContain("2 saved");
		await press(at(thumb(rtl, "Lowest price"), 0.35));
		await expect.poll(() => status(rtl)).toMatch(/^177, 34 to 66/);
		await rtl.unmount();
		const vertical = await mountScenario(SliderCase, "vertical");
		const volume = thumb(vertical, "Volume");
		await press(at(volume, 0.5, 0.25));
		await expect.poll(() => Number(volume.value)).toBeGreaterThan(170);
		await press(at(thumb(vertical, "Lowest price"), 0.5, 0.35));
		await press(at(thumb(vertical, "Lowest price"), 0.5, 0.6));
		await expect.poll(() => Number(thumb(vertical, "Lowest price").value)).toBeGreaterThan(25);
		expect(Number(thumb(vertical, "Highest price").value)).toBeLessThan(75);
	});

	const KEYS = [
		["ArrowRight", 1],
		["ArrowLeft", -1],
		["ArrowUp", 1],
		["ArrowDown", -1],
		["PageUp", 10],
		["PageDown", -10],
		["End", 50],
		["Home", -50],
	] as const;
	for (const scenario of ["default", "rtl", "vertical"]) {
		it(`slider/keyboard takes every key (${scenario})`, interactive, async () => {
			const mirrored = scenario === "rtl" ? -1 : 1;
			for (const [key, change] of KEYS) {
				const view = await mountScenario(SliderCase, scenario);
				const sideways = key === "ArrowRight" || key === "ArrowLeft";
				thumb(view, "Volume").focus();
				await view.user.keyboard(`{${key}}`);
				await view.expectParity(`${scenario}-${key.toLowerCase()}`);
				const expected = 150 + change * (sideways ? mirrored : 1);
				await expect
					.poll(() => status(view))
					.toBe(
						`${String(expected)}, 20 to 80, 1 saved: ${[expected, expected, expected].join(" ")}`,
					);
				await view.unmount();
			}
		});
	}

	it(
		"slider/keyboard moves each end of a range, and stops it at the gap",
		interactive,
		async () => {
			const view = await mountScenario(SliderCase, "default");
			thumb(view, "Lowest price").focus();
			await view.user.keyboard("{ArrowRight}");
			await view.expectParity("lowest-right");
			await expect.poll(() => status(view)).toBe("150, 21 to 80, 1 saved: 80 21 80");
			await view.user.keyboard("{End}");
			await view.expectParity("lowest-end");
			await expect.poll(() => status(view)).toBe("150, 70 to 80, 2 saved: 80 70 80");
			expect(thumb(view, "Lowest price").value).toBe("70");
			// Held against the other thumb, nothing changes, so there's nothing to save.
			await view.user.keyboard("{ArrowRight}");
			await view.expectParity("lowest-held");
			await expect.poll(() => status(view)).toBe("150, 70 to 80, 2 saved: 80 70 80");
			expect(thumb(view, "Lowest price").value).toBe("70");
		},
	);

	it("slider/vertical grows from the bottom up, and says it's vertical", async () => {
		const view = await mountScenario(SliderCase, "vertical");
		await view.expectParity("vertical");
		const low = thumb(view, "Lowest price");
		expect(low.getAttribute("aria-orientation")).toBe("vertical");
		const root = rootOf(view, "Lowest price");
		expect(across(drawnThumb(view, "Lowest price"), root, "y")).toBeGreaterThan(0.7);
		expect(across(drawnThumb(view, "Highest price"), root, "y")).toBeLessThan(0.3);
	});

	it("slider/mirrors-in-rtl puts the lowest end on the right", async () => {
		const view = await mountScenario(SliderCase, "rtl");
		const root = rootOf(view, "Lowest price");
		expect(across(drawnThumb(view, "Lowest price"), root)).toBeCloseTo(0.776, 2);
		expect(across(drawnThumb(view, "Highest price"), root)).toBeCloseTo(0.224, 2);
		const [first] = root.querySelectorAll('[data-slot="mark"]');
		expect(across(first!, root)).toBeGreaterThan(0.9);
	});

	it(
		"slider/drag goes on past the track, and slider/commit fires once at its end",
		interactive,
		async () => {
			const view = await mountScenario(SliderCase, "default");
			const volume = thumb(view, "Volume");
			const seen: Array<string> = [];
			volume.addEventListener("input", () => seen.push(volume.value));
			await drag(
				at(volume, 0.5),
				at(volume, 0.55),
				at(volume, 0.6),
				at(volume, 0.7, 6),
				at(volume, 0.776, 6),
			);
			await expect.poll(() => status(view)).toBe("180, 20 to 80, 1 saved: 180 180 180");
			expect(seen.length).toBeGreaterThan(2);
		},
	);

	it(
		"slider/commit fires once for a drag that ends against the other thumb",
		interactive,
		async () => {
			const view = await mountScenario(SliderCase, "default");
			const low = thumb(view, "Lowest price");
			await drag(at(low, 0.224), at(low, 0.4), at(low, 0.6), at(low, 0.8), at(low, 0.95));
			await expect.poll(() => status(view)).toBe("150, 70 to 80, 1 saved: 80 70 80");
			// The native `change` and the one fired in its place would both be here by now.
			await new Promise((resolve) => {
				setTimeout(resolve, 50);
			});
			expect(status(view)).toBe("150, 70 to 80, 1 saved: 80 70 80");
		},
	);

	for (const [scenario, spot] of [
		["together", 50],
		["together-low", 0],
		["together-high", 100],
	] as const) {
		it(`slider/thumbs-come-apart either way (${scenario})`, interactive, async () => {
			const share = (value: number) => (12 + (value / 100) * 276) / 300;
			for (const to of [30, 70]) {
				const view = await mountScenario(SliderCase, scenario);
				const low = thumb(view, "Lowest price");
				// Each side of the pair is one thumb's, so a press just left of the middle takes the lowest.
				const from = share(spot) + (to < spot ? -0.02 : 0.02);
				await drag(at(low, from), at(low, (from + share(to)) / 2), at(low, share(to)));
				const [first, last] = [Math.min(spot, to), Math.max(spot, to)];
				await expect
					.poll(() => status(view))
					.toMatch(new RegExp(`^150, ${String(first)} to ${String(last)}, 1 saved`));
				await view.unmount();
			}
		});
	}

	it("slider/disabled can't be focused, changed or sent", async () => {
		const view = await mountScenario(SliderCase, "disabled");
		await view.expectParity("disabled");
		for (const input of view.getByRole("slider").elements()) {
			expect((input as HTMLInputElement).disabled).toBe(true);
			(input as HTMLInputElement).focus();
			expect(document.activeElement).not.toBe(input);
		}
		expect(submitted(view)).toBe("");
		await press(at(thumb(view, "Volume"), 0.25));
		expect(status(view)).toBe("150, 20 to 80, 0 saved:");
		expect(thumb(view, "Volume").value).toBe("150");
	});

	it("slider/invalid-state marks each thumb, and slider/described links the error", async () => {
		const view = await mountScenario(SliderCase, "invalid");
		await view.expectParity("invalid");
		expect(thumb(view, "Volume").getAttribute("aria-describedby")).toBe("volume-error");
		for (const name of ["Volume", "Lowest price", "Highest price"]) {
			expect(thumb(view, name).getAttribute("aria-invalid")).toBe("true");
		}
		const color = getComputedStyle(drawnThumb(view, "Lowest price")).backgroundColor;
		expect(getComputedStyle(drawnThumb(view, "Volume")).backgroundColor).toBe(color);
		await view.unmount();
		const valid = await mountScenario(SliderCase, "default");
		expect(thumb(valid, "Volume").hasAttribute("aria-invalid")).toBe(false);
	});

	for (const scenario of ["xs", "sm", "default", "lg", "xl"]) {
		it(
			`slider/target-size takes a press 11px from the thumb's center (${scenario})`,
			interactive,
			async () => {
				const view = await mountScenario(SliderCase, scenario);
				for (const name of ["Volume", "Lowest price", "Highest price"]) {
					const input = thumb(view, name);
					expect(input.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
					const box = drawnThumb(view, name).getBoundingClientRect();
					const center = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
					for (const [x, y] of [
						[-11, 0],
						[11, 0],
						[0, -11],
						[0, 11],
					] as const) {
						// On the thumb, a press holds the value. Beside it, the value would jump there.
						await press({ x: center.x + x, y: center.y + y });
						expect(document.activeElement).toBe(input);
					}
				}
				expect(status(view)).toBe("150, 20 to 80, 0 saved:");
			},
		);
	}

	it(
		"slider/form-control sends one value, or both under one name, and resets",
		interactive,
		async () => {
			const view = await mountScenario(SliderCase, "default");
			expect(submitted(view)).toBe("volume=150&price=20&price=80&unbound=0");
			await press(at(thumb(view, "Volume"), 0.25));
			await press(at(thumb(view, "Lowest price"), 0.35));
			await press(at(thumb(view, "Unbound"), 0.5));
			await expect.poll(() => submitted(view)).toBe("volume=123&price=34&price=80&unbound=50");
			await view.user.click(view.getByRole("button", { name: "Reset" }));
			await view.expectParity("reset");
			await expect.poll(() => submitted(view)).toBe("volume=150&price=20&price=80&unbound=0");
			// Back to the first values, which is no change of anyone's to save.
			await expect.poll(() => status(view)).toMatch(/^150, 20 to 80, 2 saved/);
		},
	);

	it("slider/controllable follows its parent, and saves nothing for it", interactive, async () => {
		const view = await mountScenario(SliderCase, "default");
		await view.user.click(view.getByRole("button", { name: "Parent" }));
		await view.expectParity("parent");
		await expect.poll(() => thumb(view, "Volume").value).toBe("140");
		expect(thumb(view, "Lowest price").value).toBe("30");
		expect(thumb(view, "Highest price").value).toBe("40");
		expect(status(view)).toBe("140, 30 to 40, 0 saved:");
		// The next change is compared with the parent's values, so going back to 150 is one.
		thumb(view, "Volume").focus();
		await view.user.keyboard("{PageUp}");
		await view.expectParity("parent-up");
		await expect.poll(() => status(view)).toBe("150, 30 to 40, 1 saved: 150 150 150");
	});

	it("slider/data-attributes mirrors its options on the root, and names its parts", async () => {
		const view = await mountScenario(SliderCase, "default");
		const root = rootOf(view, "Lowest price");
		expect(Object.fromEntries(Object.entries(root.dataset))).toMatchObject({
			range: "",
			orientation: "horizontal",
			size: "md",
			color: "success",
		});
		expect(root.dataset["disabled"]).toBeUndefined();
		await view.unmount();
		const off = await mountScenario(SliderCase, "disabled");
		expect(rootOf(off, "Lowest price").dataset["disabled"]).toBe("");
	});

	it("slider/focus-visible rings the thumb that has focus", interactive, async () => {
		const view = await mountScenario(SliderCase, "default");
		await view.user.keyboard("{Tab}{Tab}");
		await view.expectParity("tabbed");
		expect(document.activeElement).toBe(thumb(view, "Lowest price"));
		const outline = (name: string) => {
			const { outlineStyle, outlineWidth } = getComputedStyle(drawnThumb(view, name));
			return `${outlineStyle} ${outlineWidth}`;
		};
		expect(outline("Lowest price")).toBe("solid 2px");
		expect(outline("Highest price")).not.toContain("solid");
	});

	it("slider/reduced-motion moves the thumb with no transition", async () => {
		await emulate({ name: "prefers-reduced-motion", value: "reduce" });
		const view = await mountScenario(SliderCase, "default");
		expect(getComputedStyle(drawnThumb(view, "Volume")).transitionProperty).toBe("none");
	});

	it("slider/forced-colors gives the track, the fill and the thumb system colors", async () => {
		await emulate({ name: "forced-colors", value: "active" });
		const view = await mountScenario(SliderCase, "default");
		const root = rootOf(view, "Volume");
		const style = (slot: string) => getComputedStyle(root.querySelector(`[data-slot="${slot}"]`)!);
		expect(style("track").outlineStyle).toBe("solid");
		const probe = document.createElement("i");
		probe.style.cssText = "forced-color-adjust: none; background: Highlight; color: ButtonText";
		root.append(probe);
		expect(style("fill").backgroundColor).toBe(getComputedStyle(probe).backgroundColor);
		expect(style("thumb").backgroundColor).toBe(getComputedStyle(probe).color);
		probe.remove();
	});
});
