import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, beforeEach, expect, vi } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";

import FieldGroupSeamsCase from "./FieldGroupSeamsCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles. Spec files share a page, so the stylesheet leaves with the last test.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

/** Resizes the page, and waits until it's laid out at that width. */
async function resize(width: number) {
	await page.viewport(width, 900);
	await vi.waitFor(() => expect(window.innerWidth).toBe(width));
}

/** The parts of Chrome's own protocol these tests use, since the types name none of its methods. */
interface Protocol {
	send(method: "Input.dispatchMouseEvent", params: Record<string, string | number>): Promise<void>;
	send(
		method: "Emulation.setEmulatedMedia",
		params: { features: Array<{ name: string; value: string }> },
	): Promise<void>;
}
const chromium = () => cdp() as Protocol;

const MODES = ["light", "dark", "forced colors"] as const;
/** Shows the page in one of the three. Forced colors come from Chromium's own emulation. */
async function show(mode: (typeof MODES)[number]) {
	document.documentElement.dataset.theme = mode === "dark" ? "dark" : "light";
	const value = mode === "forced colors" ? "active" : "none";
	await chromium().send("Emulation.setEmulatedMedia", {
		features: [{ name: "forced-colors", value }],
	});
	await vi.waitFor(() =>
		expect(matchMedia("(forced-colors: active)").matches).toBe(value === "active"),
	);
}

beforeEach(() => resize(1280));
afterEach(async () => {
	await show("light");
	delete document.documentElement.dataset.theme;
	await resize(1280);
});

const CONTROL = '.input, .textarea, .select, .button, .badge, [data-slot="text"]';
const SIDES = ["Top", "Right", "Bottom", "Left"] as const;
type Side = (typeof SIDES)[number];
const CORNERS = {
	Top: ["borderTopLeftRadius", "borderTopRightRadius"],
	Right: ["borderTopRightRadius", "borderBottomRightRadius"],
	Bottom: ["borderBottomLeftRadius", "borderBottomRightRadius"],
	Left: ["borderTopLeftRadius", "borderBottomLeftRadius"],
} as const;

const groupIn = (root: ParentNode) => root.querySelector<HTMLElement>(".field-group")!;
const groupOf = (view: View, name: string) =>
	groupIn(view.container.querySelector(`[data-case="${name}"]`)!);
const cases = (view: View) =>
	[...view.container.querySelectorAll<HTMLElement>("[data-case]")].map(
		(element) => [element.dataset.case!, groupIn(element)] as const,
	);
/** The controls that join in a group: visible, in no panel of its own and in no other control. */
const joined = (group: HTMLElement) =>
	[...group.querySelectorAll<HTMLElement>(CONTROL)].filter(
		(element) =>
			element.checkVisibility() &&
			element.closest(".field-group") === group &&
			!element.parentElement!.closest(CONTROL) &&
			!group.contains(element.closest("[popover], .tooltip")),
	);
type Property = Extract<
	keyof CSSStyleDeclaration,
	| `${string}${"Width" | "Radius" | "Color" | "Style" | "Shadow" | "Index" | "Grow"}`
	| `margin${string}`
>;
const styleOf = (element: Element, property: Property) => getComputedStyle(element)[property];
const isRound = (element: Element, side: Side) =>
	CORNERS[side].map((corner) => Number.parseFloat(styleOf(element, corner)) > 0);
const borders = (element: Element) =>
	SIDES.map((side) => Number.parseFloat(styleOf(element, `border${side}Width`)));

/** The sides a group starts and ends on, as they show. */
function ends(group: HTMLElement): [start: Side, end: Side] {
	const { flexDirection, direction } = getComputedStyle(group);
	if (flexDirection === "column") {
		return ["Top", "Bottom"];
	}
	return direction === "rtl" ? ["Right", "Left"] : ["Left", "Right"];
}

/** Every seam of a group: square corners and a 1px overlap there, and four borders everywhere. */
function expectSeams(group: HTMLElement, name: string) {
	const controls = joined(group);
	expect(controls.length, name).toBeGreaterThan(1);
	const [start, end] = ends(group);
	for (const [index, control] of controls.entries()) {
		const at = `${name}, control ${index + 1}`;
		const first = index === 0;
		const last = index === controls.length - 1;
		expect(isRound(control, start), `${at}, start`).toEqual([first, first]);
		expect(isRound(control, end), `${at}, end`).toEqual([last, last]);
		expect(borders(control), `${at}, borders`).toEqual([1, 1, 1, 1]);
		if (!first) {
			const box = control.getBoundingClientRect();
			const before = controls[index - 1]!.getBoundingClientRect();
			const overlap = {
				Top: before.bottom - box.top,
				Bottom: box.bottom - before.top,
				Left: before.right - box.left,
				Right: box.right - before.left,
			}[start];
			expect(overlap, `${at}, overlap`).toBeCloseTo(1, 1);
		}
	}
	return controls;
}

/** Which of the group's controls is on top in the pixel that two of them share. */
function onTop(group: HTMLElement, before: HTMLElement, after: HTMLElement) {
	after.scrollIntoView({ block: "center" });
	const [a, b] = [before.getBoundingClientRect(), after.getBoundingClientRect()];
	const x = (Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2;
	const y = (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom)) / 2;
	const column = ends(group)[0] === "Top";
	const hit = document.elementFromPoint(column ? b.left + 6 : x, column ? y : b.top + 6);
	return [before, after].find((control) => control.contains(hit));
}
/** No neighbor covers this control, on either side. */
function expectOnTop(group: HTMLElement, control: HTMLElement, name: string) {
	const controls = joined(group);
	const index = controls.indexOf(control);
	for (const [before, after] of [
		[controls[index - 1], control],
		[control, controls[index + 1]],
	]) {
		if (before && after) {
			expect(onTop(group, before, after), name).toBe(control);
		}
	}
}

type Rgb = [number, number, number];
const luminance = (rgb: Rgb) => {
	const [r, g, b] = rgb.map((value) => {
		const v = value / 255;
		return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
	}) as Rgb;
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: Rgb, b: Rgb) => {
	const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
	return (high! + 0.05) / (low! + 0.05);
};
/** The pixels painted across a seam, from one control into the next, away from their labels. */
async function paintedAcross(group: HTMLElement, before: HTMLElement, after: HTMLElement) {
	const shot = await page.elementLocator(group).screenshot({ save: false });
	const image = new Image();
	image.src = `data:image/png;base64,${shot}`;
	await image.decode();
	const context = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
	context.drawImage(image, 0, 0);
	const box = group.getBoundingClientRect();
	const scale = image.width / box.width;
	const [a, b] = [before.getBoundingClientRect(), after.getBoundingClientRect()];
	const column = ends(group)[0] === "Top";
	return Array.from({ length: 9 }, (_, step): Rgb => {
		const along = (column ? b.top - box.top : Math.max(a.left, b.left) - box.left) - 4 + step + 0.5;
		const across = 6.5;
		const [x, y] = column ? [across, along] : [along, across];
		const [red, green, blue] = context.getImageData(
			Math.floor(x * scale),
			Math.floor(y * scale),
			1,
			1,
		).data;
		return [red!, green!, blue!];
	});
}
/** The strongest line between two fills, against each fill that belongs to an enabled button. */
async function lineBetween(group: HTMLElement, before: HTMLElement, after: HTMLElement) {
	const painted = await paintedAcross(group, before, after);
	const fills = [
		before.matches(":disabled") ? undefined : painted[0]!,
		after.matches(":disabled") ? undefined : painted.at(-1)!,
	].filter((fill) => fill !== undefined);
	return Math.max(
		...painted.slice(1, -1).map((rgb) => Math.min(...fills.map((fill) => contrast(rgb, fill)))),
	);
}

/** Holds the mouse button down over an element, and returns the release. */
async function press(element: HTMLElement) {
	await userEvent.hover(element);
	const frame = window.frameElement?.getBoundingClientRect();
	const scale = frame ? frame.width / window.innerWidth : 1;
	const box = element.getBoundingClientRect();
	const at = {
		x: (frame?.left ?? 0) + (box.left + box.width / 2) * scale,
		y: (frame?.top ?? 0) + (box.top + box.height / 2) * scale,
		button: "left",
		clickCount: 1,
	} as const;
	await chromium().send("Input.dispatchMouseEvent", { type: "mousePressed", ...at });
	await vi.waitFor(() => expect(element.matches(":active")).toBe(true));
	return () => chromium().send("Input.dispatchMouseEvent", { type: "mouseReleased", ...at });
}

const LAYOUTS = ["horizontal", "vertical"].flatMap((orientation) =>
	["ltr", "rtl"].map((dir) => `${orientation}-${dir}`),
);

describeTargets("field-group/field-group-seams", () => {
	it("renders its buttons and names the same on every target", async () => {
		for (const scenario of ["solids", "names"]) {
			const view = await mountScenario(FieldGroupSeamsCase, scenario);
			await view.expectParity(scenario);
			await view.unmount();
		}
	});

	// On Astro, a Select stays the browser's own, and no script marks a menu's button.
	it(
		"renders each scenario the same on every target that runs in the page",
		interactive,
		async () => {
			for (const scenario of ["horizontal-ltr", "others", "direction", "overlays", "narrow"]) {
				const view = await mountScenario(FieldGroupSeamsCase, scenario);
				await view.expectParity(scenario);
				await view.unmount();
			}
		},
	);

	for (const layout of LAYOUTS) {
		it(`field-group/seams: joins each control first, in the middle and last, ${layout}`, async () => {
			const view = await mountScenario(FieldGroupSeamsCase, layout);
			for (const [name, group] of cases(view)) {
				const [start] = ends(group);
				expect(start).toBe(
					layout.startsWith("vertical") ? "Top" : layout.endsWith("rtl") ? "Right" : "Left",
				);
				expect(expectSeams(group, `${name} first`)).toHaveLength(4);
			}
		});

		it(`field-group/focus-on-top: covers no focused control, ${layout}`, async () => {
			const view = await mountScenario(FieldGroupSeamsCase, layout);
			for (const mode of MODES) {
				await show(mode);
				for (const [name, group] of cases(view)) {
					for (const [index, control] of joined(group).entries()) {
						const at = `${mode}, ${name} first, control ${index + 1}`;
						await userEvent.keyboard("{Shift}");
						(control.matches("button")
							? control
							: control.querySelector<HTMLElement>('[data-slot="control"]')!
						).focus();
						expect(styleOf(control, "outlineStyle"), at).toBe("solid");
						expectOnTop(group, control, at);
						// The band under the ring, which forced colors drop.
						if (mode !== "forced colors") {
							expect(styleOf(control, "boxShadow"), at).toContain("0px 0px 0px 6px");
						}
					}
				}
			}
		});

		it(`field-group/error-on-top: shows an error's four borders, ${layout}`, async () => {
			const view = await mountScenario(FieldGroupSeamsCase, `${layout}-invalid`);
			for (const mode of MODES) {
				await show(mode);
				for (const [name, group] of cases(view)) {
					const wrong = joined(group).filter((control) =>
						control.querySelector('[aria-invalid="true"]'),
					);
					expect(wrong).toHaveLength(2);
					for (const control of wrong) {
						const at = `${mode}, ${name} first`;
						expect(borders(control), at).toEqual([1, 1, 1, 1]);
						expect(new Set(SIDES.map((side) => styleOf(control, `border${side}Color`))).size).toBe(
							1,
						);
						// The two can be neighbors, and then the later one is on top.
						const others = joined(group);
						const index = others.indexOf(control);
						for (const next of [others[index - 1], others[index + 1]]) {
							if (!next || wrong.includes(next)) {
								continue;
							}
							const pair = index > others.indexOf(next) ? [next, control] : [control, next];
							expect(onTop(group, pair[0]!, pair[1]!), at).toBe(control);
						}
					}
				}
			}
		});
	}

	it("field-group/any-order: joins text, Badges, Comboboxes, Textareas and Fields", async () => {
		const view = await mountScenario(FieldGroupSeamsCase, "others");
		const all = cases(view);
		expect(all).toHaveLength(11);
		for (const [name, group] of all) {
			expectSeams(group, name);
		}
	});

	it("field-group/inner-controls: leaves a button in an Input alone", async () => {
		const view = await mountScenario(FieldGroupSeamsCase, "others");
		const group = groupOf(view, "a button in an input");
		const inner = group.querySelector(".input .button")!;
		for (const side of SIDES) {
			expect(isRound(inner, side)).toEqual([true, true]);
		}
		expect(borders(inner)).toEqual([1, 1, 1, 1]);
		// It's disabled and solid, and the Input is neither: no line, and no lower place.
		const [input, search] = joined(group);
		expect(styleOf(input!, "zIndex")).toBe("1");
		expect(getComputedStyle(search!, "::after").borderLeftColor).toMatch(/[/,] 0\)$/);
	});

	it("field-group/disabled-below: shows the enabled one's border beside a disabled one", async () => {
		const view = await mountScenario(FieldGroupSeamsCase, "others");
		const group = groupOf(view, "a disabled middle");
		const [edit, publish, share] = joined(group);
		expect(onTop(group, edit!, publish!)).toBe(edit);
		expect(onTop(group, publish!, share!)).toBe(share);
	});

	it("field-group/hidden-controls: follows controls that come and go", async () => {
		const view = await mountScenario(FieldGroupSeamsCase, "others");
		const group = groupOf(view, "a hidden last");
		expect(expectSeams(group, "hidden")).toHaveLength(2);
		group.querySelector("[hidden]")!.removeAttribute("hidden");
		expect(expectSeams(group, "shown")).toHaveLength(3);
	});

	it("field-group/mirrors-in-rtl: a part with a dir of its own keeps its seams", async () => {
		const view = await mountScenario(FieldGroupSeamsCase, "direction");
		for (const [name, group] of cases(view)) {
			const controls = expectSeams(group, name);
			const solids = controls.filter((control) => control.matches('[data-variant="solid"]'));
			expect(await lineBetween(group, solids[0]!, solids[1]!), name).toBeGreaterThanOrEqual(3);
		}
	});

	it("field-group/line-contrast: tells solid buttons apart, whichever is hovered or pressed", async () => {
		const view = await mountScenario(FieldGroupSeamsCase, "solids");
		for (const theme of ["light", "dark"] as const) {
			await show(theme);
			for (const name of ["horizontal", "vertical", "disabled"]) {
				const group = groupOf(view, name);
				const buttons = joined(group);
				for (const button of buttons) {
					button.style.transition = "none";
				}
				const look = async (state: string) => {
					for (const index of [1, 2]) {
						const line = await lineBetween(group, buttons[index - 1]!, buttons[index]!);
						expect(line, `${theme}, ${name}, ${state}, seam ${index}`).toBeGreaterThanOrEqual(3);
					}
				};
				await userEvent.unhover(group);
				await look("at rest");
				for (const [index, button] of buttons.entries()) {
					if (button.matches(":disabled")) {
						continue;
					}
					await userEvent.hover(button);
					await look(`button ${index + 1} hovered`);
					const release = await press(button);
					await look(`button ${index + 1} pressed`);
					await release();
				}
			}
		}
	});

	it("field-group/line-contrast: draws no line toward an Input between two solid buttons", async () => {
		const view = await mountScenario(FieldGroupSeamsCase, "solids");
		const [less, , more] = joined(groupOf(view, "around"));
		for (const [button, side] of [
			[less!, "borderInlineEndColor"],
			[more!, "borderInlineStartColor"],
		] as const) {
			expect(getComputedStyle(button, "::after")[side]).toMatch(/[/,] 0\)$/);
		}
	});

	it("field-group/stable-size: hover, focus and an error move nothing", async () => {
		const view = await mountScenario(FieldGroupSeamsCase, "horizontal-ltr");
		const group = groupOf(view, "input");
		const controls = joined(group);
		const boxes = () =>
			controls.map((control) => {
				const { x, y, width, height } = control.getBoundingClientRect();
				return [x, y, width, height];
			});
		const before = boxes();
		for (const control of controls) {
			await userEvent.hover(control);
			expect(boxes()).toEqual(before);
			control.focus();
			expect(boxes()).toEqual(before);
		}
		controls[0]!.querySelector("input")!.setAttribute("aria-invalid", "true");
		expect(boxes()).toEqual(before);
	});

	for (const panel of ["popover", "menu", "tooltip"]) {
		it(`field-group/overlays: a ${panel} looks the same in a group and outside one`, async () => {
			const view = await mountScenario(FieldGroupSeamsCase, "overlays");
			const [inside, outside] = ["inside", "outside"].map((place) => {
				const element = view.container.querySelector<HTMLElement>(`#${place}-${panel}`)!;
				// On Astro a Tooltip opens with CSS alone, and has no `popover`.
				if (element.popover) {
					element.showPopover();
				}
				const looks = [element, ...element.querySelectorAll(".input, .button, [role]")].map(
					(part) =>
						(
							[
								...SIDES.flatMap(
									(side) =>
										[
											`border${side}Width`,
											`border${side}Color`,
											`margin${side}`,
											...CORNERS[side],
										] as const,
								),
								"minWidth",
								"flexGrow",
								"boxShadow",
							] as const
						).map((property) => styleOf(part, property)),
				);
				if (element.popover) {
					element.hidePopover();
				}
				return looks;
			});
			expect(inside).toEqual(outside);
			expect(expectSeams(groupOf(view, "inside"), "the triggers")).toHaveLength(3);
		});
	}

	it("field-group/overlays: a group in a panel of another group joins", async () => {
		const view = await mountScenario(FieldGroupSeamsCase, "overlays");
		const outer = groupOf(view, "nested");
		expect(expectSeams(outer, "the outer group")).toHaveLength(2);
		const panel = outer.querySelector<HTMLElement>("[popover]")!;
		panel.showPopover();
		expect(expectSeams(groupIn(panel), "the inner group")).toHaveLength(2);
		panel.hidePopover();
	});

	it("field-group/reflow: stacks at 320px with every control on screen, and is a row above 40rem", async () => {
		const view = await mountScenario(FieldGroupSeamsCase, "narrow");
		const group = groupOf(view, "narrow");
		await resize(320);
		expect(ends(group)).toEqual(["Top", "Bottom"]);
		expect(expectSeams(group, "320px")).toHaveLength(4);
		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
		for (const control of joined(group)) {
			const { left, right } = control.getBoundingClientRect();
			expect(left).toBeGreaterThanOrEqual(0);
			expect(right).toBeLessThanOrEqual(320);
		}
		const [, , convert, more] = joined(group);
		expect(await lineBetween(group, convert!, more!)).toBeGreaterThanOrEqual(3);
		await resize(1000);
		expect(ends(group)).toEqual(["Left", "Right"]);
		expect(expectSeams(group, "1000px")).toHaveLength(4);
	});

	it("field-group/reflow: a Select and a Combobox show their value in a narrow row", async () => {
		const view = await mountScenario(FieldGroupSeamsCase, "short");
		await resize(320);
		for (const [name, group] of cases(view)) {
			expectSeams(group, name);
			const control = joined(group)[0]!;
			expect(control.getBoundingClientRect().width, name).toBeGreaterThanOrEqual(
				name === "select" ? 96 : 136,
			);
			const value = control.querySelector<HTMLElement>(
				name === "select" ? '[data-slot="value"]' : "input",
			)!;
			// Its whole text fits in it.
			expect(value.scrollWidth, name).toBeLessThanOrEqual(value.clientWidth);
			expect(value.clientWidth, name).toBeGreaterThan(20);
		}
	});

	it("field-group/target-size: 24px of each of the smallest buttons is its own", async () => {
		const view = await mountScenario(FieldGroupSeamsCase, "small");
		for (const [name, group] of cases(view)) {
			for (const button of joined(group)) {
				button.scrollIntoView({ block: "center" });
				await userEvent.hover(button);
				await userEvent.unhover(button);
				const { left, top, width, height } = button.getBoundingClientRect();
				const reach = (length: number, at: (offset: number) => Element | null) =>
					Array.from({ length: Math.round(length) }, (_, offset) => at(offset + 0.5)).filter(
						(element) => button.contains(element),
					).length;
				const across = reach(width, (x) => document.elementFromPoint(left + x, top + height / 2));
				const down = reach(height, (y) => document.elementFromPoint(left + width / 2, top + y));
				expect([across >= 24, down >= 24], `${name}: ${across} × ${down}`).toEqual([true, true]);
			}
		}
	});

	it("field-group/role-with-name: takes its name from label, or from visible text", async () => {
		const view = await mountScenario(FieldGroupSeamsCase, "names");
		await expect.element(view.locator).toHaveAriaTree(`
      - heading "Convert money" [level=2]
      - paragraph: Rates update every minute
      - group "Send money":
        - textbox "Amount to send"
        - button "Send"
      - group "Convert money":
        - textbox "Amount to convert"
        - button "Convert"
      - textbox "Query"
      - button "Search"
    `);
		await expect.element(view.locator).toHaveNoAxeViolations();
		expect(view.container.querySelector("#by-label")!.getAttribute("aria-describedby")).toBe(
			"hint",
		);
		expect(view.container.querySelector("#by-text")!.hasAttribute("aria-label")).toBe(false);
		expect(view.container.querySelector("#no-name")!.hasAttribute("role")).toBe(false);
	});

	it("field-group/root-attributes: puts attributes and classes on the root", async () => {
		const view = await mountScenario(FieldGroupSeamsCase, "names");
		const root = view.container.querySelector<HTMLElement>("#no-name")!;
		expect([root.title, root.lang]).toEqual(["Search", "en"]);
		expect([...root.classList]).toEqual(expect.arrayContaining(["mine", "field-group", "-block"]));
		expect(root.dataset).toMatchObject({ orientation: "horizontal", block: "" });
		expect(view.container.querySelector<HTMLElement>("#by-label")!.dataset.block).toBeUndefined();
	});
});
