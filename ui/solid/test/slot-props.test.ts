// @vitest-environment jsdom
import { createComponent, createSignal } from "solid-js";
import type { Component } from "solid-js";
import { render } from "solid-js/web";
import { afterEach, describe, expect, it } from "vitest";

// A slot a page writes by hand may take its props apart in its parameters, which reads them once for
// each call. So the package has to call it where Solid tracks it. Unframework's target tests can't see
// this: it compiles a case's own slots to read each prop from one argument.
type Styled = Component<Record<string, unknown>>;

// The package's build, loaded by its file path, so each component takes
// the type of the props this test passes.
const load = (entry: string): Promise<Record<string, Styled>> =>
	import(new URL(`../dist/${entry}.js`, import.meta.url).href);
const headless = await load("index");
const styled = await load("styled");

let dispose: (() => void) | undefined;

afterEach(() => {
	dispose?.();
	document.body.replaceChildren();
});

function mount(module: Record<string, Styled>, name: string, props: Record<string, unknown>) {
	const component = module[name];
	if (!component) {
		throw new Error(`the build doesn't export ${name}`);
	}
	dispose = render(() => createComponent(component, props), document.body);
}

const label = () => document.querySelector("b")?.textContent;

describe.each([
	["IListBase", headless],
	["IList", styled],
])("%s", (list, module) => {
	it("gives a `labelContent` slot that takes its props apart a row's new label", () => {
		const [name, setName] = createSignal("Bob Stone");
		mount(module, list, {
			label: "Members",
			get items() {
				return [{ id: "bob", label: name() }];
			},
			labelContent: ({ item }: { item: { label: string } }) => {
				const text = document.createElement("b");
				text.textContent = item.label;
				return text;
			},
		});
		expect(label()).toBe("Bob Stone");
		setName("Robert Stone");
		expect(label()).toBe("Robert Stone");
	});
});
