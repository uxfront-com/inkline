import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";

import {
	cleanCode,
	COMPLETE_EVENT,
	connectCode,
	disconnectCode,
	editCode,
	settleCode,
} from "../../../src/components/otp-input/code";
import type { CodeRules } from "../../../src/components/otp-input/code";
import { compose, endComposing, insert, select, writeValue } from "../edit";
import CodeCase from "./CodeCase.uf.tsx";

const DIGITS: CodeRules = { length: 6, characters: "digits" };
const LETTERS: CodeRules = { length: 8, characters: "letters-and-digits" };

/** What `value` leaves of `before`, whose caret or selection is at `start` and `end`. */
function edit(before: string, start: number, value: string, end = start, rules = DIGITS) {
	const left = editCode({ value: before, start, end }, value, rules);
	return [left.value, left.start, left.end];
}

const interactive = { requires: ["interactivity"] } as const;

/** A plain field that `code.ts` follows, with what it says in `heard`. */
async function follow(before: (input: HTMLInputElement) => void = () => {}) {
	const view = await mountScenario(CodeCase, "default");
	const root = view.container.querySelector<HTMLElement>("[data-length]")!;
	const input = root.querySelector("input")!;
	before(input);
	const heard: Array<string> = [];
	input.addEventListener("input", () => heard.push(`input ${input.value}`));
	root.addEventListener(COMPLETE_EVENT, (event) =>
		heard.push(`complete ${(event as CustomEvent<string>).detail}`),
	);
	connectCode(root);
	return { view, root, input, heard };
}

describeTargets("otp-input/otp-input-code", () => {
	it("renders the harness the same everywhere", async () => {
		const view = await mountScenario(CodeCase, "default");
		await view.expectParity("default");
		await expect.element(view.getByRole("textbox", { name: "Code" })).toBeVisible();
	});

	it("otp-input/cleans-code takes out what a code can't hold, and cuts what doesn't fit", () => {
		for (const text of [
			"123456",
			"123 456",
			"123-456",
			"G-123456",
			" 1234567 ",
			"Your code is 123456.",
			"١٢٣٤٥٦", // Arabic-Indic
			"۱۲۳۴۵۶", // Persian
			"१२३४५६", // Devanagari
			"１２３４５６", // Full-width
		]) {
			expect(cleanCode(text, DIGITS), text).toBe("123456");
		}
		expect(cleanCode("wM4k-ｚ7qé!A", LETTERS)).toBe("wM4kz7qA");
	});

	it("leaves the field as it was when a typed character can't go in", () => {
		expect(edit("1234", 2, "12x34")).toEqual(["1234", 2, 2]);
		expect(edit("1234", 1, "1-4", 3)).toEqual(["1234", 1, 3]);
	});

	it("replaces the character after the caret", () => {
		expect(edit("123456", 2, "1293456")).toEqual(["129456", 3, 3]);
		expect(edit("123", 0, "9123")).toEqual(["923", 1, 1]);
		expect(edit("1234", 1, "194", 3)).toEqual(["194", 2, 2]);
	});

	it("does nothing past the last cell", () => {
		expect(edit("123456", 6, "1234567")).toEqual(["123456", 6, 6]);
	});

	it("replaces what's there with a whole code, wherever the caret is", () => {
		for (const caret of [0, 1, 3]) {
			const value = `${"999".slice(0, caret)}123-456${"999".slice(caret)}`;
			expect(edit("999", caret, value), `caret at ${caret}`).toEqual(["123456", 6, 6]);
		}
	});

	it("puts a part of a code in at the caret, and cuts what doesn't fit", () => {
		expect(edit("1256", 2, "123-456")).toEqual(["123456", 4, 4]);
		expect(edit("123456", 0, "00123456")).toEqual(["001234", 2, 2]);
	});

	it("cleans, then cuts, more than fits", () => {
		expect(edit("999", 1, "9123-45678" + "99")).toEqual(["123456", 6, 6]);
	});

	it("starts again from the whole value when something else set it", () => {
		expect(edit("999", 3, "123 456")).toEqual(["123456", 6, 6]);
		expect(editCode(undefined, "12-3", DIGITS)).toEqual({ value: "123", start: 3, end: 3 });
	});

	it(
		"says what goes in once it's clean, then that the code is complete, once",
		interactive,
		async () => {
			const { input, heard } = await follow();
			select(input, 0);
			insert(input, "123-4");
			insert(input, "56");
			insert(input, "7", "insertText");
			expect(heard).toEqual(["input 1234", "input 123456", "complete 123456"]);
		},
	);

	it(
		"types over in a browser that ignores a selection set in beforeinput, like Safari",
		interactive,
		async () => {
			const { input } = await follow((field) => writeValue(field, "123456"));
			select(input, 2);
			const init = { inputType: "insertText", data: "9", bubbles: true };
			input.dispatchEvent(new InputEvent("beforeinput", init));
			writeValue(input, "1293456");
			input.dispatchEvent(new InputEvent("input", init));
			expect(input.value).toBe("129456");
			expect(input.selectionStart).toBe(3);
		},
	);

	it("waits for the end of a composition to clean it", interactive, async () => {
		const { input, heard } = await follow();
		select(input, 0);
		compose(input, ["１", "１２"]);
		expect(input.value).toBe("１２");
		endComposing(input);
		expect(input.value).toBe("12");
		expect(heard.at(-1)).toBe("input 12");
	});

	it(
		"replaces a typed digit with a whole code that a phone's keyboard composes after it",
		interactive,
		async () => {
			const { input, heard } = await follow((field) => writeValue(field, "1"));
			select(input, 1);
			compose(input, ["1", "12", "123", "1234", "12345", "123456"]);
			endComposing(input);
			expect(input.value).toBe("123456");
			expect(heard.at(-1)).toBe("complete 123456");
		},
	);

	it("completes while a keyboard is still composing", interactive, async () => {
		const { input, heard } = await follow();
		select(input, 0);
		compose(input, ["12", "1234", "123456"]);
		expect(heard.slice(-2)).toEqual(["input 123456", "complete 123456"]);
		endComposing(input);
		expect(heard.filter((each) => each.startsWith("complete"))).toHaveLength(1);
	});

	it(
		"otp-input/works-without-script cleans a code that's there as the script starts, tells the app and completes nothing",
		interactive,
		async () => {
			const { input, heard } = await follow((field) => writeValue(field, "123 456"));
			settleCode(input, "", input.value);
			expect(input.value).toBe("123456");
			expect(heard).toEqual(["input 123456"]);
			// A different code from there on is a new one.
			select(input, 0);
			insert(input, "6", "insertText");
			expect(heard.at(-1)).toBe("complete 623456");
		},
	);

	it("tells the app nothing when it starts from the app's own value", interactive, async () => {
		const { input, heard } = await follow((field) => writeValue(field, "123456"));
		settleCode(input, "123456", input.value);
		expect(heard).toEqual([]);
	});

	it("leaves what people typed when the app's value lags behind it", interactive, async () => {
		const { input } = await follow();
		select(input, 0);
		insert(input, "1", "insertText");
		insert(input, "2", "insertText");
		settleCode(input, "1");
		expect(input.value).toBe("12");
		settleCode(input, "12");
		// From here on, the same value is one the app sets.
		settleCode(input, "1");
		expect(input.value).toBe("1");
	});

	it("shows what the app makes of an edit, with the caret in its place", interactive, async () => {
		const { input, heard } = await follow((field) => {
			field.inputMode = "text";
			writeValue(field, "b1");
		});
		select(input, 0);
		insert(input, "a", "insertText");
		settleCode(input, "a1");
		settleCode(input, "A1");
		expect(input.value).toBe("A1");
		expect(input.selectionStart).toBe(1);
		expect(heard).toEqual(["input a1"]);
	});

	it("leaves the field alone once it's disconnected", interactive, async () => {
		const { root, input, heard } = await follow();
		disconnectCode(root);
		select(input, 0);
		insert(input, "123-456");
		expect(input.value).toBe("123-456");
		expect(heard).toEqual(["input 123-456"]);
	});
});
