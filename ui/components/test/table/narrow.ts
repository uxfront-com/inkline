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
