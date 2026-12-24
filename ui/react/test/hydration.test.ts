// @vitest-environment jsdom
import { act, createElement } from "react";
import type { ComponentType } from "react";
import { hydrateRoot } from "react-dom/client";
import type { Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The server's markup works before the script loads, so people can open and close a section by
// then. React leaves the element as they left it, and the section has to tell the app. Unframework's
// target tests hydrate nothing a person has touched, so this test renders the package's build on a
// server, changes it, and hydrates it as a React app would.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Item = ComponentType<{
	heading?: string;
	open?: boolean;
	onOpenChange?: (value: boolean) => void;
	ariaLabel?: string;
	value?: string;
	onValueChange?: (value: string) => void;
	onComplete?: (code: string) => void;
}>;

// The package's build, loaded by its file path, so each component takes
// the type of the props this test passes.
const load = (entry: string): Promise<Record<string, Item>> =>
	import(new URL(`../dist/${entry}.js`, import.meta.url).href);
const headless = await load("index");
const styled = await load("styled");

function exported(module: Record<string, Item>, name: string): [string, Item] {
	const item = module[name];
	if (!item) {
		throw new Error(`the build doesn't export ${name}`);
	}
	return [name, item];
}

const items: Array<[string, Item]> = [
	exported(headless, "IAccordionItemBase"),
	exported(styled, "IAccordionItem"),
];

/** Long enough for the browser to report a change with its `toggle` event. */
const toggled = () => new Promise((resolve) => setTimeout(resolve, 20));

let container: HTMLElement;
let root: Root | undefined;

beforeEach(() => {
	container = document.createElement("div");
	document.body.append(container);
	// React warns that `open` differs from the server's, which is what this test sets up.
	vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(async () => {
	await act(async () => root?.unmount());
	root = undefined;
	container.remove();
	vi.restoreAllMocks();
});

describe.each(items)("%s", (_name, Item) => {
	it.each([
		{ change: "opened", before: false },
		{ change: "closed", before: true },
	])(
		"accordion/works-without-script keeps a section people $change before the script loaded, and tells the app",
		async ({ before }) => {
			const onOpenChange = vi.fn();
			const section = createElement(Item, { heading: "Returns", open: before, onOpenChange });
			container.innerHTML = renderToString(section);
			const details = container.querySelector("details")!;
			expect(details.open).toBe(before);

			details.open = !before;
			// The event for this goes by with nothing listening, as it does before a script loads.
			await toggled();
			await act(async () => {
				root = hydrateRoot(container, section);
			});

			expect(container.querySelector("details")).toBe(details);
			expect(details.open).toBe(!before);
			expect(onOpenChange.mock.calls).toEqual([[!before]]);
		},
	);
});

describe("IOtpInput", () => {
	const [, OtpInput] = exported(styled, "IOtpInput");

	it("otp-input/works-without-script keeps a code people put in before the script loaded, cleans it and tells the app", async () => {
		const onValueChange = vi.fn();
		const onComplete = vi.fn();
		const props = { ariaLabel: "Security code", value: "", onValueChange, onComplete };
		container.innerHTML = renderToString(createElement(OtpInput, props));
		const input = container.querySelector("input")!;
		input.value = "123 456";

		await act(async () => {
			root = hydrateRoot(container, createElement(OtpInput, props));
		});

		expect(container.querySelector("input")).toBe(input);
		expect(onValueChange.mock.calls.at(-1)).toEqual(["123456"]);
		// The browser may have put back a code they've used, so it isn't a new one.
		expect(onComplete).not.toHaveBeenCalled();
	});
});
