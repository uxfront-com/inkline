import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { afterEach, expect, vi } from "vitest";

import { createTypeahead, TYPEAHEAD_PAUSE } from "../../../src/options/typeahead";
import TypeaheadCase from "./TypeaheadCase.uf.tsx";

const labels = ["Edit", "Duplicate", "Delete", "Download", "Archive"];

afterEach(() => {
	vi.useRealTimers();
});

describeTargets("options/typeahead", () => {
	it("renders the harness the same everywhere", async () => {
		const view = await mountScenario(TypeaheadCase, "default");
		await view.expectParity("default");
		expect(view.container.querySelector('[data-testid="list"]')).not.toBeNull();
	});

	it("moves to the first label after the current one that starts with a letter", () => {
		const typeahead = createTypeahead();
		expect(typeahead.find("d", labels, 0)).toBe(1);
		typeahead.reset();
		expect(typeahead.find("D", labels, 3)).toBe(1);
	});

	it("adds up the letters typed within the pause", () => {
		const typeahead = createTypeahead();
		expect(typeahead.find("d", labels, 0)).toBe(1);
		expect(typeahead.find("e", labels, 1)).toBe(2);
		expect(typeahead.find("l", labels, 2)).toBe(2);
	});

	it("starts again after the pause", () => {
		vi.useFakeTimers();
		const typeahead = createTypeahead();
		expect(typeahead.find("d", labels, 0)).toBe(1);
		vi.advanceTimersByTime(TYPEAHEAD_PAUSE - 1);
		expect(typeahead.typing()).toBe(true);
		vi.advanceTimersByTime(TYPEAHEAD_PAUSE);
		expect(typeahead.typing()).toBe(false);
		// "dd" would match nothing, and a fresh "d" moves on from where it is.
		expect(typeahead.find("d", labels, 1)).toBe(2);
	});

	it("moves through the labels that start with a letter typed again and again", () => {
		const typeahead = createTypeahead();
		expect(typeahead.find("d", labels, 0)).toBe(1);
		expect(typeahead.find("d", labels, 1)).toBe(2);
		expect(typeahead.find("d", labels, 2)).toBe(3);
		// And it wraps.
		expect(typeahead.find("d", labels, 3)).toBe(1);
	});

	it("lands only where reachable says it may", () => {
		const typeahead = createTypeahead();
		expect(typeahead.find("d", labels, 0, (index) => index !== 1)).toBe(2);
		typeahead.reset();
		expect(typeahead.find("e", labels, 4, () => false)).toBeUndefined();
	});

	it("finds nothing for text no label starts with, and keeps typing", () => {
		const typeahead = createTypeahead();
		expect(typeahead.find("z", labels, 0)).toBeUndefined();
		expect(typeahead.typing()).toBe(true);
	});

	it("says it's typing until it's reset, so a Space belongs to the text", () => {
		const typeahead = createTypeahead();
		expect(typeahead.typing()).toBe(false);
		typeahead.find("a", labels, 0);
		expect(typeahead.typing()).toBe(true);
		typeahead.reset();
		expect(typeahead.typing()).toBe(false);
	});

	it("starts from the first label when nothing has focus", () => {
		const typeahead = createTypeahead();
		expect(typeahead.find("e", labels, -1)).toBe(0);
	});
});
