import {
	allowConsole,
	capturedConsole,
	currentTarget,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, beforeAll, expect } from "vitest";
import { userEvent } from "vitest/browser";

import AvatarGroupCase from "./AvatarGroupCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// The test page loads no styles, and the recipe lays the faces over each other. Spec files share a
// page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

/** What rounding can move a measured edge by, in pixels. */
const ROUNDING = 0.6;
const DIRECTIONS = ["ltr", "rtl"] as const;
/** How far each face reaches over the next, in pixels, for a group with links and one without. */
const OVERLAPS = {
	Links: { xs: 0, sm: 8, md: 10, lg: 12, xl: 16 },
	Faces: { xs: 6, sm: 8, md: 10, lg: 12, xl: 16 },
} as const;
const NAMES = [
	"Ada Lovelace, Away",
	"Grace Hopper, In a call",
	"Alan Turing",
	"Katherine Johnson",
	"Edsger Dijkstra",
];
const HIDDEN = ["Margaret Hamilton", "Linus Torvalds", "Mary Jackson"];

type Page = Pick<View, "container">;
const all = (root: Element, selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];
const group = (view: Page) => view.container.querySelector<HTMLElement>(".avatar-group")!;
const parts = (view: Page, slot: string) => all(group(view), `[data-slot="${slot}"]`);
const count = (view: Page) => parts(view, "count")[0];
const avatars = (root: Element) => all(root, '[data-slot="item"] .avatar');
const names = (view: Page) => avatars(group(view)).map((face) => face.getAttribute("aria-label"));
const link = (view: Page, value: string) =>
	group(view).querySelector<HTMLElement>(`[data-slot="item"] a[href="#${value}"]`)!;
const press = (view: Page, id: string) =>
	view.container.querySelector<HTMLElement>(`button#${id}`)!.click();
const focused = () => document.activeElement?.getAttribute("href");

/** How far `box` starts from `outer`'s start edge. */
const startOf = (box: DOMRect, outer: DOMRect, direction: "ltr" | "rtl") =>
	direction === "ltr" ? box.left - outer.left : outer.right - box.right;

/** What's on top at a point, once it's in view. */
function onTop(element: HTMLElement, x: (box: DOMRect) => number, y: (box: DOMRect) => number) {
	element.scrollIntoView({ block: "center" });
	const box = element.getBoundingClientRect();
	return document.elementFromPoint(x(box), y(box));
}

/** Every group of the `sizes` scenario, with its size and the overlap it should have. */
const sized = (view: Page) =>
	all(view.container, ".avatar-group").map((root) => {
		const [kind, size] = root
			.querySelector('[data-slot="list"]')!
			.getAttribute("aria-label")!
			.split(", ") as [keyof typeof OVERLAPS, keyof typeof OVERLAPS.Links];
		return { root, name: `${kind}, ${size}`, overlap: OVERLAPS[kind][size] };
	});

describeTargets("avatar-group/avatar-group", () => {
	it("renders the same on every target", async () => {
		for (const scenario of ["plain", "href", "few"]) {
			const view = await mountScenario(AvatarGroupCase, scenario);
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	// The Popover's script adds `aria-expanded` to the count, and Astro runs none.
	it(
		"renders the same with a panel on every target that runs in the page",
		interactive,
		async () => {
			for (const scenario of [
				"faces",
				"links",
				"total",
				"one",
				"looks",
				"slot",
				"slot-xs",
				"mixed",
				"named",
				"rest",
				"card",
				"sizes",
				"live",
			]) {
				const view = await mountScenario(AvatarGroupCase, scenario);
				await view.expectParity(scenario);
				await expect.element(view.locator).toHaveNoAxeViolations();
				await view.unmount();
			}
		},
	);

	it("avatar-group/list: the faces are a named list, with an item for each face shown", async () => {
		const view = await mountScenario(AvatarGroupCase, "links");
		await expect.element(view.locator).toHaveAriaTree(`
- list "Team":
  - listitem:
    - link "Ada Lovelace, Away":
      - /url: "#ada"
      - img "Ada Lovelace, Away": AL
  - listitem:
    - link "Grace Hopper, In a call":
      - /url: "#grace"
      - img "Grace Hopper, In a call": GH
  - listitem:
    - link "Alan Turing":
      - /url: "#alan"
      - img "Alan Turing": AT
  - listitem:
    - link "Katherine Johnson":
      - /url: "#katherine"
      - img "Katherine Johnson": KJ
  - listitem:
    - link "Edsger Dijkstra":
      - /url: "#edsger"
      - img "Edsger Dijkstra": ED
- button "+3 more people": "+3"
`);
		const [list] = parts(view, "list");
		expect(list!.localName).toBe("ul");
		expect(list!.getAttribute("role")).toBe("list");
		expect(getComputedStyle(list!).listStyleType).toBe("none");
	});

	it("avatar-group/face-name: each face has the person's name, with their status's word", async () => {
		const view = await mountScenario(AvatarGroupCase, "faces");
		expect(names(view)).toEqual(NAMES);
	});

	it("avatar-group/count-name: the count shows +3, and its name says 3 more people", async () => {
		const view = await mountScenario(AvatarGroupCase, "faces");
		expect(parts(view, "item")).toHaveLength(5);
		const button = view.getByRole("button", { name: "+3 more people", exact: true });
		expect(button.element().textContent.trim()).toBe("+3");
		await view.unmount();
		for (const [scenario, role, name] of [
			["one", "button", "+1 more person"],
			["href", "link", "+243 more people"],
			["plain", "img", "+3 more people"],
			["named", "button", "+15 weitere Personen"],
		] as const) {
			const other = await mountScenario(AvatarGroupCase, scenario);
			await expect.element(other.getByRole(role, { name, exact: true })).toBeVisible();
			await other.unmount();
		}
	});

	it("avatar-group/count-true: the faces and the count add up, with no count when everyone shows", async () => {
		const few = await mountScenario(AvatarGroupCase, "few");
		expect(parts(few, "item")).toHaveLength(5);
		expect(count(few)).toBeUndefined();
		expect(few.container.querySelector(".popover")).toBeNull();
		await few.unmount();
		// Bad numbers still show a face, and still add up to everyone.
		for (const [max, total, shown, text] of [
			[1, undefined, 1, "+7"],
			[0, undefined, 1, "+7"],
			[-4, undefined, 1, "+7"],
			[2.7, undefined, 2, "+6"],
			[8, undefined, 8, undefined],
			[5, 248, 5, "+243"],
			[5, 2, 5, "+3"],
			[8, 9, 8, "+1"],
		] as const) {
			const view = await mount(AvatarGroupCase, { props: { scenario: "live", max, total } });
			expect(parts(view, "item"), `max ${max}`).toHaveLength(shown);
			expect(count(view)?.textContent?.trim(), `max ${max}, total ${total}`).toBe(text);
			await view.unmount();
		}
	});

	it(
		"avatar-group/count-true: the count follows a total and a max that change",
		interactive,
		async () => {
			const view = await mount(AvatarGroupCase, {
				props: { scenario: "live", max: Number.POSITIVE_INFINITY, total: 8 },
			});
			expect(parts(view, "item")).toHaveLength(8);
			expect(count(view)).toBeUndefined();
			await view.rerender({ scenario: "live", max: 5, total: 248 });
			await expect.poll(() => count(view)?.textContent?.trim()).toBe("+243");
			await view.expectParity("live-total");
			await view.rerender({ scenario: "live", total: 248, max: 2 });
			await expect.poll(() => count(view)?.textContent?.trim()).toBe("+246");
			await view.expectParity("live-max");
			expect(parts(view, "item")).toHaveLength(2);
		},
	);

	it(
		"avatar-group/hidden-names: the keyboard opens the panel and reaches every hidden name",
		interactive,
		async () => {
			const view = await mountScenario(AvatarGroupCase, "links");
			link(view, "edsger").focus();
			await userEvent.keyboard("{Tab}");
			expect(document.activeElement).toBe(count(view));
			await userEvent.keyboard("{Enter}");
			await expect
				.element(view.getByRole("dialog", { name: "+3 more people", exact: true }))
				.toBeVisible();
			await expect.poll(() => count(view)!.getAttribute("aria-expanded")).toBe("true");
			await expect.element(view.locator).toHaveNoAxeViolations();
			// Focus moves into the panel, and `Tab` goes on from there.
			const reached = new Set<string>();
			for (let stop = 0; stop < 5; stop++) {
				await expect.poll(() => document.activeElement?.closest(".popover")).not.toBeNull();
				const row = document.activeElement!.closest('[data-slot="row"]');
				if (row) {
					reached.add(row.textContent.trim());
				}
				if (reached.size === HIDDEN.length) {
					break;
				}
				await userEvent.keyboard("{Tab}");
			}
			expect([...reached]).toEqual(HIDDEN);
			await userEvent.keyboard("{Escape}");
			await expect.poll(() => document.activeElement).toBe(count(view));
			expect(group(view).querySelector(".popover:popover-open")).toBeNull();
		},
	);

	it("avatar-group/hidden-names: a press opens the panel before any script, and pointing doesn't", async () => {
		const view = await mountScenario(AvatarGroupCase, "total");
		const isOpen = () => group(view).querySelector(".popover:popover-open") !== null;
		await userEvent.hover(count(view)!);
		expect(isOpen()).toBe(false);
		await userEvent.click(count(view)!);
		await expect.poll(isOpen).toBe(true);
		expect(parts(view, "row").map((row) => row.textContent.trim())).toEqual(HIDDEN);
		expect(parts(view, "rest").map((line) => line.textContent.trim())).toEqual(["and 240 more"]);
		await view.unmount();
		for (const scenario of ["href", "plain"]) {
			const other = await mountScenario(AvatarGroupCase, scenario);
			expect(other.container.querySelector(".popover"), scenario).toBeNull();
			await other.unmount();
		}
	});

	it(
		"avatar-group/order: the markup, the screen and Tab have the people's order",
		interactive,
		async () => {
			const view = await mountScenario(AvatarGroupCase, "links");
			expect(names(view)).toEqual(NAMES);
			const lefts = avatars(group(view)).map((face) => face.getBoundingClientRect().left);
			expect(lefts).toEqual([...lefts].sort((a, b) => a - b));
			(document.activeElement as HTMLElement | null)?.blur();
			link(view, "ada").focus();
			const stops = [focused()];
			for (let stop = 0; stop < 4; stop++) {
				await userEvent.keyboard("{Tab}");
				stops.push(focused());
			}
			expect(stops).toEqual(["#ada", "#grace", "#alan", "#katherine", "#edsger"]);
			await userEvent.keyboard("{Tab}");
			expect(document.activeElement).toBe(count(view));
		},
	);

	it("avatar-group/first-on-top: the first face is on top, with the same overlap in both directions", async () => {
		for (const direction of DIRECTIONS) {
			const view = await mountScenario(AvatarGroupCase, "faces");
			view.container.dir = direction;
			const outer = group(view).getBoundingClientRect();
			const faces = avatars(group(view));
			const boxes = faces.map((face) => face.getBoundingClientRect());
			const starts = boxes.map((box) => Math.round(startOf(box, outer, direction)));
			// 40px faces, each 10px over the next, from the right in right-to-left text.
			expect(starts, direction).toEqual([0, 30, 60, 90, 120]);
			for (const [index, face] of faces.slice(0, -1).entries()) {
				const inOverlap = (box: DOMRect) => (direction === "ltr" ? box.right - 5 : box.left + 5);
				const top = onTop(face, inOverlap, (box) => box.top + box.height / 2);
				expect(face.contains(top), `${direction}, face ${index + 1}`).toBe(true);
			}
			view.container.removeAttribute("dir");
			await view.unmount();
		}
	});

	it("avatar-group/even-overlap: every face overlaps the last by the same amount at each size", async () => {
		for (const direction of DIRECTIONS) {
			const view = await mountScenario(AvatarGroupCase, "sizes");
			view.container.dir = direction;
			for (const { root, name, overlap } of sized(view)) {
				const boxes = [...avatars(root), root.querySelector('[data-slot="count"]')!].map((part) =>
					part.getBoundingClientRect(),
				);
				const overlaps = boxes
					.slice(1)
					.map((box, index) =>
						Math.round(boxes[index]!.width - startOf(box, boxes[index]!, direction)),
					);
				expect(overlaps, `${direction}, ${name}`).toEqual(Array(5).fill(overlap));
			}
			view.container.removeAttribute("dir");
			await view.unmount();
		}
		// One link, or one button from the slot, stops the overlap for the whole group at `xs`.
		for (const scenario of ["mixed", "slot-xs"]) {
			const view = await mountScenario(AvatarGroupCase, scenario);
			const lefts = parts(view, "item").map((item) => item.getBoundingClientRect());
			const gaps = lefts.slice(1).map((box, index) => Math.round(box.left - lefts[index]!.right));
			expect(gaps, scenario).toEqual([0, 0, 0, 0]);
			await view.unmount();
		}
	});

	it("avatar-group/reflow: every row starts and ends inside the group, in both directions", async () => {
		for (const direction of DIRECTIONS) {
			const view = await mountScenario(AvatarGroupCase, "sizes");
			view.container.dir = direction;
			for (const { root, name } of sized(view)) {
				const width = avatars(root)[0]!.getBoundingClientRect().width;
				root.style.maxWidth = `${width * 3.8}px`;
				const outer = root.getBoundingClientRect();
				const rows = new Map<number, Array<DOMRect>>();
				for (const face of avatars(root)) {
					const box = face.getBoundingClientRect();
					const top = Math.round(box.top);
					rows.set(top, [...(rows.get(top) ?? []), box]);
				}
				const place = `${direction}, ${name}`;
				expect(rows.size, place).toBeGreaterThan(1);
				for (const [first] of rows.values()) {
					expect(Math.abs(startOf(first!, outer, direction)), place).toBeLessThan(ROUNDING);
				}
				const last = root.querySelector('[data-slot="count"]')!.getBoundingClientRect();
				for (const box of [...[...rows.values()].flat(), last]) {
					expect(startOf(box, outer, direction) + box.width, place).toBeLessThan(
						outer.width + ROUNDING,
					);
				}
				expect(Math.abs(last.bottom - outer.bottom), place).toBeLessThan(ROUNDING);
			}
			view.container.removeAttribute("dir");
			await view.unmount();
		}
	});

	it("avatar-group/target-size: each link and count keeps a 24px square that nothing covers", async () => {
		const view = await mountScenario(AvatarGroupCase, "sizes");
		for (const { root, name } of sized(view)) {
			for (const target of all(root, '[data-slot="link"], [data-slot="count"]')) {
				target.scrollIntoView({ block: "center" });
				const box = target.getBoundingClientRect();
				// A 24px band across the middle of its height, and how much of it is free in one run.
				const free = (x: number) =>
					[-11.5, 0, 11.5].every((y) =>
						target.contains(document.elementFromPoint(x, box.top + box.height / 2 + y)),
					);
				let run = 0;
				let widest = 0;
				for (let x = box.left + 0.5; x < box.right; x++) {
					run = free(x) ? run + 1 : 0;
					widest = Math.max(widest, run);
				}
				expect(widest, `${name}, ${target.textContent}`).toBeGreaterThanOrEqual(24);
			}
		}
	});

	it(
		"avatar-group/focus-on-top: no other face covers any side of the focused one's ring",
		interactive,
		async () => {
			const view = await mountScenario(AvatarGroupCase, "sizes");
			for (const { root, name } of sized(view)) {
				for (const target of all(root, '[data-slot="link"], [data-slot="count"]')) {
					target.scrollIntoView({ block: "center" });
					target.focus();
					// Focus from a script shows a ring once a key has been pressed.
					await userEvent.keyboard("{Shift}");
					const ringed = target.querySelector<HTMLElement>(".avatar") ?? target;
					const style = getComputedStyle(ringed);
					expect([style.outlineStyle, style.outlineWidth], name).toEqual(["solid", "2px"]);
					const box = ringed.getBoundingClientRect();
					const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
					// The ring is 2px outside the face, where only the group or the page can be.
					for (const point of [
						[box.left - 1, y],
						[box.right + 1, y],
						[x, box.top - 1],
						[x, box.bottom + 1],
						[box.left + 1, y],
						[box.right - 1, y],
					] as const) {
						const other = document
							.elementsFromPoint(...point)
							.find((each) => each.closest('[data-slot="item"], [data-slot="count"]'));
						const level = (each: Element) =>
							Number(
								getComputedStyle(each.closest('[data-slot="item"], [data-slot="count"]')!).zIndex,
							);
						if (other && !target.contains(other)) {
							expect(level(other) || 0, name).toBeLessThan(level(target));
						}
					}
				}
			}
		},
	);

	it(
		"avatar-group/focus-kept: from a face that leaves, focus goes to the next, the count, then the one before",
		interactive,
		async () => {
			const view = await mount(AvatarGroupCase, { props: { scenario: "live" } });
			link(view, "grace").focus();
			press(view, "leave-grace");
			await expect.poll(focused).toBe("#alan");
			expect([parts(view, "item").length, count(view)!.textContent.trim()]).toEqual([5, "+2"]);
			press(view, "join");
			await expect.poll(() => count(view)!.textContent.trim()).toBe("+3");
			expect(focused()).toBe("#alan");
			await view.unmount();

			const short = await mount(AvatarGroupCase, { props: { scenario: "live", total: 20 } });
			press(short, "three");
			await expect.poll(() => parts(short, "item").length).toBe(3);
			link(short, "alan").focus();
			press(short, "leave-alan");
			await expect.poll(() => document.activeElement).toBe(count(short));
			expect(count(short)!.textContent.trim()).toBe("+18");
			await short.unmount();

			const all3 = await mount(AvatarGroupCase, { props: { scenario: "live" } });
			press(all3, "three");
			await expect.poll(() => parts(all3, "item").length).toBe(3);
			link(all3, "alan").focus();
			press(all3, "leave-alan");
			await expect.poll(focused).toBe("#grace");
		},
	);

	it(
		"avatar-group/focus-kept: from a name in the panel, focus goes to the next, the one before, then the count",
		interactive,
		async () => {
			const view = await mount(AvatarGroupCase, { props: { scenario: "live", total: 20 } });
			await userEvent.click(count(view)!);
			await expect.poll(() => group(view).querySelector(".popover:popover-open")).not.toBeNull();
			const row = (value: string) =>
				group(view).querySelector<HTMLElement>(`[data-slot="row"] a[href="#${value}"]`)!;
			row("linus").focus();
			press(view, "leave-linus");
			await expect.poll(focused).toBe("#mary");
			// The panel people are reading stays open as it changes.
			expect(group(view).querySelector(".popover:popover-open")).not.toBeNull();
			press(view, "leave-mary");
			await expect.poll(focused).toBe("#margaret");
			press(view, "leave-margaret");
			await expect.poll(() => document.activeElement).toBe(count(view));
			expect(count(view)!.textContent.trim()).toBe("+15");
		},
	);

	it(
		"avatar-group/focus-kept: from a count or a panel that goes, focus goes to the last face",
		interactive,
		async () => {
			for (const from of ["count", "close"]) {
				const view = await mount(AvatarGroupCase, { props: { scenario: "live" } });
				if (from === "close") {
					await userEvent.click(count(view)!);
					await expect
						.poll(() => group(view).querySelector(".popover:popover-open"))
						.not.toBeNull();
				}
				group(view).querySelector<HTMLElement>(`button[data-slot="${from}"]`)!.focus();
				for (const value of ["margaret", "linus", "mary"]) {
					press(view, `leave-${value}`);
				}
				await expect.poll(() => count(view)).toBeUndefined();
				await expect.poll(focused, { message: from }).toBe("#edsger");
				await view.unmount();
			}
		},
	);

	it(
		"avatar-group/focus-kept: with nothing left to focus, the list has it until it moves on",
		interactive,
		async () => {
			const view = await mount(AvatarGroupCase, { props: { scenario: "live" } });
			link(view, "ada").focus();
			press(view, "clear");
			const [list] = parts(view, "list");
			await expect.poll(() => document.activeElement).toBe(list);
			await userEvent.keyboard("{Tab}");
			expect(document.activeElement?.id).toBe("after");
			expect(list!.hasAttribute("tabindex")).toBe(false);
		},
	);

	it(
		"avatar-group/focus-kept: focus stays on a face that only moved, and comes back from nowhere else",
		interactive,
		async () => {
			const view = await mount(AvatarGroupCase, { props: { scenario: "live", max: 8 } });
			link(view, "ada").focus();
			press(view, "turn");
			await expect.poll(() => names(view).at(-1)).toBe("Ada Lovelace, Away");
			await expect.poll(focused).toBe("#ada");

			const elsewhere = view.container.querySelector<HTMLElement>("#after")!;
			elsewhere.focus();
			press(view, "leave-grace");
			await expect.poll(() => parts(view, "item").length).toBe(7);
			expect(document.activeElement).toBe(elsewhere);

			// People were on a face, then pressed an empty part of the page.
			link(view, "alan").focus();
			link(view, "alan").blur();
			await new Promise((resolve) => setTimeout(resolve, 20));
			press(view, "leave-alan");
			await expect.poll(() => parts(view, "item").length).toBe(6);
			await new Promise((resolve) => setTimeout(resolve, 20));
			expect(document.activeElement).toBe(document.body);
		},
	);

	it("avatar-group/quiet-changes: nobody who comes or goes is announced", interactive, async () => {
		const view = await mount(AvatarGroupCase, { props: { scenario: "live" } });
		press(view, "leave-ada");
		press(view, "join");
		await expect.poll(() => names(view)[0]).toBe("Tim Berners-Lee");
		await new Promise((resolve) => setTimeout(resolve, 150));
		const live = '[aria-live], [role="status"], [role="alert"], [role="log"]';
		expect(view.container.querySelector(live)).toBeNull();
		expect(document.querySelector("[data-inkline-announcer]")?.textContent ?? "").toBe("");
	});

	it("avatar-group/one-look: the group sets every face's look, and a person can keep a color", async () => {
		const view = await mountScenario(AvatarGroupCase, "looks");
		const faces = avatars(group(view));
		expect(faces.map((face) => face.getAttribute("data-size"))).toEqual(["lg", "lg", "lg"]);
		const styles = faces.map((face) => getComputedStyle(face));
		expect(new Set(styles.map((style) => style.width))).toEqual(new Set(["48px"]));
		const [radius] = new Set(styles.map((style) => style.borderRadius));
		expect(styles.map((style) => style.borderRadius)).toEqual([radius, radius, radius]);
		expect(getComputedStyle(count(view)!).borderRadius).toBe(radius);
		expect(styles[1]!.backgroundColor).toBe(styles[2]!.backgroundColor);
		expect(styles[0]!.backgroundColor).not.toBe(styles[1]!.backgroundColor);
	});

	it("avatar-group/ring-matches: a ring in the page's color separates the faces, and a card can set it", async () => {
		const view = await mountScenario(AvatarGroupCase, "faces");
		const page = getComputedStyle(document.body).backgroundColor;
		for (const part of [...avatars(group(view)), count(view)!]) {
			const { borderTopWidth, borderTopStyle, borderTopColor } = getComputedStyle(part);
			expect([borderTopStyle, borderTopColor]).toEqual(["solid", page]);
			expect(Number.parseFloat(borderTopWidth)).toBeGreaterThanOrEqual(2);
		}
		await view.unmount();
		const card = await mountScenario(AvatarGroupCase, "card");
		for (const part of [...avatars(group(card)), count(card)!]) {
			expect(getComputedStyle(part).borderTopColor).toBe("rgb(1, 2, 3)");
		}
		const dot = group(card).querySelector('[data-slot="status"]')!;
		expect(getComputedStyle(dot).backgroundColor).toBe("rgb(1, 2, 3)");
	});

	it("keeps its levels to itself, so no face covers a menu elsewhere on the page", async () => {
		const view = await mountScenario(AvatarGroupCase, "links");
		const [face] = avatars(group(view));
		face!.scrollIntoView({ block: "center" });
		const box = face!.getBoundingClientRect();
		const menu = document.createElement("div");
		menu.style.cssText = `position: fixed; z-index: 1; top: ${box.top}px; left: ${box.left}px; width: ${box.width}px; height: ${box.height}px;`;
		view.container.append(menu);
		// Focus brings a face to the front, at the group's highest level.
		link(view, "ada").focus();
		const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
		expect(top).toBe(menu);
		menu.remove();
	});

	it("keeps the plus before the number in right-to-left text", async () => {
		const view = await mountScenario(AvatarGroupCase, "faces");
		view.container.dir = "rtl";
		const text = document.createTreeWalker(count(view)!, NodeFilter.SHOW_TEXT);
		let node = text.nextNode();
		while (node && !node.textContent!.includes("+3")) {
			node = text.nextNode();
		}
		const at = node!.textContent!.indexOf("+3");
		const leftOf = (index: number) => {
			const range = document.createRange();
			range.setStart(node!, index);
			range.setEnd(node!, index + 1);
			return range.getBoundingClientRect().left;
		};
		expect(leftOf(at)).toBeLessThan(leftOf(at + 1));
		view.container.removeAttribute("dir");
	});

	it("shows the count as open while the pointer is still over it", interactive, async () => {
		const view = await mountScenario(AvatarGroupCase, "faces");
		const fill = () => getComputedStyle(count(view)!).backgroundColor;
		await userEvent.hover(count(view)!);
		const hovered = fill();
		await userEvent.click(count(view)!);
		await expect.poll(() => count(view)!.getAttribute("aria-expanded")).toBe("true");
		const over = fill();
		await userEvent.unhover(count(view)!);
		expect(over).toBe(fill());
		expect(over).not.toBe(hovered);
	});

	it("avatar-group/own-face: the slot draws each face, in its place and at its level", async () => {
		const view = await mountScenario(AvatarGroupCase, "slot");
		const items = parts(view, "item");
		expect(items.map((item) => item.querySelector("a.mine")!.getAttribute("href"))).toEqual([
			"#mine-ada",
			"#mine-grace",
			"#mine-alan",
			"#mine-katherine",
			"#mine-edsger",
		]);
		expect(parts(view, "link")).toHaveLength(0);
		expect(items.map((item) => getComputedStyle(item).zIndex)).toEqual(["5", "4", "3", "2", "1"]);
		const lefts = avatars(group(view)).map((face) => face.getBoundingClientRect());
		expect(lefts.map((box) => Math.round(box.left - lefts[0]!.left))).toEqual([0, 30, 60, 90, 120]);
		expect(new Set(lefts.map((box) => Math.round(box.top))).size).toBe(1);
	});

	it("avatar-group/root-element: attributes land on the root, and the name on the list", async () => {
		const view = await mountScenario(AvatarGroupCase, "rest");
		expect(group(view).id).toBe("mine");
		expect(group(view).classList.contains("extra")).toBe(true);
		expect(group(view).title).toBe("Everyone here");
		expect(group(view).hasAttribute("aria-label")).toBe(false);
		expect(parts(view, "list")[0]!.getAttribute("aria-label")).toBe("Team");
		await view.unmount();
		const named = await mountScenario(AvatarGroupCase, "named");
		const list = named.getByRole("list", { name: "Mitwirkende" });
		await expect.element(list).toHaveAccessibleDescription("Diese Woche");
	});

	it(
		"avatar-group/dev-warnings: warns when the list has no name, and only then",
		interactive,
		async () => {
			const warning = /\[IAvatarGroup\] has no name/;
			allowConsole(warning, "The case renders a group with no label and no ariaLabelledby.");
			const warnings = () => capturedConsole().filter((entry) => warning.test(entry.message));
			const named = await mountScenario(AvatarGroupCase, "named");
			await named.unmount();
			expect(warnings()).toHaveLength(0);
			await mount(AvatarGroupCase, { props: { scenario: "unnamed" } });
			await expect.poll(warnings).toHaveLength(1);
		},
	);

	it("avatar-group/deterministic-dom: the count and the panel are there only when people are hidden", async () => {
		const few = await mountScenario(AvatarGroupCase, "few");
		expect([...group(few).children].map((part) => part.getAttribute("data-slot"))).toEqual([
			"list",
		]);
		await few.unmount();
		// Each group's count opens its own panel.
		const view = await mountScenario(AvatarGroupCase, "sizes");
		const ids = all(view.container, '[data-slot="count"]').map((each) =>
			each.getAttribute("popovertarget"),
		);
		expect(new Set(ids).size).toBe(10);
		for (const { root } of sized(view)) {
			const id = root.querySelector('[data-slot="count"]')!.getAttribute("popovertarget");
			expect(root.querySelector(".popover")!.id).toBe(id);
		}
	});

	it("avatar-group/data-attributes: each part has a data-slot, and the root its size and shape", async () => {
		const view = await mountScenario(AvatarGroupCase, "total");
		for (const slot of ["list", "item", "link", "count", "rows", "row", "rest"]) {
			expect(parts(view, slot).length, slot).toBeGreaterThan(0);
		}
		expect([group(view).dataset.size, group(view).dataset.shape]).toEqual(["md", "circle"]);
		await view.unmount();
		const looks = await mountScenario(AvatarGroupCase, "looks");
		expect([group(looks).dataset.size, group(looks).dataset.shape]).toEqual(["lg", "square"]);
	});

	it("avatars directly inside the recipe's element still overlap by 10px and keep their ring", async () => {
		for (const direction of DIRECTIONS) {
			const view = await mountScenario(AvatarGroupCase, "markup");
			view.container.dir = direction;
			const boxes = all(group(view), ".avatar").map((face) => face.getBoundingClientRect());
			const overlaps = boxes
				.slice(1)
				.map((box, index) => Math.round(40 - startOf(box, boxes[index]!, direction)));
			// On Angular, `IAvatar` sits in a host element of its own, so the ring's selector has never
			// reached the first face there. It reaches the two that are plain elements.
			expect(overlaps, direction).toEqual([10, 10]);
			const ringed = all(group(view), ".avatar").slice(currentTarget() === "angular" ? 1 : 0);
			for (const face of ringed) {
				expect(getComputedStyle(face).borderTopStyle).toBe("solid");
			}
			// The last one stays on top, as it was.
			const [, second, third] = all(group(view), ".avatar");
			const inOverlap = (box: DOMRect) => (direction === "ltr" ? box.right - 5 : box.left + 5);
			expect(onTop(second!, inOverlap, (box) => box.top + 20)).toBe(third);
			view.container.removeAttribute("dir");
			await view.unmount();
		}
	});
});
