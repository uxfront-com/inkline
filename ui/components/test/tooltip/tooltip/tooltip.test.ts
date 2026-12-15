import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { userEvent } from "vitest/browser";

import {
	connectTooltip,
	disconnectTooltip,
	triggerProblem,
} from "../../../src/components/tooltip/layer";
import TooltipCase from "./TooltipCase.uf.tsx";

/** What the component does over time, in milliseconds. */
const DELAY = 500;
const SKIP_DELAY = 300;
const GRACE = 150;
/** Enough for a tooltip that was going to open or close to have done it. */
const SETTLED = DELAY + 200;

const interactive = { requires: ["interactivity"] } as const;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The test page loads no styles, and the recipe hides, places and points the tooltip. Spec files
// share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

/** What a test adds to the page, which has to leave with it. */
const added: Array<Element> = [];
afterEach(() => {
	for (const element of added.splice(0)) {
		element.remove();
	}
});

/** Adds a trigger to the page, outside the view. */
function add(html: string): HTMLElement {
	const template = document.createElement("template");
	template.innerHTML = html;
	const element = template.content.firstElementChild as HTMLElement;
	element.style.cssText += "; position: fixed; top: 300px; left: 300px";
	document.body.append(element);
	added.push(element);
	return element;
}

const tips = (view: Pick<View, "container">) => [
	...view.container.querySelectorAll<HTMLElement>(".tooltip"),
];
const tip = (view: Pick<View, "container">) => tips(view)[0]!;
const isOpen = (element: HTMLElement) => element.matches(":popover-open");
const state = (element: HTMLElement) => () => element.getAttribute("data-state");
const button = (view: Pick<View, "container">, id: string) =>
	view.container.querySelector<HTMLElement>(`button#${id}`)!;

/** Sends a pointer event where a test needs it at an exact time, or by touch. */
function pointer(element: Element, type: string, pointerType = "mouse") {
	const bubbles = type !== "pointerenter" && type !== "pointerleave";
	element.dispatchEvent(new PointerEvent(type, { pointerType, bubbles }));
}

/** The time of the tooltip's next change, from now. */
function nextChange(element: HTMLElement): Promise<number> {
	const start = performance.now();
	return new Promise((resolve) => {
		element.addEventListener("beforetoggle", () => resolve(performance.now() - start), {
			once: true,
		});
	});
}

/** The edges of the arrow's visible triangle, and of the tooltip, along and across its edge. */
function arrowBox(element: HTMLElement) {
	return element.querySelector('[data-slot="arrow"]')!.getBoundingClientRect();
}

describeTargets("tooltip/tooltip", () => {
	it("tooltip/in-the-dom and tooltip/data-state render it closed, right after its trigger", async () => {
		const view = await mountScenario(TooltipCase, "default");
		await expect.element(view.locator).toHaveNoAxeViolations();
		const element = tip(view);
		expect(element.localName).toBe("span");
		expect(element.textContent).toBe("Archived projects stay in search");
		expect(element.getAttribute("data-state")).toBe("closed");
		expect(element.getAttribute("data-placement")).toBe("top");
		expect(element.hasAttribute("data-delay")).toBe(false);
		expect(element.getClientRects()).toHaveLength(0);
		const arrow = element.querySelector('[data-slot="arrow"]');
		expect(arrow?.getAttribute("aria-hidden")).toBe("true");
		expect(arrow?.classList.contains("tooltip-arrow")).toBe(true);
	});

	it("takes each option", async () => {
		const view = await mountScenario(TooltipCase, "options");
		const element = tip(view);
		expect(element.getAttribute("data-placement")).toBe("end");
		expect(element.getAttribute("data-delay")).toBe("200");
		expect(element.querySelector('[data-slot="arrow"]')).toBeNull();
	});

	it("renders the same on every target that runs in the page", interactive, async () => {
		for (const scenario of ["options", "label", "described", "id"]) {
			const view = await mountScenario(TooltipCase, scenario);
			await expect.poll(() => tip(view).getAttribute("popover")).toBe("manual");
			await view.expectParity(scenario);
			await view.unmount();
		}
	});

	it("tooltip/trigger-props leaves the trigger as you rendered it, with no wrapper", async () => {
		const view = await mountScenario(TooltipCase, "default");
		// Angular's own hosts, like `<uf-i-button>`, have no box.
		const boxes = [...view.container.querySelectorAll("*")].filter(
			(element) => getComputedStyle(element).display !== "contents",
		);
		const trigger = boxes.indexOf(button(view, "archive"));
		expect(boxes[trigger - 1]?.id).toBe("own");
		const after = boxes.slice(trigger + 1).find((element) => !boxes[trigger]!.contains(element));
		expect(after).toBe(tip(view));
	});

	it("tooltip/attributes-on-tooltip puts classes and attributes on the tooltip", async () => {
		const view = await mountScenario(TooltipCase, "id");
		const element = tip(view);
		expect(element.id).toBe("hint");
		expect(element.classList.contains("wide")).toBe(true);
		expect(element.getAttribute("data-testid")).toBe("archive-hint");
		expect(button(view, "archive").classList.contains("wide")).toBe(false);
	});

	it("tooltip/describes names the tooltip on the server too, when the trigger does", async () => {
		const view = await mountScenario(TooltipCase, "described");
		await expect
			.element(view.getByRole("button", { name: "Archive" }))
			.toHaveAccessibleDescription(
				"Moves the project out of the list. Archived projects stay in search",
			);
		expect(button(view, "archive").getAttribute("aria-describedby")).toBe("own archive-tooltip");
	});

	it("tooltip/describes adds its id to its trigger's description", interactive, async () => {
		const view = await mountScenario(TooltipCase, "default");
		await view.expectParity("default");
		const element = tip(view);
		const trigger = button(view, "archive");
		expect(element.getAttribute("role")).toBe("tooltip");
		expect(element.id).toBe("archive-tooltip");
		expect(trigger.getAttribute("aria-describedby")).toBe("archive-tooltip");
		expect(document.getElementById("archive-tooltip")).toBe(element);
		await expect
			.element(view.getByRole("button", { name: "Archive" }))
			.toHaveAccessibleDescription("Archived projects stay in search");
		await view.unmount();
		expect(trigger.hasAttribute("aria-describedby")).toBe(false);
	});

	it(
		"tooltip/describes keeps the trigger's own description, through a render that rewrites it",
		interactive,
		async () => {
			const view = await mount(TooltipCase, { props: { describedby: "own", type: "description" } });
			const trigger = button(view, "archive");
			await expect.poll(() => trigger.getAttribute("aria-describedby")).toBe("own archive-tooltip");
			await view.rerender({ describedby: "own next", type: "description" });
			await view.expectParity("redescribed");
			expect(trigger.getAttribute("aria-describedby")).toBe("own next archive-tooltip");
			await view.rerender({ describedby: "own next", type: "label" });
			await view.expectParity("relabelled");
			expect(trigger.getAttribute("aria-describedby")).toBe("own next");
		},
	);

	it("tooltip/shows-label and tooltip/never-labelledby hide it from screen readers", async () => {
		const view = await mountScenario(TooltipCase, "label");
		await expect.element(view.locator).toHaveNoAxeViolations();
		await expect.element(view.locator).toHaveAriaTree(`
      - paragraph: Moves the project out of the list.
      - button "Archive"
      - button "Next"
    `);
		const element = tip(view);
		expect(element.getAttribute("aria-hidden")).toBe("true");
		expect(element.hasAttribute("role")).toBe(false);
		const trigger = button(view, "archive");
		expect(trigger.hasAttribute("aria-describedby")).toBe(false);
		expect(trigger.hasAttribute("aria-labelledby")).toBe(false);
	});

	it(
		"tooltip/focus-opens opens it at once on focus, and closes it when focus leaves",
		interactive,
		async () => {
			const view = await mountScenario(TooltipCase, "default");
			const element = tip(view);
			const opened = nextChange(element);
			await userEvent.tab();
			expect(document.activeElement).toBe(button(view, "archive"));
			await expect.poll(state(element)).toBe("open");
			expect(await opened).toBeLessThan(DELAY);
			await userEvent.tab();
			expect(document.activeElement).toBe(button(view, "next"));
			await expect.poll(state(element)).toBe("closed");
		},
	);

	it(
		"tooltip/hover-delay opens it once the pointer has rested on its trigger",
		interactive,
		async () => {
			const view = await mountScenario(TooltipCase, "default");
			await wait(SKIP_DELAY);
			const element = tip(view);
			const trigger = button(view, "archive");

			// It leaves before the delay ends.
			pointer(trigger, "pointerenter");
			await wait(DELAY - 200);
			pointer(trigger, "pointerleave");
			await wait(SETTLED);
			expect(state(element)()).toBe("closed");

			const opened = nextChange(element);
			pointer(trigger, "pointerenter");
			expect(await opened).toBeGreaterThanOrEqual(DELAY - 10);
			await expect.poll(state(element)).toBe("open");
		},
	);

	it("tooltip/hover-delay never opens it once the pointer has left", interactive, async () => {
		// Shorter than the moment it waits for the pointer to move onto it.
		const view = await mount(TooltipCase, { props: { delay: 50 } });
		await wait(SKIP_DELAY);
		const trigger = button(view, "archive");
		let opened = false;
		tip(view).addEventListener("beforetoggle", () => (opened = true));
		pointer(trigger, "pointerenter");
		pointer(trigger, "pointerleave");
		await wait(GRACE + 200);
		expect(opened).toBe(false);
	});

	it("tooltip/hover-delay takes another delay", interactive, async () => {
		const view = await mountScenario(TooltipCase, "options");
		await wait(SKIP_DELAY);
		const opened = nextChange(tip(view));
		pointer(button(view, "archive"), "pointerenter");
		const took = await opened;
		expect(took).toBeGreaterThanOrEqual(190);
		expect(took).toBeLessThan(DELAY);
	});

	it(
		"tooltip/skip-delay opens the next one at once, for a moment after one closes",
		interactive,
		async () => {
			const view = await mountScenario(TooltipCase, "toolbar");
			await view.expectParity("toolbar");
			await wait(SKIP_DELAY);
			const [bold, italic, underline] = tips(view);
			pointer(button(view, "bold"), "pointerenter");
			await expect.poll(state(bold!)).toBe("open");

			// Straight on to the next.
			pointer(button(view, "bold"), "pointerleave");
			let opened = nextChange(italic!);
			pointer(button(view, "italic"), "pointerenter");
			expect(await opened).toBeLessThan(50);

			// Once it has closed, but within the moment.
			const closed = nextChange(italic!);
			pointer(button(view, "italic"), "pointerleave");
			await closed;
			await wait(SKIP_DELAY - 200);
			opened = nextChange(underline!);
			pointer(button(view, "underline"), "pointerenter");
			expect(await opened).toBeLessThan(50);

			// And after it.
			pointer(button(view, "underline"), "pointerleave");
			await expect.poll(() => isOpen(underline!)).toBe(false);
			await wait(SKIP_DELAY);
			opened = nextChange(bold!);
			pointer(button(view, "bold"), "pointerenter");
			expect(await opened).toBeGreaterThanOrEqual(DELAY - 10);
		},
	);

	it("tooltip/one-at-a-time closes the one that's open", interactive, async () => {
		const view = await mountScenario(TooltipCase, "toolbar");
		const [bold, italic] = tips(view);
		// Focus on one, the pointer on the other.
		button(view, "bold").focus();
		await expect.poll(state(bold!)).toBe("open");
		await userEvent.hover(button(view, "italic"));
		await expect.poll(state(italic!)).toBe("open");
		expect(state(bold!)()).toBe("closed");
		expect(document.querySelectorAll(":popover-open")).toHaveLength(1);
	});

	it(
		"tooltip/hoverable lets the pointer cross onto the tooltip, and closes once it leaves both",
		interactive,
		async () => {
			const view = await mountScenario(TooltipCase, "default");
			const element = tip(view);
			await userEvent.hover(button(view, "archive"));
			await expect.poll(state(element)).toBe("open");
			await userEvent.hover(element);
			await wait(GRACE + 200);
			expect(state(element)()).toBe("open");
			await userEvent.hover(button(view, "next"));
			await expect.poll(state(element)).toBe("closed");

			// A slow pointer spends a moment over the gap between them.
			const trigger = button(view, "archive");
			pointer(trigger, "pointerenter");
			await expect.poll(state(element)).toBe("open");
			pointer(trigger, "pointerleave");
			await wait(50);
			expect(isOpen(element)).toBe(true);
			pointer(element, "pointerenter");
			await wait(GRACE + 200);
			expect(isOpen(element)).toBe(true);
			pointer(element, "pointerleave");
			await expect.poll(state(element)).toBe("closed");
		},
	);

	it(
		"tooltip/persistent keeps it open while its trigger has hover or focus",
		interactive,
		async () => {
			const view = await mountScenario(TooltipCase, "default");
			const element = tip(view);
			const trigger = button(view, "archive");
			trigger.focus();
			pointer(trigger, "pointerenter");
			pointer(trigger, "pointerleave");
			await wait(1500);
			expect(state(element)()).toBe("open");

			pointer(trigger, "pointerenter");
			trigger.blur();
			await wait(GRACE + 200);
			expect(state(element)()).toBe("open");
			pointer(trigger, "pointerleave");
			await expect.poll(state(element)).toBe("closed");
		},
	);

	it(
		"tooltip/dismiss-with-escape closes it, and leaves focus and the pointer alone",
		interactive,
		async () => {
			const view = await mountScenario(TooltipCase, "default");
			const element = tip(view);
			await userEvent.tab();
			await expect.poll(state(element)).toBe("open");
			await userEvent.keyboard("{Escape}");
			await expect.poll(state(element)).toBe("closed");
			expect(document.activeElement).toBe(button(view, "archive"));

			// After a hover, wherever focus is.
			button(view, "next").focus();
			await wait(SKIP_DELAY);
			await userEvent.hover(button(view, "archive"));
			await expect.poll(state(element)).toBe("open");
			await userEvent.keyboard("{Escape}");
			await expect.poll(state(element)).toBe("closed");
			expect(document.activeElement).toBe(button(view, "next"));
		},
	);

	it(
		"tooltip/contain-escape keeps the key press that closes it from everything around it",
		interactive,
		async () => {
			const view = await mountScenario(TooltipCase, "default");
			const element = tip(view);
			const escapes: Array<string> = [];
			const listen = (event: KeyboardEvent) => {
				if (event.key === "Escape") {
					escapes.push((event.currentTarget as Element).localName);
				}
			};
			// On the trigger's parent, in both phases, and on the body.
			const ancestor = view.container;
			ancestor.addEventListener("keydown", listen);
			ancestor.addEventListener("keydown", listen, true);
			document.body.addEventListener("keydown", listen);
			// Its default action is canceled too, which is what keeps a native `<dialog>` open.
			const canceled: Array<boolean> = [];
			const record = (event: KeyboardEvent) => {
				queueMicrotask(() => canceled.push(event.defaultPrevented));
			};
			window.addEventListener("keydown", record, true);
			try {
				button(view, "archive").focus();
				await expect.poll(state(element)).toBe("open");
				canceled.length = 0;
				await userEvent.keyboard("{Escape}");
				await expect.poll(state(element)).toBe("closed");
				expect(escapes).toEqual([]);

				// With no tooltip open, `Escape` is theirs again.
				await userEvent.keyboard("{Escape}");
				expect(escapes).toEqual(["div", "div", "body"]);
			} finally {
				document.body.removeEventListener("keydown", listen);
				window.removeEventListener("keydown", record, true);
			}
		},
	);

	it("tooltip/contain-escape keeps a native dialog around it open", interactive, async () => {
		const dialog = add('<dialog><button id="inside">Archive</button></dialog>');
		const view = await mount(TooltipCase, { props: { scenario: "alone", trigger: "inside" } });
		const element = tip(view);
		// The dialog gives focus to its first control as it opens.
		(dialog as HTMLDialogElement).showModal();
		await expect.poll(state(element)).toBe("open");
		await userEvent.keyboard("{Escape}");
		await expect.poll(state(element)).toBe("closed");
		expect(dialog.hasAttribute("open")).toBe(true);
		await userEvent.keyboard("{Escape}");
		await expect.poll(() => dialog.hasAttribute("open")).toBe(false);
	});

	it(
		"tooltip/no-touch never opens it on a tap, until the next key press",
		interactive,
		async () => {
			const view = await mountScenario(TooltipCase, "default");
			const element = tip(view);
			const trigger = button(view, "archive");
			pointer(trigger, "pointerenter", "touch");
			pointer(trigger, "pointerdown", "touch");
			trigger.focus();
			await wait(SETTLED);
			expect(state(element)()).toBe("closed");
			trigger.blur();

			// A tap somewhere else that moves focus to the trigger, as closing a dialog does.
			pointer(button(view, "next"), "pointerdown", "touch");
			trigger.focus();
			expect(state(element)()).toBe("closed");
			trigger.blur();

			await userEvent.tab();
			expect(document.activeElement).not.toBe(document.body);
			trigger.blur();
			trigger.focus();
			await expect.poll(state(element)).toBe("open");
		},
	);

	it(
		"tooltip/yields-to-popup stays closed while its trigger's popup is open, and on the focus it gives back",
		interactive,
		async () => {
			const view = await mount(TooltipCase, { props: { expanded: false } });
			const element = tip(view);
			const trigger = button(view, "archive");
			trigger.focus();
			await expect.poll(state(element)).toBe("open");

			// Its menu opens, and marks its trigger expanded.
			trigger.setAttribute("aria-expanded", "true");
			await expect.poll(state(element)).toBe("closed");
			pointer(trigger, "pointerenter");
			await wait(SETTLED);
			expect(state(element)()).toBe("closed");
			pointer(trigger, "pointerleave");

			// The menu gives focus back as it closes: while its trigger still says it's expanded,
			trigger.blur();
			trigger.focus();
			expect(isOpen(element)).toBe(false);
			// right after it stops saying so, and a moment later.
			trigger.blur();
			trigger.setAttribute("aria-expanded", "false");
			trigger.focus();
			expect(isOpen(element)).toBe(false);
			trigger.blur();
			await wait(20);
			trigger.focus();
			expect(isOpen(element)).toBe(false);

			// The next focus is people's own.
			trigger.blur();
			await wait(GRACE);
			trigger.focus();
			await expect.poll(state(element)).toBe("open");
		},
	);

	it(
		"tooltip/top-layer opens it over everything, in a parent that clips",
		interactive,
		async () => {
			const view = await mountScenario(TooltipCase, "default");
			const element = tip(view);
			view.container.style.cssText =
				"overflow: hidden; height: 120px; position: relative; z-index: 0";
			button(view, "archive").focus();
			await expect.poll(state(element)).toBe("open");
			expect(isOpen(element)).toBe(true);
			const { x, y, width, height } = element.getBoundingClientRect();
			const cover = add("<div></div>");
			cover.style.cssText = "position: fixed; inset: 0; z-index: 2147483647";
			expect(document.elementFromPoint(x + width / 2, y + height / 2)).toBe(element);
		},
	);

	it(
		"tooltip/flips opens it beside its trigger, and on the other side when there's no room",
		interactive,
		async () => {
			const view = await mountScenario(TooltipCase, "default");
			const element = tip(view);
			const trigger = button(view, "archive");
			const gaps = () => {
				const from = trigger.getBoundingClientRect();
				const to = element.getBoundingClientRect();
				return {
					side: element.getAttribute("data-side"),
					gap: to.y < from.y ? from.top - to.bottom : to.top - from.bottom,
					centered: Math.abs(to.x + to.width / 2 - (from.x + from.width / 2)) < 1,
				};
			};
			trigger.focus();
			await expect.poll(gaps).toEqual({ side: "top", gap: 8, centered: true });
			trigger.blur();
			view.container.style.cssText = `margin-top: -${trigger.getBoundingClientRect().top - 10}px`;
			trigger.focus();
			await expect.poll(gaps).toEqual({ side: "bottom", gap: 8, centered: true });
		},
	);

	it(
		"tooltip/points-at-trigger puts the arrow on the edge that faces the trigger, after a flip too",
		interactive,
		async () => {
			for (const placement of ["top", "bottom", "start", "end"] as const) {
				// Short, so there's room for it on either side of the trigger, wherever RTL puts that.
				const view = await mount(TooltipCase, { props: { placement, label: "Archived" } });
				const element = tip(view);
				const trigger = button(view, "archive");
				/** The side the arrow sits on, the one it points to and how far off center it is. */
				const pointing = () => {
					const arrow = element.querySelector('[data-slot="arrow"]')!;
					const at = arrowBox(element);
					const box = element.getBoundingClientRect();
					const from = trigger.getBoundingClientRect();
					const style = getComputedStyle(arrow);
					const inner = getComputedStyle(arrow, "::after");
					const colored = (part: CSSStyleDeclaration) =>
						(["Top", "Right", "Bottom", "Left"] as const)
							.filter((edge) => {
								const color = part[`border${edge}Color`];
								return (
									part[`border${edge}Width`] !== "0px" &&
									color !== "rgba(0, 0, 0, 0)" &&
									color !== "transparent"
								);
							})
							.join();
					const across = ["top", "bottom"].includes(element.getAttribute("data-side")!);
					const offset = across
						? at.x + at.width / 2 - (from.x + from.width / 2)
						: at.y + at.height / 2 - (from.y + from.height / 2);
					// The arrow starts over the tooltip's 1px border, and ends past it.
					const edge = {
						top: at.top - box.bottom,
						bottom: box.top - at.bottom,
						left: at.left - box.right,
						right: box.left - at.right,
					}[element.getAttribute("data-side") as "top" | "bottom" | "left" | "right"];
					return {
						side: element.getAttribute("data-side"),
						base: [colored(style), colored(inner)],
						overBorder: Math.round(edge),
						centered: Math.abs(offset) < 1,
					};
				};
				// A triangle's colored border is its base, so its point is across from it.
				const expected = {
					top: { side: "top", base: ["Top", "Top"], overBorder: -1, centered: true },
					bottom: { side: "bottom", base: ["Bottom", "Bottom"], overBorder: -1, centered: true },
					start: { side: "left", base: ["Left", "Left"], overBorder: -1, centered: true },
					end: { side: "right", base: ["Right", "Right"], overBorder: -1, centered: true },
				};
				const opposite = { top: "bottom", bottom: "top", start: "end", end: "start" } as const;

				trigger.focus();
				await expect.poll(pointing).toEqual(expected[placement]);
				trigger.blur();

				// Against the edge it opens toward, where there's no room for it.
				const from = trigger.getBoundingClientRect();
				view.container.style.translate = {
					top: `0 ${10 - from.top}px`,
					bottom: `0 ${innerHeight - 10 - from.bottom}px`,
					start: `${10 - from.left}px 0`,
					end: `${innerWidth - 10 - from.right}px 0`,
				}[placement];
				trigger.focus();
				await expect.poll(pointing).toEqual(expected[opposite[placement]]);
				trigger.blur();

				// Start and end are mirrored in RTL.
				view.container.style.translate = "";
				view.container.dir = "rtl";
				// So the side is this opening's, not the last one's.
				element.removeAttribute("data-side");
				trigger.focus();
				const mirrored = { ...opposite, top: "top", bottom: "bottom" } as const;
				await expect.poll(pointing).toEqual(expected[mirrored[placement]]);
				await view.unmount();
			}
		},
	);

	it(
		"tooltip/points-at-trigger keeps pointing at the trigger as the tooltip slides",
		interactive,
		async () => {
			const view = await mountScenario(TooltipCase, "default");
			const element = tip(view);
			const trigger = button(view, "archive");
			view.container.style.translate = `${2 - trigger.getBoundingClientRect().left}px 0`;
			trigger.focus();
			await expect.poll(() => element.getBoundingClientRect().x).toBe(8);
			const from = trigger.getBoundingClientRect();
			const at = arrowBox(element);
			expect(Math.abs(at.x + at.width / 2 - (from.x + from.width / 2))).toBeLessThan(1);
		},
	);

	it("sets the gap from --tooltip--offset, on every opening", interactive, async () => {
		const view = await mountScenario(TooltipCase, "id");
		const element = tip(view);
		const trigger = button(view, "archive");
		const gap = () => trigger.getBoundingClientRect().top - element.getBoundingClientRect().bottom;
		const reader = document.createElement("style");
		document.head.append(reader);
		added.push(reader);
		for (const [css, expected] of [
			["", 8],
			[".wide { --tooltip--offset: 1.25rem }", 20],
			[".wide { --tooltip--offset: 1.25rem }", 20],
			["", 8],
		] as const) {
			reader.textContent = css;
			trigger.focus();
			await expect.poll(gap).toBe(expected);
			trigger.blur();
			await expect.poll(state(element)).toBe("closed");
		}
	});

	it("tooltip/reduced-motion fades in, without growing or moving", interactive, async () => {
		// The test browser prefers reduced motion. The theme's reset stops every transition then, so
		// the recipe's declarations alone don't show that the fade runs.
		expect(matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(true);
		const view = await mountScenario(TooltipCase, "default");
		const element = tip(view);
		// The harness turns every transition off too, with a stylesheet of its own.
		const still = [...document.querySelectorAll("style")].filter(
			(style) => style !== sheet && style.textContent.includes("transition: none !important"),
		);
		expect(still).toHaveLength(1);
		still[0]!.disabled = true;
		try {
			button(view, "archive").focus();
			const running = element.getAnimations() as Array<CSSTransition>;
			expect(
				running.map(({ transitionProperty, effect }) => ({
					property: transitionProperty,
					duration: effect?.getComputedTiming().duration,
					from: (effect as KeyframeEffect).getKeyframes()[0]?.opacity,
				})),
			).toEqual([{ property: "opacity", duration: 150, from: "0" }]);
			expect(getComputedStyle(element).scale).toBe("none");
			await Promise.all(running.map((animation) => animation.finished));
			expect(getComputedStyle(element).opacity).toBe("1");
		} finally {
			still[0]!.disabled = false;
		}
	});

	it(
		"tooltip/wraps wraps long text at 32ch, and tooltip/contrast holds its colors",
		interactive,
		async () => {
			const label = "Archived projects stay in search, and you can restore one whenever you like";
			const view = await mount(TooltipCase, { props: { label } });
			const element = tip(view);
			button(view, "archive").focus();
			await expect.poll(state(element)).toBe("open");
			const style = getComputedStyle(element);
			expect(element.offsetHeight).toBeGreaterThan(2 * Number.parseFloat(style.lineHeight));
			expect(element.scrollWidth).toBeLessThanOrEqual(element.clientWidth);
			await expect.element(view.locator).toHaveNoAxeViolations();
		},
	);

	it("trigger id: on an element that takes focus", interactive, async () => {
		const trigger = add('<a id="outside" href="#outside">Archive <b tabindex="-1">it</b></a>');
		const view = await mount(TooltipCase, { props: { scenario: "alone", trigger: "outside" } });
		await expect.poll(() => trigger.getAttribute("aria-describedby")).toBe("outside-tooltip");
		trigger.focus();
		await expect.poll(state(tip(view))).toBe("open");
	});

	it(
		"trigger id: on an element that can't take focus, with the trigger inside it",
		interactive,
		async () => {
			const host = add(
				'<span id="outside"><i>Icon</i><button>Archive</button><button>More</button></span>',
			);
			const view = await mount(TooltipCase, { props: { scenario: "alone", trigger: "outside" } });
			const trigger = host.querySelector("button")!;
			expect(trigger.getAttribute("aria-describedby")).toBe("outside-tooltip");
			expect(host.hasAttribute("aria-describedby")).toBe(false);
			trigger.focus();
			await expect.poll(state(tip(view))).toBe("open");
		},
	);

	it(
		"trigger id: on a host and on the button inside it, as Angular leaves a static id",
		interactive,
		async () => {
			const host = add(
				'<uf-i-button id="outside" style="display: contents"><button id="outside">Archive</button></uf-i-button>',
			);
			host.style.position = "static";
			// No warning: the harness fails a test on any console output it doesn't allow.
			const view = await mount(TooltipCase, { props: { scenario: "alone", trigger: "outside" } });
			const trigger = host.querySelector("button")!;
			expect(trigger.getAttribute("aria-describedby")).toBe("outside-tooltip");
			trigger.focus();
			await expect.poll(state(tip(view))).toBe("open");
			expect(tip(view).getBoundingClientRect().width).toBeGreaterThan(0);
		},
	);

	it("trigger id: on no element, which warns", interactive, async () => {
		const warning = /\[ITooltip\] no element has the id "outside"/;
		allowConsole(warning, "The case names a trigger that isn't in the page.");
		const view = await mount(TooltipCase, { props: { scenario: "alone", trigger: "outside" } });
		await expect
			.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
			.toHaveLength(1);
		expect(state(tip(view))()).toBe("closed");

		// It keeps watching.
		const trigger = add('<button id="outside">Archive</button>');
		await expect.poll(() => trigger.getAttribute("aria-describedby")).toBe("outside-tooltip");
	});

	it("trigger id: on two elements, which warns and takes the first", interactive, async () => {
		const warning = /\[ITooltip\] 2 elements have the id "outside"/;
		allowConsole(warning, "The case gives two elements one id.");
		const first = add('<button id="outside">Archive</button>');
		const second = add('<button id="outside">Delete</button>');
		const view = await mount(TooltipCase, { props: { scenario: "alone", trigger: "outside" } });
		await expect
			.poll(() => capturedConsole().filter((entry) => warning.test(entry.message)))
			.toHaveLength(1);
		expect(first.getAttribute("aria-describedby")).toBe("outside-tooltip");
		expect(second.hasAttribute("aria-describedby")).toBe(false);
		first.focus();
		await expect.poll(state(tip(view))).toBe("open");
	});

	it("trigger id: on an element that comes after the Tooltip mounts", interactive, async () => {
		allowConsole(/\[ITooltip\] no element has the id/, "The trigger comes later.");
		const view = await mount(TooltipCase, { props: { scenario: "alone", trigger: "outside" } });
		const trigger = add("<button>Archive</button>");
		await wait(0);
		expect(trigger.hasAttribute("aria-describedby")).toBe(false);
		trigger.id = "outside";
		await expect.poll(() => trigger.getAttribute("aria-describedby")).toBe("outside-tooltip");
		trigger.focus();
		await expect.poll(state(tip(view))).toBe("open");
	});

	it("trigger id: on another element, once the trigger is replaced", interactive, async () => {
		const old = add('<button id="outside">Archive</button>');
		const view = await mount(TooltipCase, { props: { scenario: "alone", trigger: "outside" } });
		const element = tip(view);
		pointer(old, "pointerenter");
		await expect.poll(state(element)).toBe("open");

		const next = add('<button id="outside">Restore</button>');
		old.remove();
		await expect.poll(state(element)).toBe("closed");
		expect(next.getAttribute("aria-describedby")).toBe("outside-tooltip");
		// The old one opens nothing any more.
		pointer(old, "pointerenter");
		await wait(SETTLED);
		expect(state(element)()).toBe("closed");
		next.focus();
		await expect.poll(state(element)).toBe("open");
	});

	it("trigger id: changed by a new trigger prop", interactive, async () => {
		const view = await mount(TooltipCase, { props: { describedby: "own", trigger: "archive" } });
		const archive = button(view, "archive");
		const next = button(view, "next");
		await expect.poll(() => archive.getAttribute("aria-describedby")).toBe("own archive-tooltip");
		await view.rerender({ describedby: "own", trigger: "next" });
		await view.expectParity("retargeted");
		expect(archive.getAttribute("aria-describedby")).toBe("own");
		expect(next.getAttribute("aria-describedby")).toBe("next-tooltip");
		expect(tip(view).id).toBe("next-tooltip");
		archive.focus();
		expect(state(tip(view))()).toBe("closed");
		next.focus();
		await expect.poll(state(tip(view))).toBe("open");
	});

	it("trigger id: with an id of the Tooltip's own", interactive, async () => {
		const view = await mount(TooltipCase, {
			props: { scenario: "id", describedby: "own", trigger: "archive" },
		});
		const archive = button(view, "archive");
		const next = button(view, "next");
		await expect.poll(() => archive.getAttribute("aria-describedby")).toBe("own hint");
		expect(document.getElementById("archive-tooltip")).toBeNull();
		await view.rerender({ scenario: "id", describedby: "own", trigger: "next" });
		await view.expectParity("id-retargeted");
		expect(archive.getAttribute("aria-describedby")).toBe("own");
		expect(next.getAttribute("aria-describedby")).toBe("hint");
	});

	it("finds its trigger inside its own shadow root, and never outside it", async () => {
		// The harness mounts into the document, so this connects an element the way `ITooltipBase` does.
		// The quote is one the warning's selector has to escape.
		const id = 'a"b';
		const outside = add("<button>Outside</button>");
		const root = add("<div></div>").attachShadow({ mode: "open" });
		root.innerHTML = '<button>Inside</button><span id="hint" role="tooltip">Hint</span>';
		const inside = root.querySelector("button")!;
		const element = root.querySelector("span")!;
		outside.id = id;
		inside.id = id;
		connectTooltip(element, id);
		try {
			expect(triggerProblem(element, id)).toBeUndefined();
			expect(inside.getAttribute("aria-describedby")).toBe("hint");
			expect(outside.hasAttribute("aria-describedby")).toBe(false);
			outside.focus();
			expect(isOpen(element)).toBe(false);
			inside.focus();
			expect(isOpen(element)).toBe(true);

			// It watches the shadow root as well.
			const next = inside.cloneNode(true) as HTMLElement;
			next.removeAttribute("aria-describedby");
			inside.replaceWith(next);
			await expect.poll(() => next.getAttribute("aria-describedby")).toBe("hint");
			expect(isOpen(element)).toBe(false);
		} finally {
			disconnectTooltip(element);
		}
	});

	it("lets go of everything once it unmounts, while it's open", interactive, async () => {
		const trigger = add('<button id="outside" aria-describedby="own">Archive</button>');
		const view = await mount(TooltipCase, { props: { scenario: "alone", trigger: "outside" } });
		trigger.focus();
		await expect.poll(state(tip(view))).toBe("open");
		await view.unmount();
		expect(trigger.getAttribute("aria-describedby")).toBe("own");
		const escapes: Array<string> = [];
		const listen = (event: KeyboardEvent) => escapes.push(event.key);
		document.body.addEventListener("keydown", listen);
		await userEvent.keyboard("{Escape}");
		document.body.removeEventListener("keydown", listen);
		expect(escapes).toEqual(["Escape"]);
		trigger.blur();
		trigger.focus();
		expect(document.querySelector(":popover-open")).toBeNull();
	});
});
