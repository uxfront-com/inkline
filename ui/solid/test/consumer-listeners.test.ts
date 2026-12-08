// @vitest-environment jsdom
import { createComponent, createSignal } from "solid-js";
import type { Component } from "solid-js";
import { render } from "solid-js/web";
import { afterEach, describe, expect, it, vi } from "vitest";

// A consumer's own listeners land on the Checkbox's `<input>`, beside the component's: a `change`
// listener runs with the bound model, and a `click` listener runs on a read-only box, which still
// doesn't toggle. Unframework's target tests can't pass a `change` listener through to a component
// on React (UF1002), so they leave it out, and this test renders the package's build as a Solid
// consumer would.
type Checkbox = Component<{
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

let dispose: (() => void) | undefined;

// Unframework's Solid watchers run in a microtask, as Vue's scheduler does, so each step waits for
// them, and for the writes they make, before the test reads the result.
const settle = () => new Promise((resolve) => setTimeout(resolve));

afterEach(() => {
	dispose?.();
	document.body.replaceChildren();
});

function mount(props: { readonly?: boolean; initial: boolean } & Partial<Record<string, unknown>>) {
	const [checked, setChecked] = createSignal(props.initial);
	const container = document.createElement("div");
	document.body.append(container);
	dispose = render(
		() =>
			createComponent(ICheckbox, {
				label: "Accept",
				readonly: props.readonly,
				get checked() {
					return checked();
				},
				onCheckedChange: (value: boolean) => {
					setChecked(value);
					(props.onCheckedChange as (value: boolean) => void)(value);
				},
				onChange: props.onChange as (event: Event) => void,
				onClick: props.onClick as (event: Event) => void,
			}),
		container,
	);
	return { checked, input: () => container.querySelector("input") as HTMLInputElement };
}

describe("ICheckbox", () => {
	it("checkbox/shared-vocabulary runs a consumer's onChange beside the bound model", async () => {
		const onChange = vi.fn((event: Event) => {
			const target = event.currentTarget as HTMLInputElement;
			return `${target.localName} ${target.checked}`;
		});
		const onCheckedChange = vi.fn();
		const { checked, input } = mount({ initial: false, onChange, onCheckedChange });
		input().click();
		await settle();
		expect(onChange.mock.results.map((result) => result.value as string)).toEqual(["input true"]);
		expect(onCheckedChange.mock.calls).toEqual([[true]]);
		expect(checked()).toBe(true);
	});

	it("checkbox/control-attributes runs a consumer's onClick on a read-only box, which doesn't toggle", async () => {
		const onClick = vi.fn((event: Event) => (event.currentTarget as Element).localName);
		const onCheckedChange = vi.fn();
		const { input } = mount({ initial: true, readonly: true, onClick, onCheckedChange });
		input().click();
		await settle();
		expect(onClick.mock.results.map((result) => result.value as string)).toEqual(["input"]);
		expect(input().checked).toBe(true);
		expect(onCheckedChange).not.toHaveBeenCalled();
	});
});
