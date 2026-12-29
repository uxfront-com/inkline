import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { afterEach, expect } from "vitest";
import { page, userEvent } from "vitest/browser";

import { emulate } from "../../slider/pointer";
import { button, find, messages, part, useRecipes } from "../page";
import type { Page } from "../page";
import ChatMessageCase from "./ChatMessageCase.uf.tsx";

const PHONE = 320;

useRecipes();
afterEach(async () => {
	await emulate();
	document.documentElement.style.overflowWrap = "";
	if (window.innerWidth === PHONE) {
		await page.viewport(1024, 768);
	}
});

const box = (element: HTMLElement) => element.getBoundingClientRect();
const boxOf = (message: HTMLElement, name: string) => box(part(message, name)!);
/** Gives the case the whole page, since the test page's root is as wide as what's in it. */
function fill(view: Page) {
	view.container.style.width = "auto";
	view.container.style.display = "block";
}

describeTargets("chat-message/chat-message", () => {
	it("chat-message/deterministic-dom renders the same on every target", async () => {
		for (const scenario of ["talk", "looks", "wide"]) {
			const view = await mountScenario(ChatMessageCase, scenario);
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
		// It holds Hebrew, whose letters the test page has no font for, so it has no expectation.
		const view = await mountScenario(ChatMessageCase, "hebrew");
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it("chat-message/data-attributes shows the side and the size in effect, and keeps a class of yours", async () => {
		const talk = await mountScenario(ChatMessageCase, "talk");
		expect(messages(talk).map(({ dataset }) => [dataset.side, dataset.size])).toEqual([
			["start", "md"],
			["start", "md"],
			["end", "md"],
		]);
		expect(messages(talk).every(({ classList }) => classList.contains("mine"))).toBe(true);
		await talk.unmount();
		const looks = await mountScenario(ChatMessageCase, "looks");
		expect(messages(looks).map(({ dataset }) => dataset.size)).toEqual(["sm", "md", "lg", "md"]);
	});

	it("chat-message/not-side-alone shows each author's name, on both sides and on one", async () => {
		const view = await mountScenario(ChatMessageCase, "talk");
		fill(view);
		const [first, , third] = messages(view);
		expect(boxOf(third!, "avatar").left).toBeGreaterThan(boxOf(third!, "content").left);
		third!.style.flexDirection = "row";
		part(third!, "body")!.style.alignItems = "flex-start";
		expect(boxOf(third!, "content").left).toBeCloseTo(boxOf(first!, "content").left, 0);
		for (const [message, name] of [
			[first!, "Ada"],
			[third!, "You"],
		] as const) {
			const author = part(message, "author")!;
			expect(author.textContent).toBe(name);
			expect(box(author).width).toBeGreaterThan(10);
			expect(getComputedStyle(author).clipPath).toBe("none");
		}
	});

	it("chat-message/continued clips the name, keeps it for screen readers and lines up the bubbles", async () => {
		const view = await mountScenario(ChatMessageCase, "talk");
		fill(view);
		const [first, second] = messages(view);
		const author = part(second!, "author")!;
		expect([box(author).width, box(author).height]).toEqual([1, 1]);
		await expect
			.element(page.getByRole("heading", { name: "Ada", level: 3 }).nth(1))
			.toBeInTheDocument();
		await expect
			.element(page.getByRole("article", { name: "Ada 10:42", exact: true }))
			.toBeInTheDocument();
		expect(getComputedStyle(part(second!, "avatar")!).visibility).toBe("hidden");
		expect(boxOf(second!, "content").left).toBe(boxOf(first!, "content").left);
	});

	it("chat-message/sizes makes the words and the bubble larger with each size", async () => {
		const view = await mountScenario(ChatMessageCase, "looks");
		const look = (id: string, name: string) => {
			const { fontSize, paddingInlineStart, borderRadius } = getComputedStyle(
				part(find(view, `#${id}`), name)!,
			);
			return { fontSize, paddingInlineStart, borderRadius };
		};
		const small = look("sm", "body");
		const medium = look("md", "content");
		const large = look("lg", "content");
		const sizes = [small, medium, large].map(({ fontSize }) => Number.parseFloat(fontSize));
		expect(sizes[0]).toBeLessThan(sizes[1]!);
		expect(sizes[1]).toBeLessThan(sizes[2]!);
		expect(Number.parseFloat(large.paddingInlineStart)).toBeGreaterThan(
			Number.parseFloat(medium.paddingInlineStart),
		);
		// `ghost` has no bubble, whatever its size.
		expect(look("ghost", "content")).toMatchObject({
			paddingInlineStart: "0px",
			borderRadius: "0px",
		});
	});

	it("chat-message/optional-parts shows no bubble for a reply with no words, on Astro too", async () => {
		const view = await mountScenario(ChatMessageCase, "empty");
		expect(part(messages(view)[0]!, "content")!.checkVisibility()).toBe(false);
	});

	it("chat-message/fits-screen fits a phone with a long word, code, a table and a picture", async () => {
		// The theme's own base styles wrap long words, and a page of yours may leave them out.
		document.documentElement.style.overflowWrap = "normal";
		await page.viewport(PHONE, 800);
		const view = await mountScenario(ChatMessageCase, "wide");
		// The frame takes a moment to reach its new width.
		await expect.poll(() => window.innerWidth).toBe(PHONE);
		fill(view);
		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(PHONE);
		const [message] = messages(view);
		const content = boxOf(message!, "content");
		expect(content.right).toBeLessThanOrEqual(PHONE);
		// The avatar keeps its size beside them.
		expect(boxOf(message!, "avatar").width).toBe(32);
		for (const child of ["p", "pre", "div", "svg"]) {
			const wide = find(view, `[data-slot="content"] > ${child}`);
			expect(box(wide).right, child).toBeLessThanOrEqual(content.right);
		}
		// The word wraps, and never scrolls.
		const word = find(view, "p");
		expect(word.scrollWidth).toBeLessThanOrEqual(word.clientWidth);
	});

	it("chat-message/scroll-by-keyboard scrolls the code and the table with the arrow keys", async () => {
		await page.viewport(PHONE, 800);
		const view = await mountScenario(ChatMessageCase, "wide");
		await expect.poll(() => window.innerWidth).toBe(PHONE);
		fill(view);
		await userEvent.tab();
		for (const selector of ["pre", '[aria-label="Prices"]']) {
			const region = find(view, selector);
			expect(document.activeElement).toBe(region);
			expect(getComputedStyle(region).outlineStyle).toBe("solid");
			expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
			await userEvent.keyboard("{ArrowRight}{ArrowRight}");
			await expect.poll(() => region.scrollLeft).toBeGreaterThan(0);
			await userEvent.tab();
		}
	});

	it("chat-message/focus-visible draws a ring around an action, and a message a script focused", async () => {
		const view = await mountScenario(ChatMessageCase, "talk");
		const [message] = messages(view);
		const ring = (element: Element) => {
			const { outlineStyle, outlineWidth, boxShadow } = getComputedStyle(element);
			return { outlineStyle, outlineWidth, boxShadow };
		};
		const copy = button(view, "Copy Ada's message from 10:41");
		const [quietMessage, quietCopy] = [ring(message!), ring(copy)];
		expect(quietMessage.outlineStyle).toBe("none");
		await userEvent.tab();
		expect(document.activeElement).toBe(copy);
		expect(ring(copy)).not.toEqual(quietCopy);
		message!.focus();
		expect(ring(message!)).toMatchObject({ outlineStyle: "solid", outlineWidth: "2px" });
	});

	it("chat-message/actions-visible and chat-message/target-size keep every action in view, at 24px or more", async () => {
		const view = await mountScenario(ChatMessageCase, "talk");
		for (const message of messages(view)) {
			const action = message.querySelector("button")!;
			expect(action.checkVisibility({ opacityProperty: true, visibilityProperty: true })).toBe(
				true,
			);
			expect(box(action).height).toBeGreaterThanOrEqual(24);
			expect(box(action).width).toBeGreaterThanOrEqual(24);
		}
	});

	it("chat-message/direction reads each message its own way, and mirrors the sides with the page", async () => {
		const view = await mountScenario(ChatMessageCase, "hebrew");
		fill(view);
		const direction = (id: string) => [
			getComputedStyle(find(view, `#${id}`)).direction,
			getComputedStyle(part(find(view, `#${id}`), "content")!).direction,
		];
		const avatarIsLeft = (id: string) => {
			const message = find(view, `#${id}`);
			return boxOf(message, "avatar").left < boxOf(message, "body").left;
		};
		expect([direction("he"), avatarIsLeft("he")]).toEqual([["ltr", "rtl"], true]);
		// In a right-to-left page the start side is the right one, and the end side the left one.
		expect([direction("en"), avatarIsLeft("en")]).toEqual([["rtl", "ltr"], false]);
		expect([direction("he-end"), avatarIsLeft("he-end")]).toEqual([["rtl", "rtl"], true]);
		// The actions start where their bubble does, on the side the message is on.
		const edges = (id: string) =>
			["content", "actions"].map((name) => boxOf(find(view, `#${id}`), name));
		const [english, copy] = edges("en");
		expect(copy!.right).toBeCloseTo(english!.right, 0);
		const [hebrew, copyHebrew] = edges("he-end");
		expect(copyHebrew!.left).toBeCloseTo(hebrew!.left, 0);
	});

	it("chat-message/forced-colors gives each bubble an edge, and keeps each status", async () => {
		await emulate({ name: "forced-colors", value: "active" });
		const view = await mountScenario(ChatMessageCase, "looks");
		for (const id of ["md", "lg", "ghost"]) {
			const { borderTopStyle, borderTopWidth, borderTopColor } = getComputedStyle(
				part(find(view, `#${id}`), "content")!,
			);
			expect([borderTopStyle, borderTopWidth], id).toEqual(["solid", "1px"]);
			expect(borderTopColor, id).not.toMatch(/^rgba\(.*, 0\)$|transparent/);
		}
		expect(part(find(view, "#lg"), "status")!.checkVisibility()).toBe(true);
	});

	it("chat-message/reduced-motion stops the waiting sign, and keeps its word", async () => {
		const view = await mountScenario(ChatMessageCase, "looks");
		const status = part(find(view, "#sm"), "status")!;
		const animation = () => getComputedStyle(status, "::before").animationName;
		await emulate({ name: "prefers-reduced-motion", value: "no-preference" });
		await expect.poll(animation).toContain("chat-message-pulse");
		await emulate({ name: "prefers-reduced-motion", value: "reduce" });
		await expect.poll(animation).toBe("none");
		expect(status.textContent).toBe("Waiting for a reply");
	});
});
