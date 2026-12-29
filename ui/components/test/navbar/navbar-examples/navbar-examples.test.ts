import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import NavbarAccount from "../../../src/components/navbar/examples/NavbarAccount.example.uf.tsx";
import NavbarAnatomy from "../../../src/components/navbar/examples/NavbarAnatomy.example.uf.tsx";
import NavbarColors from "../../../src/components/navbar/examples/NavbarColors.example.uf.tsx";
import NavbarLanguages from "../../../src/components/navbar/examples/NavbarLanguages.example.uf.tsx";
import NavbarPlayground from "../../../src/components/navbar/examples/NavbarPlayground.example.uf.tsx";
import NavbarSearch from "../../../src/components/navbar/examples/NavbarSearch.example.uf.tsx";
import NavbarSmallScreen from "../../../src/components/navbar/examples/NavbarSmallScreen.example.uf.tsx";
import NavbarSticky from "../../../src/components/navbar/examples/NavbarSticky.example.uf.tsx";
import {
	findAll,
	field,
	frames,
	hasPart,
	isOpen,
	fillPage,
	nameOf,
	part,
	PHONE,
	resize,
	scripted,
	searchButton,
	shows,
	stops,
	tap,
	useNavbarPage,
	withTouch,
} from "../page";

const examples = {
	NavbarAccount,
	NavbarAnatomy,
	NavbarColors,
	NavbarLanguages,
	NavbarPlayground,
	NavbarSearch,
	NavbarSmallScreen,
	NavbarSticky,
};
/** Its picture is `inert`, with nothing to press. */
const PICTURE = "NavbarAnatomy";

useNavbarPage();

const wide = () => document.documentElement.scrollWidth;
const focused = () => document.activeElement as HTMLElement;
const navigation = (bar: HTMLElement) => part("navigation", bar);
const menuButton = (bar: HTMLElement) =>
	navigation(bar).querySelector<HTMLElement>('nav > [data-slot="toggle"] button')!;
const list = (bar: HTMLElement) =>
	navigation(bar).querySelector<HTMLElement>('nav > [data-slot="list"]')!;
const sections = (bar: HTMLElement) =>
	[...list(bar).querySelectorAll<HTMLElement>('[data-slot="trigger"]')].filter(shows);
/** Everything in a bar to go to or press, but for the buttons that open its folded parts. */
const links = (bar: HTMLElement) => [...list(bar).querySelectorAll("a")];
const actions = (bar: HTMLElement) =>
	hasPart("actions", bar)
		? [...part("actions", bar).querySelectorAll<HTMLElement>("a, button")].filter(shows)
		: [];

/** Nothing scrolls sideways, and `element` is inside the screen. */
function fits(element: Element, what: string) {
	expect(wide(), what).toBeLessThanOrEqual(PHONE.width);
	const { left, right } = element.getBoundingClientRect();
	expect(left, what).toBeGreaterThanOrEqual(0);
	expect(right, what).toBeLessThanOrEqual(PHONE.width);
}
/** Its search is open, right under its own bar. */
function opensBelow(bar: HTMLElement, what: string) {
	expect(isOpen(bar), what).toBe(true);
	const { top } = part("search", bar).getBoundingClientRect();
	expect(Math.abs(top - bar.getBoundingClientRect().bottom), what).toBeLessThanOrEqual(1);
	fits(part("search", bar), what);
}

describeTargets("navbar/navbar-examples", () => {
	for (const [name, example] of Object.entries(examples)) {
		it(`navbar/wraps fits ${name} on a phone, and reaches all of it by keyboard and by touch`, async () => {
			await resize(PHONE);
			const view = await fillPage(await mount(example));
			for (const bar of findAll(".navbar")) {
				fits(bar, `${name}, closed`);
			}
			if (name === PICTURE) {
				expect(stops(document.body)).toEqual([]);
				await view.unmount();
				return;
			}
			for (const bar of findAll(".navbar")) {
				await reachByKeyboard(bar, name);
				await withTouch(() => reachByTouch(bar, name));
			}
			await view.unmount();
		});
	}
});

/** Opens Menu and each section in it, then goes through the rest of the bar, with `Tab` and `Enter`. */
async function reachByKeyboard(bar: HTMLElement, name: string) {
	const seen = new Set<Element>();
	menuButton(bar).focus();
	await userEvent.keyboard("{Enter}");
	await expect.poll(() => shows(list(bar))).toBe(true);
	fits(list(bar), `${name}, Menu open`);
	// Each press of `Tab` goes to the next one, and `Enter` opens a section on the way.
	const last = actions(bar).at(-1) ?? null;
	for (let step = 0; step < 24 && bar.contains(focused()); step++) {
		const here = focused();
		seen.add(here);
		if (here === last) {
			break;
		}
		if (sections(bar).includes(here)) {
			await userEvent.keyboard("{Enter}");
			await frames();
			fits(list(bar), `${name}, a section open`);
		}
		if (hasPart("search", bar) && here === searchButton(bar)) {
			await userEvent.keyboard("{Enter}");
			await frames();
			if (scripted()) {
				seen.add(focused());
			}
			opensBelow(bar, `${name}, by keyboard`);
		}
		await userEvent.keyboard("{Tab}");
		await frames();
	}
	for (const one of [...links(bar), ...actions(bar)]) {
		expect(seen.has(one), `${name}: Tab reaches ${nameOf(one)}`).toBe(true);
	}
	if (hasPart("search", bar)) {
		expect(seen.has(field(bar)), `${name}: Tab reaches the field`).toBe(true);
	}
	focused().blur();
	for (const open of findAll(":popover-open")) {
		open.hidePopover();
	}
	await frames();
}

/** The same, with a finger. Each tap has to land on what it's for, so nothing covers it. */
async function reachByTouch(bar: HTMLElement, name: string) {
	const tapped: Array<string> = [];
	const note = (event: Event) => {
		tapped.push(nameOf((event.target as Element).closest("a, button")));
		if ((event.target as Element).closest("a")) {
			event.preventDefault();
		}
	};
	bar.addEventListener("click", note, true);
	for (const link of links(bar)) {
		if (!shows(list(bar))) {
			await tap(menuButton(bar));
		}
		await expect.poll(() => shows(list(bar))).toBe(true);
		if (!shows(link)) {
			await tap(
				link.closest('[data-slot="item"]')!.querySelector<HTMLElement>('[data-slot="trigger"]')!,
			);
			await expect.poll(() => shows(link)).toBe(true);
		}
		await tap(link);
		expect(tapped.at(-1), name).toBe(nameOf(link));
		// Without a script, a section opens over the list, and people press elsewhere to close it.
		const section = link.closest<HTMLElement>('[data-slot="panel"]:popover-open');
		section?.hidePopover();
	}
	for (const open of findAll(":popover-open")) {
		open.hidePopover();
	}
	await frames();
	if (hasPart("search", bar)) {
		await tap(searchButton(bar));
		opensBelow(bar, `${name}, by touch`);
		await tap(field(bar));
		expect(focused()).toBe(field(bar));
		await tap(searchButton(bar));
		expect(isOpen(bar)).toBe(false);
	}
	for (const action of actions(bar)) {
		await tap(action);
		expect(tapped.at(-1), name).toBe(nameOf(action));
	}
	bar.removeEventListener("click", note, true);
	focused().blur();
	for (const open of findAll(":popover-open")) {
		open.hidePopover();
	}
	await frames();
}
