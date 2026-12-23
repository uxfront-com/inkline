import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";

/**
 * Makes a view narrower than any table in it, and waits until each one scrolls. Its region is a named
 * tab stop then on every target, and on Astro too, where no script takes that away from one that fits.
 */
export async function narrow({ container }: Pick<View, "container">, width = 40): Promise<void> {
	container.style.width = `${width}px`;
	const regions = [...container.querySelectorAll('[data-slot="scroll"]')];
	await expect
		.poll(() => regions.every((region) => region.getAttribute("role") === "region"))
		.toBe(true);
}

/**
 * Waits until each region's scroll padding is the size of what sticks over it, then drops it. It's
 * in pixels that depend on the machine's fonts, so no expectation can hold it.
 */
export async function dropMeasured({ container }: Pick<View, "container">): Promise<void> {
	for (const region of container.querySelectorAll<HTMLElement>('[data-slot="scroll"]')) {
		const root = region.parentElement;
		/** The size of a part, or none while the table doesn't stick it. */
		const size = (sticks: string, slot: string, side: "offsetHeight" | "offsetWidth") => {
			const part = root?.hasAttribute(sticks)
				? region.querySelector<HTMLElement>(`[data-slot="${slot}"]`)
				: null;
			return part ? `${part[side]}px` : "";
		};
		await expect
			.poll(() => [region.style.scrollPaddingBlockStart, region.style.scrollPaddingInlineStart])
			.toEqual([
				size("data-sticky-header", "head", "offsetHeight"),
				size("data-sticky-column", "column", "offsetWidth"),
			]);
		region.removeAttribute("style");
	}
}
