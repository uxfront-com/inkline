import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect, vi } from "vitest";
import { cdp, page } from "vitest/browser";

import PlaceholderCase from "./PlaceholderCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;
const TRANSPARENT = "rgba(0, 0, 0, 0)";
/** The viewport the other tests run at, which `fits-screen` leaves. */
const viewport = { width: window.innerWidth, height: window.innerHeight };

/** The part of Chrome's own protocol these tests use, since the types name none of its methods. */
interface Protocol {
	send(
		method: "Emulation.setEmulatedMedia",
		params: { media: string; features: Array<{ name: string; value: string }> },
	): Promise<void>;
}

/** Emulates a medium and forced colors, or takes both back with no arguments. */
async function emulate({ media = "", forcedColors = "none" } = {}) {
	await (cdp() as Protocol).send("Emulation.setEmulatedMedia", {
		media,
		features: [{ name: "forced-colors", value: forcedColors }],
	});
	await vi.waitFor(() => {
		expect(matchMedia("print").matches).toBe(media === "print");
		expect(matchMedia("(forced-colors: active)").matches).toBe(forcedColors === "active");
	});
}

// The test page loads no styles. Spec files share a page, so the stylesheets leave with the last test.
let sheet: HTMLStyleElement | null = null;
const own = document.createElement("style");
own.textContent =
	".page-ratio { aspect-ratio: 2; } .page-icon.page-icon { width: 24px; height: 24px; padding: 0; }";
beforeAll(async () => {
	document.head.prepend(own);
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterEach(async () => {
	document.documentElement.classList.remove("dark-theme");
	await emulate();
	await page.viewport(viewport.width, viewport.height);
});
afterAll(() => {
	sheet?.remove();
	own.remove();
});

type Page = Pick<View, "container">;
const placeholders = (view: Page) => [
	...view.container.querySelectorAll<HTMLElement>(".placeholder"),
];
const placeholder = (view: Page) => placeholders(view)[0]!;
const label = (root: HTMLElement) => root.querySelector<HTMLElement>('[data-slot="label"]')!;
const size = (root: HTMLElement) => {
	const { width, height } = root.getBoundingClientRect();
	return [width, height];
};
/** Whether all of the label's text is inside the box. A label that's cut doesn't make the page scroll. */
function showsWholeLabel(root: HTMLElement) {
	const range = document.createRange();
	range.selectNodeContents(label(root));
	const text = range.getBoundingClientRect();
	const box = root.getBoundingClientRect();
	return (
		text.width > 0 &&
		text.left >= box.left &&
		text.right <= box.right &&
		text.top >= box.top &&
		text.bottom <= box.bottom
	);
}
const look = (root: HTMLElement) => {
	const { borderTopStyle, borderTopColor, borderTopWidth, backgroundImage, backgroundColor } =
		getComputedStyle(root);
	return {
		edge: [borderTopStyle, borderTopWidth],
		edgeColor: borderTopColor,
		pattern: backgroundImage,
		background: backgroundColor,
		color: getComputedStyle(label(root)).color,
	};
};

describeTargets("placeholder/placeholder", () => {
	it("placeholder/deterministic-dom: renders the same on every target", async () => {
		for (const scenario of ["label", "bare", "slot", "row", "long", "sized"]) {
			const view = await mountScenario(PlaceholderCase, scenario);
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it(
		"placeholder/label-slot: the slot takes the label's place, and a new label shows",
		interactive,
		async () => {
			const slot = await mountScenario(PlaceholderCase, "slot");
			expect(placeholder(slot).textContent?.trim()).toBe("Map");
			await slot.unmount();
			const view = await mount(PlaceholderCase, { props: { label: "Map" } });
			await view.rerender({ label: "Chart" });
			await view.expectParity("new-label");
			expect(placeholder(view).textContent?.trim()).toBe("Chart");
		},
	);

	it("placeholder/never-collapses: shows with no label and no size, in a flex row too", async () => {
		const bare = await mountScenario(PlaceholderCase, "bare");
		expect(size(placeholder(bare))[1]).toBe(34);
		await bare.unmount();
		const row = await mountScenario(PlaceholderCase, "row");
		expect(size(placeholder(row))).toEqual([34, 34]);
	});

	it("placeholder/sized-by-class: a class sets the ratio or the size, and a long label makes it taller", async () => {
		const view = await mountScenario(PlaceholderCase, "sized");
		const [short, long, icon] = placeholders(view);
		expect(size(short!)).toEqual([120, 60]);
		expect(size(long!)[0]).toBe(120);
		expect(size(long!)[1]).toBeGreaterThan(60);
		expect(showsWholeLabel(long!)).toBe(true);
		expect(size(icon!)).toEqual([24, 24]);
	});

	it("placeholder/fits-screen: a 60-character word wraps at 320px, whole, and nothing scrolls sideways", async () => {
		await page.viewport(320, 800);
		const view = await mountScenario(PlaceholderCase, "long");
		// The test page's root is as wide as its content, where a page's is as wide as the screen.
		view.container.style.display = "block";
		view.container.style.width = "auto";
		await expect.poll(() => window.innerWidth).toBe(320);
		expect(placeholders(view)).toHaveLength(2);
		for (const root of placeholders(view)) {
			expect(size(root)[0]).toBeLessThanOrEqual(320);
			expect(showsWholeLabel(root)).toBe(true);
		}
		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
	});

	it("placeholder/color-scheme: the pattern and the label change with the theme", async () => {
		const view = await mountScenario(PlaceholderCase, "label");
		const light = look(placeholder(view));
		document.documentElement.classList.add("dark-theme");
		const dark = look(placeholder(view));
		expect(light.pattern).toContain("rgba(0, 0, 0, 0.04)");
		expect(dark.pattern).toContain("rgba(255, 255, 255, 0.04)");
		expect(dark.color).not.toBe(light.color);
	});

	it("placeholder/forced-colors: keeps the edge and the label, in system colors", async () => {
		const view = await mountScenario(PlaceholderCase, "label");
		await emulate({ forcedColors: "active" });
		const forced = look(placeholder(view));
		expect(forced.edge).toEqual(["dashed", "1px"]);
		expect(forced.pattern).toBe("none");
		expect(forced.edgeColor).not.toBe(TRANSPARENT);
		expect(forced.edgeColor).toBe(forced.color);
		expect(showsWholeLabel(placeholder(view))).toBe(true);
	});

	it("placeholder/print: prints the edge, and a black label on white, from a light or a dark page", async () => {
		const view = await mountScenario(PlaceholderCase, "label");
		await emulate({ media: "print" });
		for (const theme of ["light", "dark"]) {
			document.documentElement.classList.toggle("dark-theme", theme === "dark");
			const printed = look(placeholder(view));
			expect(printed.edge, theme).toEqual(["dashed", "1px"]);
			expect(printed.edgeColor, theme).not.toBe(TRANSPARENT);
			expect([printed.color, printed.background], theme).toEqual([
				"rgb(0, 0, 0)",
				"rgb(255, 255, 255)",
			]);
			expect(showsWholeLabel(placeholder(view)), theme).toBe(true);
		}
	});
});
