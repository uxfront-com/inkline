// @vitest-environment jsdom
import { act, createElement } from "react";
import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";
import type { Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// A consumer's own listeners land on the Checkbox's and the Switch's `<input>`, and on the
// Textarea's `<textarea>` and the Input's `<input>`, beside the component's: a `change` listener runs with the bound model,
// and a `click` listener runs on a read-only control, which still doesn't toggle. The Checkbox Group's land on its `<fieldset>`,
// where each box's `change` bubbles up to them, and the Avatar Group's on its root. Unframework's target tests can't pass a `change`
// listener through to a component on React (UF1002), so this test renders the package's build as
// a React consumer would.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Control = ComponentType<{
	label?: string;
	readonly?: boolean;
	checked?: boolean;
	onCheckedChange?: (value: boolean) => void;
	ariaLabel?: string;
	legend?: string;
	name?: string;
	options?: Array<{ value: string; label: string }>;
	value?: string | Array<string>;
	onValueChange?: (value: string | Array<string>) => void;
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
			await act(async () =>
				root.render(
					createElement(Component, { label: "Accept", checked: false, onCheckedChange, onChange }),
				),
			);
			await act(async () => input().click());
			expect(onChange.mock.results.map((result) => result.value as string)).toEqual(["input true"]);
			expect(onCheckedChange.mock.calls).toEqual([[true]]);
		});

		it(`${family}/control-attributes runs a consumer's onClick on a read-only ${noun}, which doesn't ${flip}`, async () => {
			const onClick = vi.fn((event: Event) => (event.currentTarget as Element).localName);
			const onCheckedChange = vi.fn();
			await act(async () =>
				root.render(
					createElement(Component, {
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
}

describe("ITextarea", () => {
	const Component = exported("ITextarea");
	// The value as people type it: through the prototype's setter, which React tracks, then the
	// `input` event, which React's `onChange` listens for.
	const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!;

	it("textarea/control-attributes runs a consumer's onChange beside the bound model", async () => {
		const onChange = vi.fn((event: Event) => {
			const target = event.currentTarget as HTMLTextAreaElement;
			return `${target.localName} ${target.value}`;
		});
		const onValueChange = vi.fn();
		await act(async () =>
			root.render(
				createElement(Component, { ariaLabel: "Message", value: "", onValueChange, onChange }),
			),
		);
		const textarea = container.querySelector("textarea") as HTMLTextAreaElement;
		await act(async () => {
			setValue.call(textarea, "Hi");
			textarea.dispatchEvent(new Event("input", { bubbles: true }));
		});
		expect(onChange.mock.results.map((result) => result.value as string)).toEqual(["textarea Hi"]);
		expect(onValueChange.mock.calls).toEqual([["Hi"]]);
	});
});

describe("IInput", () => {
	const Component = exported("IInput");
	// The value as people type it: through the prototype's setter, which React tracks, then the
	// `input` event, which React's `onChange` listens for.
	const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;

	it("input/control-attributes runs a consumer's onChange beside the bound model", async () => {
		const onChange = vi.fn((event: Event) => {
			const target = event.currentTarget as HTMLInputElement;
			return `${target.localName} ${target.value}`;
		});
		const onValueChange = vi.fn();
		await act(async () =>
			root.render(
				createElement(Component, { ariaLabel: "Search", value: "", onValueChange, onChange }),
			),
		);
		await act(async () => {
			setValue.call(input(), "Hi");
			input().dispatchEvent(new Event("input", { bubbles: true }));
		});
		expect(onChange.mock.results.map((result) => result.value as string)).toEqual(["input Hi"]);
		expect(onValueChange.mock.calls).toEqual([["Hi"]]);
	});
});

describe("ICheckboxGroup", () => {
	const Component = exported("ICheckboxGroup");

	it("checkbox-group/fieldset-attributes runs a consumer's onChange on the <fieldset> for each box, beside the bound model", async () => {
		const onChange = vi.fn((event: Event) => {
			const box = event.target as HTMLInputElement;
			return `${(event.currentTarget as Element).localName} ${box.value} ${box.checked}`;
		});
		const onValueChange = vi.fn();
		await act(async () =>
			root.render(
				createElement(Component, {
					legend: "Which emails would you like?",
					name: "emails",
					options: [
						{ value: "news", label: "Product news" },
						{ value: "tips", label: "Tips and guides" },
					],
					value: ["news"],
					onValueChange,
					onChange,
				}),
			),
		);
		const tips = container.querySelector('input[value="tips"]') as HTMLInputElement;
		await act(async () => tips.click());
		expect(onChange.mock.results.map((result) => result.value as string)).toEqual([
			"fieldset tips true",
		]);
		expect(onValueChange.mock.calls).toEqual([[["news", "tips"]]]);
	});
});

describe("IAvatarGroup", () => {
	const Component = exported("IAvatarGroup");

	it("avatar-group/root-element runs a consumer's onClick on the root for a press on a face", async () => {
		const onClick = vi.fn((event: Event) => {
			event.preventDefault();
			return (event.currentTarget as HTMLElement).className.split(" ").includes("avatar-group");
		});
		await act(async () =>
			root.render(
				createElement(Component, {
					label: "Team",
					people: [{ value: "ada", name: "Ada Lovelace", href: "#ada" }],
					onClick,
				}),
			),
		);
		const face = container.querySelector("a") as HTMLAnchorElement;
		await act(async () => face.click());
		expect(onClick.mock.results.map((result) => result.value as boolean)).toEqual([true]);
	});
});
