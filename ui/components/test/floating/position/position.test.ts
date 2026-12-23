import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { afterEach, describe, expect } from "vitest";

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

	describe("align", () => {
		// The reference is 100 by 40, and the floating element 160 by 30.
		for (const [placement, side, at] of [
			["top", "top", { x: 0, y: -38 }],
			["bottom", "bottom", { x: 0, y: 48 }],
			["start", "left", { x: -168, y: 0 }],
			["end", "right", { x: 108, y: 0 }],
		] as const) {
			it(`lines ${placement} up with the reference's start edge, or its top`, async () => {
				const placed = await place({ placement, offset: 8, align: "start" });
				expect(placed.side()).toBe(side);
				expect(placed.at()).toEqual(at);
			});
		}

		it("lines it up with the right edge in RTL, whatever direction the floating element has", async () => {
			const placed = await place(
				{ placement: "bottom", offset: 8, align: "start" },
				"; direction: rtl",
			);
			// The right edges meet: 100 - 160.
			expect(placed.at()).toEqual({ x: -60, y: 48 });

			placed.stop();
			placed.floating.style.direction = "rtl";
			stops.push(
				startPosition(placed.reference, placed.floating, {
					placement: "bottom",
					offset: 8,
					align: "start",
				}),
			);
			await expect.poll(placed.at).toEqual({ x: -60, y: 48 });
		});

		it("keeps its edge after a flip", async () => {
			const placed = await place(
				{ placement: "top", offset: 8, padding: 8, align: "start" },
				"; top: 40px",
			);
			expect(placed.side()).toBe("bottom");
			expect(placed.at()).toEqual({ x: 0, y: 48 });
		});

		it("keeps its edge with fitHeight, after a flip too", async () => {
			const placed = await place(
				{ placement: "bottom", offset: 8, padding: 16, fitHeight: true, align: "start" },
				`; top: ${document.documentElement.clientHeight - 60}px`,
			);
			expect(placed.side()).toBe("top");
			expect(placed.at()).toEqual({ x: 0, y: -38 });
		});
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

	// The reference is 40px tall and 200px from the top.
	describe("fitHeight", () => {
		/** Places a floating element `height` pixels tall, with the reference's `top` at `top`. */
		async function fit(options: Partial<PositionOptions>, height: number, style = "") {
			const placed = await place({ placement: "top", offset: 8, padding: 16 }, style);
			stops.pop()!();
			const { floating, reference } = placed;
			floating.style.height = `${height}px`;
			floating.removeAttribute("data-side");
			stops.push(
				startPosition(reference, floating, {
					placement: "bottom",
					offset: 8,
					padding: 16,
					fitHeight: true,
					...options,
				}),
			);
			await expect.poll(() => floating.hasAttribute("data-side")).toBe(true);
			return placed;
		}
		const { clientHeight, clientWidth } = document.documentElement;

		it("leaves one that fits at its own height, on its side", async () => {
			const { floating, side } = await fit({}, 30);
			expect(side()).toBe("bottom");
			expect(floating.offsetHeight).toBe(30);
		});

		it("flips to the opposite side when that one fits it", async () => {
			const { floating, side } = await fit({}, 100, `; top: ${clientHeight - 60}px`);
			expect(side()).toBe("top");
			expect(floating.offsetHeight).toBe(100);
		});

		it("shrinks one that fits neither side on the one with more room", async () => {
			const low = await fit({}, 5000, `; top: ${clientHeight - 140}px`);
			expect(low.side()).toBe("top");
			expect(low.floating.getBoundingClientRect().top).toBe(16);
			expect(low.floating.getBoundingClientRect().bottom).toBe(clientHeight - 148);

			const high = await fit({ placement: "top" }, 5000, "; top: 100px");
			expect(high.side()).toBe("bottom");
			expect(high.floating.getBoundingClientRect().top).toBe(148);
			expect(high.floating.getBoundingClientRect().bottom).toBe(clientHeight - 16);
		});

		it("is never taller than the viewport beside its reference", async () => {
			const { floating, side } = await fit({ placement: "end" }, 5000);
			expect(side()).toBe("right");
			expect(floating.getBoundingClientRect().top).toBe(16);
			expect(floating.getBoundingClientRect().bottom).toBe(clientHeight - 16);
		});

		it("goes below or above when neither side has its width", async () => {
			const { floating, side } = await fit(
				{ placement: "start" },
				5000,
				`; left: 100px; width: ${clientWidth - 200}px; top: 100px`,
			);
			expect(side()).toBe("bottom");
			expect(floating.getBoundingClientRect().top).toBe(148);
		});

		it("grows back as it gets room, and keeps its own limit", async () => {
			const { floating, reference } = await fit({}, 5000, "; top: 200px");
			expect(floating.offsetHeight).toBe(clientHeight - 264);
			reference.style.top = "100px";
			await expect.poll(() => floating.offsetHeight).toBe(clientHeight - 164);
			floating.style.height = "40px";
			await expect.poll(() => floating.offsetHeight).toBe(40);
			stops.pop()!();
			expect(floating.style.maxHeight).toBe("");
		});

		it("reads a limit of its own again as the viewport changes it", async () => {
			const style = document.createElement("style");
			style.textContent = '[data-testid="floating"] { max-height: var(--limit, 60px) }';
			document.head.append(style);
			try {
				const { floating, reference } = await fit({}, 5000);
				expect(floating.offsetHeight).toBe(60);
				style.textContent = '[data-testid="floating"] { max-height: 90px }';
				reference.style.top = "190px";
				await expect.poll(() => floating.offsetHeight).toBe(90);
			} finally {
				style.remove();
			}
		});

		it("grows with its content and no resize loop, which the browser reports as an error", async () => {
			const errors: Array<string> = [];
			const onError = (event: ErrorEvent) => {
				errors.push(event.message);
				event.preventDefault();
			};
			window.addEventListener("error", onError);
			try {
				const { floating, reference } = await fit({}, 30);
				for (const top of [180, 160, 140]) {
					reference.style.top = `${top}px`;
					floating.style.height = `${5000 + top}px`;
					await expect.poll(() => floating.offsetHeight).toBe(clientHeight - top - 64);
					floating.style.height = "30px";
					await expect.poll(() => floating.offsetHeight).toBe(30);
				}
			} finally {
				window.removeEventListener("error", onError);
			}
			expect(errors).toEqual([]);
		});

		it("keeps what people scrolled to as it's placed again", async () => {
			const { floating, reference } = await fit({}, 5000);
			const body = document.createElement("div");
			body.style.cssText = "height: 100%; overflow: auto";
			body.innerHTML = '<div style="height: 6000px"></div>';
			floating.prepend(body);
			floating.style.cssText += "; height: auto; display: flex; flex-direction: column";
			reference.style.top = "190px";
			await expect.poll(() => floating.getBoundingClientRect().top).toBe(238);
			body.scrollTop = 300;
			reference.style.top = "180px";
			await expect.poll(() => floating.getBoundingClientRect().top).toBe(228);
			expect(body.scrollTop).toBe(300);
		});
	});

	it("puts its start corner at a point on an element, in that element's direction, and follows it", async () => {
		const placed = await place({ placement: "bottom", align: "start" });
		placed.stop();
		const { reference, floating, at } = placed;
		const point = {
			contextElement: reference,
			getBoundingClientRect: () => {
				const { x, y } = reference.getBoundingClientRect();
				return new DOMRect(x + 30, y + 10, 0, 0);
			},
		};
		let stop = startPosition(point, floating, { placement: "bottom", align: "start" });
		stops.push(() => stop());
		await expect.poll(at).toEqual({ x: 30, y: 10 });
		reference.style.left = "240px";
		await expect.poll(() => floating.getBoundingClientRect().x).toBe(270);

		stop();
		reference.style.direction = "rtl";
		stop = startPosition(point, floating, { placement: "bottom", align: "start" });
		// Its right edge is at the point: 30 - 160.
		await expect.poll(at).toEqual({ x: -130, y: 10 });
	});

	it("covers its reference when asked to, over its corner on either axis or back into view on both", async () => {
		const { clientWidth, clientHeight } = document.documentElement;
		const cover = { placement: "bottom", align: "start", padding: 8, cover: true } as const;
		const point = "; width: 0px; height: 0px";
		const corner = await place(
			cover,
			`${point}; left: ${clientWidth - 20}px; top: ${clientHeight - 20}px`,
		);
		// Its far corner is at the point: it's 160 by 30.
		await expect.poll(corner.at).toEqual({ x: -160, y: -30 });
		corner.stop();

		// Too tall for either side of the point, it keeps its height and slides over it.
		corner.reference.style.top = `${clientHeight / 2}px`;
		corner.floating.style.height = `${clientHeight - 40}px`;
		stops.push(startPosition(corner.reference, corner.floating, cover));
		await expect
			.poll(() => {
				const { top, bottom, height } = corner.floating.getBoundingClientRect();
				return [height, top >= 8, bottom <= clientHeight - 8];
			})
			.toEqual([clientHeight - 40, true, true]);
	});

	describe("matchWidth", () => {
		it("leaves the width alone without it", async () => {
			const { floating } = await place({ placement: "bottom" }, "; width: 240px");
			expect(floating.getBoundingClientRect().width).toBe(160);
		});

		it("makes it as wide as a wider reference, and keeps a wider one as it is", async () => {
			const wide = await place({ placement: "bottom", matchWidth: true }, "; width: 240px");
			expect(wide.floating.getBoundingClientRect().width).toBe(240);
			wide.stop();
			const narrow = await place({ placement: "bottom", matchWidth: true });
			expect(narrow.floating.getBoundingClientRect().width).toBe(160);
		});

		it("follows the reference as it grows, and lets go once it's stopped", async () => {
			const { floating, reference, stop } = await place(
				{ placement: "bottom", matchWidth: true },
				"; width: 240px",
			);
			reference.style.width = "300px";
			await expect.poll(() => floating.getBoundingClientRect().width).toBe(300);
			stop();
			expect(floating.getBoundingClientRect().width).toBe(160);
		});

		it("is never wider than the viewport allows", async () => {
			const { clientWidth } = document.documentElement;
			const { floating } = await place(
				{ placement: "bottom", padding: 16, matchWidth: true },
				`; left: 0px; width: ${clientWidth + 400}px`,
			);
			expect(floating.getBoundingClientRect().width).toBe(clientWidth - 32);
		});
	});
});
