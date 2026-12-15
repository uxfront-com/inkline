import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { afterEach, expect } from "vitest";

import { physicalSide, startPosition } from "../../../src/floating/position";
import type { PositionOptions } from "../../../src/floating/position";
import PositionCase from "./PositionCase.uf.tsx";

const stops: Array<() => void> = [];

/** Mounts the harness, shows its floating element in the top layer and places it. */
async function place(options: PositionOptions & { withArrow?: boolean }, style = "") {
	const { withArrow = false, ...position } = options;
	const view = await mountScenario(PositionCase, "default");
	const part = (name: string) =>
		view.container.querySelector<HTMLElement>(`[data-testid="${name}"]`)!;
	const reference = part("reference");
	const floating = part("floating");
	const arrow = part("arrow");
	reference.style.cssText += style;
	floating.setAttribute("popover", "manual");
	floating.showPopover();
	const stop = startPosition(reference, floating, {
		...position,
		arrow: withArrow ? arrow : undefined,
	});
	stops.push(stop);
	await expect.poll(() => floating.hasAttribute("data-side")).toBe(true);
	return {
		reference,
		floating,
		arrow,
		stop,
		side: () => floating.getAttribute("data-side"),
		/** Where the floating element is, from its reference's corner. */
		at: () => {
			const from = reference.getBoundingClientRect();
			const to = floating.getBoundingClientRect();
			return { x: to.x - from.x, y: to.y - from.y };
		},
		/** The middle of an element, along the x axis. */
		middle: (element: HTMLElement) => {
			const { x, width } = element.getBoundingClientRect();
			return x + width / 2;
		},
	};
}

afterEach(() => {
	for (const stop of stops.splice(0)) {
		stop();
	}
});

describeTargets("floating/position", () => {
	it("mirrors start and end in RTL, and leaves top and bottom", async () => {
		const view = await mountScenario(PositionCase, "default");
		await view.expectParity("default");
		const sides = (direction: string) =>
			(["top", "bottom", "start", "end"] as const).map((placement) =>
				physicalSide(placement, direction),
			);
		expect(sides("ltr")).toEqual(["top", "bottom", "left", "right"]);
		expect(sides("rtl")).toEqual(["top", "bottom", "right", "left"]);
	});

	// The reference is 100 by 40, and the floating element 160 by 30.
	for (const [placement, side, at] of [
		["top", "top", { x: -30, y: -38 }],
		["bottom", "bottom", { x: -30, y: 48 }],
		["start", "left", { x: -168, y: 5 }],
		["end", "right", { x: 108, y: 5 }],
	] as const) {
		it(`places it on the ${placement}, centered and the offset away`, async () => {
			const placed = await place({ placement, offset: 8 });
			expect(placed.side()).toBe(side);
			expect(placed.at()).toEqual(at);
		});
	}

	it("places start on the right in RTL, whatever insets the browser gives a popover", async () => {
		const placed = await place({ placement: "start", offset: 8 }, "; direction: rtl");
		expect(placed.side()).toBe("right");
		expect(placed.at()).toEqual({ x: 108, y: 5 });

		// `right: 0`, from the browser's stylesheet, wins over `left` in an RTL page.
		document.documentElement.dir = "rtl";
		try {
			expect(placed.at()).toEqual({ x: 108, y: 5 });
		} finally {
			document.documentElement.removeAttribute("dir");
		}
	});

	it("flips to the opposite side while its own has no room, and back", async () => {
		const placed = await place({ placement: "top", offset: 8, padding: 8 }, "; top: 40px");
		// 40px over the reference, and it takes 46: itself, the offset and the padding.
		expect(placed.side()).toBe("bottom");
		expect(placed.at()).toEqual({ x: -30, y: 48 });

		placed.reference.style.top = "46px";
		await expect.poll(placed.side).toBe("top");
		expect(placed.at()).toEqual({ x: -30, y: -38 });
	});

	it("goes above or below when neither of its two sides has room", async () => {
		const placed = await place(
			{ placement: "start", offset: 8, padding: 8 },
			"; left: 100px; right: 100px; width: auto",
		);
		expect(placed.side()).toBe("top");

		placed.reference.style.top = "0";
		await expect.poll(placed.side).toBe("bottom");
	});

	it("is never wider than the viewport, or than its own limit", async () => {
		const placed = await place({ placement: "top", offset: 8, padding: 8 });
		const { floating } = placed;
		placed.stop();
		floating.style.width = "5000px";
		stops.push(startPosition(placed.reference, floating, { placement: "top", padding: 8 }));
		const { clientWidth } = document.documentElement;
		await expect.poll(() => floating.getBoundingClientRect().x).toBe(8);
		expect(floating.getBoundingClientRect().right).toBe(clientWidth - 8);
		stops.pop()!();

		floating.style.maxWidth = "200px";
		stops.push(startPosition(placed.reference, floating, { placement: "top", padding: 8 }));
		expect(floating.offsetWidth).toBe(200);
		stops.pop()!();
		expect(floating.style.maxWidth).toBe("200px");
	});

	it("slides along its side to stay inside the viewport, and its arrow keeps pointing at the reference", async () => {
		const placed = await place(
			{ placement: "top", offset: 8, padding: 8, withArrow: true },
			"; left: 10px",
		);
		expect(placed.side()).toBe("top");
		expect(placed.floating.getBoundingClientRect().x).toBe(8);
		expect(placed.middle(placed.arrow)).toBe(placed.middle(placed.reference));
		expect(placed.arrow.style.top).toBe("");
	});

	it("stops the arrow where the rounded corner starts", async () => {
		const placed = await place(
			{ placement: "bottom", padding: 8, withArrow: true },
			"; left: 0; width: 10px",
		);
		const inner = placed.floating.getBoundingClientRect().x + placed.floating.clientLeft;
		// The corner's radius is 10px.
		expect(placed.arrow.getBoundingClientRect().x - inner).toBe(10);
	});

	it("follows its reference until it's stopped, and then stays where it was", async () => {
		const placed = await place({ placement: "bottom" });
		placed.reference.style.top = "240px";
		await expect.poll(() => placed.floating.getBoundingClientRect().y).toBe(280);

		placed.stop();
		// Nothing measures it any more: a listener left behind would, on each scroll and resize.
		let measured = 0;
		placed.reference.getBoundingClientRect = () => {
			measured += 1;
			return Element.prototype.getBoundingClientRect.call(placed.reference);
		};
		placed.reference.style.top = "200px";
		window.dispatchEvent(new Event("scroll"));
		window.dispatchEvent(new Event("resize"));
		await new Promise((resolve) => setTimeout(resolve, 200));
		expect(placed.floating.getBoundingClientRect().y).toBe(280);
		expect(placed.side()).toBe("bottom");
		expect(measured).toBe(0);
	});
});
