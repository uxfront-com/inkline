// @vitest-environment jsdom
import { createComponent, createSignal } from "solid-js";
import type { Component, JSX } from "solid-js";
import { render } from "solid-js/web";
import { afterEach, describe, expect, it, vi } from "vitest";

// A slot a Solid app writes by hand can destructure its props, which reads each one once, as it's
// called. So the component has to call it again when one changes. Unframework's target tests can't
// see this, since a slot they compile reads its props where it uses them, so this test renders the
// package's build as a Solid app would.

// The package's build, loaded by its file path, so each component takes the type of the props this
// test passes.
const load = <Props extends object>(
	entry: string,
): Promise<Record<string, Component<Props> | undefined>> =>
	import(new URL(`../dist/${entry}.js`, import.meta.url).href);

async function exported<Props extends object>(
	entry: string,
	name: string,
): Promise<Component<Props>> {
	const component = (await load<Props>(entry))[name];
	if (!component) {
		throw new Error(`the build doesn't export ${name}`);
	}
	return component;
}

// The Navigation Menu watches its size, which jsdom has no layout for.
vi.stubGlobal(
	"ResizeObserver",
	class {
		observe() {}
		unobserve() {}
		disconnect() {}
	},
);

let dispose: (() => void) | undefined;

afterEach(() => {
	dispose?.();
	document.body.replaceChildren();
});

function mount(ui: () => JSX.Element): HTMLElement {
	const container = document.createElement("div");
	document.body.append(container);
	dispose = render(ui, container);
	return container;
}

interface MenuProps {
	label: string;
	current: string;
	items: Array<{ label: string; href: string }>;
	item: (props: { item: { label: string; href: string }; current: boolean }) => JSX.Element;
}

describe.each([
	["index", "INavigationMenuBase"],
	["styled", "INavigationMenu"],
])("%s's %s", (entry, name) => {
	it("moves the current page in an `item` slot that destructures its props", async () => {
		const NavigationMenu = await exported<MenuProps>(entry, name);
		const [current, setCurrent] = createSignal("/home");
		const container = mount(() =>
			createComponent(NavigationMenu, {
				label: "Main",
				items: [
					{ label: "Home", href: "/home" },
					{ label: "Docs", href: "/docs" },
				],
				get current() {
					return current();
				},
				item: ({ item, current: here }) => {
					const link = document.createElement("a");
					link.href = item.href;
					link.textContent = item.label;
					if (here) {
						link.setAttribute("aria-current", "page");
					}
					return link;
				},
			}),
		);
		const here = () =>
			[...container.querySelectorAll('[aria-current="page"]')].map((link) => link.textContent);
		expect(here()).toEqual(["Home"]);
		setCurrent("/docs");
		expect(here()).toEqual(["Docs"]);
	});
});

interface ListProps {
	label: string;
	items: Array<{ id: string; label: string; href?: string }>;
	labelContent: (props: { item: { label: string } }) => JSX.Element;
}

describe("styled's IList", () => {
	it("shows a new label in a `labelContent` slot that destructures its props", async () => {
		const List = await exported<ListProps>("styled", "IList");
		const [items, setItems] = createSignal<ListProps["items"]>([
			{ id: "link", label: "Ada", href: "#ada" },
			{ id: "plain", label: "Bob" },
		]);
		const container = mount(() =>
			createComponent(List, {
				label: "People",
				get items() {
					return items();
				},
				labelContent: ({ item }) => {
					const text = document.createElement("b");
					text.textContent = item.label;
					return text;
				},
			}),
		);
		const labels = () => [...container.querySelectorAll("b")].map((label) => label.textContent);
		expect(labels()).toEqual(["Ada", "Bob"]);
		setItems((all) => all.map((item) => ({ ...item, label: `${item.label} renamed` })));
		expect(labels()).toEqual(["Ada renamed", "Bob renamed"]);
	});
});
