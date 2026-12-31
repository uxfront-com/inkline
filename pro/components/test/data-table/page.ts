import type { View } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

/** Longer than a message waits for a region that's new, which is 100 ms. */
const SETTLED = 200;

export const wait = (time = SETTLED) =>
	new Promise((resolve) => {
		setTimeout(resolve, time);
	});

/** What people see and do in the case's data table. */
export function tableIn(view: View) {
	const all = <E extends Element = HTMLElement>(selector: string) => [
		...view.container.querySelectorAll<E>(selector),
	];
	const input = (type: string, index = 0) => {
		const found = all<HTMLInputElement>(`input[type="${type}"]`)[index];
		if (!found) {
			throw new Error(`the page has no ${type} input ${index}`);
		}
		return found;
	};
	const names = () => all('[data-slot="name"]').map((name) => name.textContent.trim());
	const search = () => input("search");
	const button = (name: string) => view.getByRole("button", { name, exact: true });
	return {
		all,
		names,
		search,
		button,
		press: (name: string) => userEvent.click(button(name)),
		/** Puts `text` in the search in place of what's there, a key at a time. */
		async type(text: string) {
			await userEvent.click(search());
			await userEvent.clear(search());
			if (text) {
				await userEvent.keyboard(text);
			}
		},
		/** The header's box, then each row's: `x` for checked, `-` for mixed, `o` for neither. */
		boxes: () =>
			all<HTMLInputElement>('input[type="checkbox"]')
				.map((box) => (box.indeterminate ? "-" : box.checked ? "x" : "o"))
				.join(""),
		check: (index: number) => userEvent.click(input("checkbox", index)),
		bulk: () => all('[data-slot="bulk"]:not([data-empty])')[0]?.textContent.trim(),
	};
}

/** Every message the page's live region says from now on, in order. */
export function listen(): { said: Array<string>; stop: () => void } {
	const said: Array<string> = [];
	const observer = new MutationObserver((changes) => {
		for (const { target, addedNodes } of changes) {
			if ((target as Element).matches("[data-inkline-announcer]")) {
				said.push(...[...addedNodes].map((node) => node.textContent ?? ""));
			}
		}
	});
	observer.observe(document, { childList: true, subtree: true });
	return { said, stop: () => observer.disconnect() };
}

/** Waits for `messages`, and a moment more for one that shouldn't come. */
export async function expectSaid(said: Array<string>, messages: Array<string>): Promise<void> {
	await expect.poll(() => said.length).toBeGreaterThanOrEqual(messages.length);
	await wait();
	expect(said).toEqual(messages);
}
