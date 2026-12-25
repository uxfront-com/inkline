// @vitest-environment jsdom
import { createComponent, createSignal } from "solid-js";
import type { Component } from "solid-js";
import { render } from "solid-js/web";
import { afterEach, describe, expect, it, vi } from "vitest";

// A consumer's own listeners land on the Checkbox's and the Switch's `<input>`, and on the
// Textarea's `<textarea>` and the Input's `<input>`, beside the component's: a `change` listener runs with the bound model,
// and a `click` listener runs on a read-only control, which still doesn't toggle. The Avatar Group's land on its root. Unframework's target tests can't pass a `change`
// listener through to a component on React (UF1002), so they leave it out, and this test renders
// the package's build as a Solid consumer would.
type Control = Component<{
	label?: string;
	readonly?: boolean;
	checked?: boolean;
	onCheckedChange?: (value: boolean) => void;
	ariaLabel?: string;
	value?: string;
	onValueChange?: (value: string) => void;
	onChange?: (event: Event) => void;
	onClick?: (event: Event) => void;
	people?: Array<{ value: string; name: string; href?: string }>;
}>;

// The package's build, loaded by its file path, so the component takes the type of the props this
// test passes.
const load = (entry: string): Promise<Record<string, Control | undefined>> =>
	import(new URL(`../dist/${entry}.js`, import.meta.url).href);
const build = await load("styled");
const exported = (name: string): Control => {
	const component = build[name];
	if (!component) {
		throw new Error(`the build doesn't export ${name}`);
	}
	return component;
};

let dispose: (() => void) | undefined;

// Unframework's Solid watchers run in a microtask, as Vue's scheduler does, so each step waits for
// them, and for the writes they make, before the test reads the result.
const settle = () => new Promise((resolve) => setTimeout(resolve));

afterEach(() => {
	dispose?.();
	document.body.replaceChildren();
});

function mount(
	control: Control,
	props: { readonly?: boolean; initial: boolean } & Partial<Record<string, unknown>>,
) {
	const [checked, setChecked] = createSignal(props.initial);
	const container = document.createElement("div");
	document.body.append(container);
	dispose = render(
		() =>
			createComponent(control, {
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

// Each control, its spec family, what the read-only spec calls it and what it doesn't do.
const controls = [
	{ name: "ICheckbox", family: "checkbox", noun: "box", flip: "toggle" },
	{ name: "ISwitch", family: "switch", noun: "switch", flip: "flip" },
] as const;

for (const { name, family, noun, flip } of controls) {
	const Component = exported(name);

	describe(name, () => {
		it(`${family}/shared-vocabulary runs a consumer's onChange beside the bound model`, async () => {
			const onChange = vi.fn((event: Event) => {
				const target = event.currentTarget as HTMLInputElement;
				return `${target.localName} ${target.checked}`;
			});
			const onCheckedChange = vi.fn();
			const { checked, input } = mount(Component, { initial: false, onChange, onCheckedChange });
			input().click();
			await settle();
			expect(onChange.mock.results.map((result) => result.value as string)).toEqual(["input true"]);
			expect(onCheckedChange.mock.calls).toEqual([[true]]);
			expect(checked()).toBe(true);
		});

		it(`${family}/control-attributes runs a consumer's onClick on a read-only ${noun}, which doesn't ${flip}`, async () => {
			const onClick = vi.fn((event: Event) => (event.currentTarget as Element).localName);
			const onCheckedChange = vi.fn();
			const { input } = mount(Component, {
				initial: true,
				readonly: true,
				onClick,
				onCheckedChange,
			});
			input().click();
			await settle();
			expect(onClick.mock.results.map((result) => result.value as string)).toEqual(["input"]);
			expect(input().checked).toBe(true);
			expect(onCheckedChange).not.toHaveBeenCalled();
		});
	});
}

describe("ITextarea", () => {
	it("textarea/control-attributes runs a consumer's onChange beside the bound model", async () => {
		const onChange = vi.fn((event: Event) => {
			const target = event.currentTarget as HTMLTextAreaElement;
			return `${target.localName} ${target.value}`;
		});
		const onValueChange = vi.fn();
		const [value, setValue] = createSignal("");
		const container = document.createElement("div");
		document.body.append(container);
		dispose = render(
			() =>
				createComponent(exported("ITextarea"), {
					ariaLabel: "Message",
					get value() {
						return value();
					},
					onValueChange: (next: string) => {
						setValue(next);
						onValueChange(next);
					},
					onChange,
				}),
			container,
		);
		const textarea = container.querySelector("textarea") as HTMLTextAreaElement;
		textarea.value = "Hi";
		textarea.dispatchEvent(new Event("input", { bubbles: true }));
		textarea.dispatchEvent(new Event("change", { bubbles: true }));
		await settle();
		expect(onChange.mock.results.map((result) => result.value as string)).toEqual(["textarea Hi"]);
		expect(onValueChange.mock.calls).toEqual([["Hi"]]);
		expect(value()).toBe("Hi");
	});
});

describe("IInput", () => {
	it("input/control-attributes runs a consumer's onChange beside the bound model", async () => {
		const onChange = vi.fn((event: Event) => {
			const target = event.currentTarget as HTMLInputElement;
			return `${target.localName} ${target.value}`;
		});
		const onValueChange = vi.fn();
		const [value, setValue] = createSignal("");
		const container = document.createElement("div");
		document.body.append(container);
		dispose = render(
			() =>
				createComponent(exported("IInput"), {
					ariaLabel: "Search",
					get value() {
						return value();
					},
					onValueChange: (next: string) => {
						setValue(next);
						onValueChange(next);
					},
					onChange,
				}),
			container,
		);
		const field = container.querySelector("input") as HTMLInputElement;
		field.value = "Hi";
		field.dispatchEvent(new Event("input", { bubbles: true }));
		field.dispatchEvent(new Event("change", { bubbles: true }));
		await settle();
		expect(onChange.mock.results.map((result) => result.value as string)).toEqual(["input Hi"]);
		expect(onValueChange.mock.calls).toEqual([["Hi"]]);
		expect(value()).toBe("Hi");
	});
});

describe("IAvatarGroup", () => {
	it("avatar-group/root-element runs a consumer's onClick on the root for a press on a face", async () => {
		const onClick = vi.fn((event: Event) => {
			event.preventDefault();
			return (event.currentTarget as HTMLElement).className.split(" ").includes("avatar-group");
		});
		const container = document.createElement("div");
		document.body.append(container);
		dispose = render(
			() =>
				createComponent(exported("IAvatarGroup"), {
					label: "Team",
					people: [{ value: "ada", name: "Ada Lovelace", href: "#ada" }],
					onClick,
				}),
			container,
		);
		(container.querySelector("a") as HTMLAnchorElement).click();
		await settle();
		expect(onClick.mock.results.map((result) => result.value as boolean)).toEqual([true]);
	});
});
