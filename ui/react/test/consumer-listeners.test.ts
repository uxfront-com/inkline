// @vitest-environment jsdom
import { act, createElement } from "react";
import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";
import type { Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// A consumer's own listeners land on the Checkbox's `<input>`, beside the component's: a `change`
// listener runs with the bound model, and a `click` listener runs on a read-only box, which still
// doesn't toggle. Unframework's target tests can't pass a `change` listener through to a component
// on React (UF1002), so this test renders the package's build as a React consumer would.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Checkbox = ComponentType<{
	label?: string;
	readonly?: boolean;
	checked?: boolean;
	onCheckedChange?: (value: boolean) => void;
	onChange?: (event: Event) => void;
	onClick?: (event: Event) => void;
}>;

// The package's build, as a consumer imports it. It ships no declarations, so the component takes
// the type of the props this test passes.
const load = (entry: string): Promise<Record<string, Checkbox>> =>
	import(new URL(`../dist/${entry}.js`, import.meta.url).href);
const { ICheckbox: loaded } = await load("index");
if (!loaded) {
	throw new Error("the build doesn't export ICheckbox");
}
const ICheckbox: Checkbox = loaded;

let container: HTMLElement;
let root: Root;

beforeEach(() => {
	container = document.createElement("div");
	document.body.append(container);
	root = createRoot(container);
});

afterEach(async () => {
	await act(async () => root.unmount());
	container.remove();
});

const input = () => container.querySelector("input") as HTMLInputElement;

describe("ICheckbox", () => {
	it("checkbox/shared-vocabulary runs a consumer's onChange beside the bound model", async () => {
		const onChange = vi.fn((event: Event) => {
			const target = event.currentTarget as HTMLInputElement;
			return `${target.localName} ${target.checked}`;
		});
		const onCheckedChange = vi.fn();
		await act(async () =>
			root.render(
				createElement(ICheckbox, { label: "Accept", checked: false, onCheckedChange, onChange }),
			),
		);
		await act(async () => input().click());
		expect(onChange.mock.results.map((result) => result.value as string)).toEqual(["input true"]);
		expect(onCheckedChange.mock.calls).toEqual([[true]]);
	});

	it("checkbox/control-attributes runs a consumer's onClick on a read-only box, which doesn't toggle", async () => {
		const onClick = vi.fn((event: Event) => (event.currentTarget as Element).localName);
		const onCheckedChange = vi.fn();
		await act(async () =>
			root.render(
				createElement(ICheckbox, {
					label: "Locked",
					readonly: true,
					checked: true,
					onCheckedChange,
					onClick,
				}),
			),
		);
		await act(async () => input().click());
		expect(onClick.mock.results.map((result) => result.value as string)).toEqual(["input"]);
		expect(input().checked).toBe(true);
		expect(onCheckedChange).not.toHaveBeenCalled();
	});
});
