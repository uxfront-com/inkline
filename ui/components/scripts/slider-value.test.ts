import { strictEqual } from "node:assert";
import { test } from "node:test";

import { gapOf, scaleProblem, settle } from "../src/components/slider/value.ts";

// A browser range input treats a step of 0, a negative number, or a non-finite
// number as 1, so the slider math must not divide by it or loop on it.
await test("treats a non-finite or non-positive step as 1", () => {
	for (const step of [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NaN, 0, -10]) {
		const scale = { min: 0, max: 100, step };

		strictEqual(settle(50, scale), 50);
		strictEqual(gapOf(10, scale), 10);
		strictEqual(
			scaleProblem(scale, false, 0),
			`has a step of ${step}, so it uses 1: give it a number above 0.`,
		);
	}
});
