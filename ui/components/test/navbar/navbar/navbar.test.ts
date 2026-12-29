import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";
import { page, userEvent } from "vitest/browser";

import { emulate } from "../../slider/pointer";
import {
	find,
	findAll,
	bar,
	field,
	frames,
	interactive,
	isOpen,
	fillPage,
	nameOf,
	part,
	PHONE,
	resize,
	SCREEN,
	scripted,
	searchButton,
	SHORT,
	shows,
	stops,
	useNavbarPage,
	withoutReset,
} from "../page";
import NavbarCase from "./NavbarCase.uf.tsx";

useNavbarPage();

/** How far down a long page people are, where the bar covers what was above. */
const DOWN = 900;
const FOLD = 640;
const ROW = 56;
const parts = () => [...bar().children].map((child) => (child as HTMLElement).dataset.slot);
const focused = () => document.activeElement as HTMLElement;
const bottom = () => bar().getBoundingClientRect().bottom;
const press = async (keys: string) => {
	await userEvent.keyboard(keys);
	await frames();
};
/** Opens the search from its button. Without a script, people press `Tab` to reach its field. */
async function openSearch() {
	searchButton().focus({ preventScroll: true });
	await press("{Enter}");
	if (!scripted()) {
		await press("{Tab}");
	}
	expect(isOpen()).toBe(true);
	expect(focused()).toBe(field());
}

const mountPage = async (props: Parameters<typeof NavbarCase>[0]) =>
	fillPage(await mount(NavbarCase, { props }));

describeTargets("navbar/navbar", () => {
	it("navbar/deterministic-dom renders each scenario the same on every target", async () => {
		for (const scenario of ["full", "bare", "own"]) {
			const view = await mountScenario(NavbarCase, scenario);
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("navbar/landmarks is the page's banner, with its search as a landmark", async () => {
		const view = await mountPage({});
		expect(bar().tagName).toBe("HEADER");
		await expect.element(page.getByRole("banner")).toBeInTheDocument();
		await expect.element(page.getByRole("search").getByRole("searchbox")).toBeInTheDocument();
		await expect.element(page.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
		await view.unmount();
	});

	it("navbar/attributes, navbar/data-attributes: carries your attributes, its props and its parts' names", async () => {
		const view = await mountPage({ position: "sticky", color: "dark" });
		expect(bar().id).toBe("top");
		expect(bar().classList).toContain("navbar");
		expect(bar().classList).toContain("shop-bar");
		expect(bar().dataset).toMatchObject({
			testid: "bar",
			position: "sticky",
			color: "dark",
		});
		expect(parts()).toEqual(["brand", "navigation", "search-toggle", "search", "actions"]);
		await view.unmount();
	});

	it("navbar/plain-parts takes a Navigation Menu as it is, with its own Menu button", async () => {
		await resize(PHONE);
		const view = await mountPage({});
		const menu = part("navigation").querySelector<HTMLElement>('[data-slot="toggle"] button')!;
		menu.focus();
		await press("{Enter}");
		expect(shows(part("navigation").querySelector('[data-slot="list"]')!)).toBe(true);
		expect(isOpen()).toBe(false);
		await view.unmount();
	});

	it("navbar/optional-parts renders no part without a slot, and leaves no room for an empty one", async () => {
		await resize(PHONE);
		const bare = await mountPage({ scenario: "bare" });
		expect(parts()).toEqual(["brand"]);
		await bare.unmount();
		// React and Solid leave an empty part out, and the rest keep an element the recipe hides.
		const seen = () =>
			[...bar().children].filter(shows).map((child) => (child as HTMLElement).dataset.slot);
		const empty = await mountPage({ scenario: "empty" });
		expect(seen()).toEqual(["brand"]);
		await empty.unmount();
		const filled = await mountPage({ scenario: "empty", ready: true });
		expect(seen()).toEqual(["brand", "search-toggle", "actions"]);
		await filled.unmount();
	});

	it("navbar/order, navbar/wraps, navbar/mirrors-in-rtl: visits the parts in the order they're seen", async () => {
		for (const dir of ["ltr", "rtl"]) {
			for (const width of [SCREEN.width, 600, PHONE.width]) {
				document.documentElement.dir = dir;
				await resize({ width, height: SCREEN.height });
				const view = await mountPage({ scenario: "account" });
				const all = stops();
				const wide = width >= FOLD;
				expect(all.map(nameOf)).toEqual(
					wide
						? ["Acme", "Products", "Pricing", "Search the shop", "Go", "Cart", "Me"]
						: ["Acme", "Menu", "Search", "Cart", "Me"],
				);
				all[0]!.focus();
				for (const [index, one] of all.entries()) {
					expect(focused()).toBe(one);
					const next = all[index + 1];
					if (!next) {
						break;
					}
					const from = one.getBoundingClientRect();
					const to = next.getBoundingClientRect();
					const after = dir === "ltr" ? to.left >= from.right : to.right <= from.left;
					expect(
						after || to.top >= from.bottom,
						`${dir} ${width}: ${nameOf(next)} comes after ${nameOf(one)}`,
					).toBe(true);
					await userEvent.keyboard("{Tab}");
				}
				expect(bar().offsetHeight).toBe(ROW);
				expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width);
				await view.unmount();
			}
		}
	});

	it("navbar/solid, navbar/edge, navbar/target-size: has a background, a line and room to press", async () => {
		await resize(PHONE);
		for (const color of ["neutral", "light", "dark"] as const) {
			const view = await mountPage({ color });
			const look = getComputedStyle(bar());
			expect(look.backgroundColor).not.toMatch(/transparent|, 0\)|\/ 0\)/);
			expect(look.borderBlockEnd).toMatch(/^1px solid/);
			// The search button and Menu take the bar's text color, or they'd be lost on it.
			expect(getComputedStyle(searchButton()).color).toBe(look.color);
			for (const one of stops()) {
				const { width, height } = one.getBoundingClientRect();
				expect(Math.min(width, height), nameOf(one)).toBeGreaterThanOrEqual(24);
			}
			await view.unmount();
		}
	});

	it("navbar/text-contrast gives a plain link the bar's color, under the pointer too", async () => {
		for (const color of ["neutral", "light", "dark"] as const) {
			const view = await mountPage({ scenario: "empty", ready: true, color });
			const link = find("a[href]", part("actions"));
			expect(getComputedStyle(link).color).toBe(getComputedStyle(bar()).color);
			await userEvent.hover(link);
			expect(link.matches(":hover")).toBe(true);
			expect(getComputedStyle(link).color).toBe(getComputedStyle(bar()).color);
			await userEvent.unhover(link);
			await view.unmount();
		}
	});

	it("lines up a plain link's text with the middle of the bar", async () => {
		const view = await mountPage({ scenario: "empty", ready: true });
		const text = document.createRange();
		text.selectNodeContents(find("a[href]", part("actions")));
		const middle = ({ top, height }: DOMRect) => top + height / 2;
		const box = middle(part("actions").getBoundingClientRect());
		// Each system rounds the font's own box its own way, by less than a pixel.
		expect(Math.abs(middle(text.getBoundingClientRect()) - box)).toBeLessThanOrEqual(1);
		await view.unmount();
	});

	it("sizes a link in the actions like the main links beside it", async () => {
		await mountPage({});
		const size = (slot: string) => getComputedStyle(find("a[href]", part(slot))).fontSize;
		expect(size("actions")).toBe(size("navigation"));
	});

	it("navbar/search-shows in the bar from 640px, and behind one button under it", async () => {
		const view = await mountPage({});
		for (const width of [FOLD, FOLD - 1]) {
			await resize({ width, height: SCREEN.height });
			expect(shows(field()), `the field at ${width}px`).toBe(width >= FOLD);
			expect(shows(searchButton()), `the button at ${width}px`).toBe(width < FOLD);
		}
		await view.unmount();
	});

	it("navbar/search-name is Search, open and closed, or yours", async () => {
		await resize(PHONE);
		const view = await mountPage({});
		await expect.element(page.getByRole("button", { name: "Search", exact: true })).toBeVisible();
		await openSearch();
		await expect.element(page.getByRole("button", { name: "Search", exact: true })).toBeVisible();
		await view.unmount();

		const own = await mountPage({ scenario: "own" });
		expect(part("search-toggle").querySelectorAll("button")).toHaveLength(1);
		expect(nameOf(searchButton())).toBe("Suche");
		await openSearch();
		await press("{Escape}");
		expect(focused()).toBe(searchButton());
		await own.unmount();
	});

	it("navbar/search-focus goes from the button to the field, the form's button and the first action", async () => {
		await resize(PHONE);
		const view = await mountPage({ scenario: "page" });
		await openSearch();
		const open = part("search").getBoundingClientRect();
		expect(Math.abs(open.top - bottom()), "right under the bar").toBeLessThanOrEqual(1);
		expect([open.left, open.right], "as wide as the bar").toEqual([0, PHONE.width]);
		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(PHONE.width);
		await press("{Tab}");
		expect(nameOf(focused())).toBe("Go");
		expect(isOpen()).toBe(true);
		await press("{Tab}");
		expect(nameOf(focused())).toBe("Cart");
		if (scripted()) {
			expect(isOpen(), "closed once focus has left it").toBe(false);
		}
		await press("{Tab}{Tab}");
		expect(focused().className).toBe("row");
		expect(shows(field()), "gone once focus is in the page").toBe(false);
		await view.unmount();
	});

	it("navbar/search-focus gives focus back to the button on Escape and on a second press", async () => {
		await resize(PHONE);
		const view = await mountPage({});
		await openSearch();
		await press("{Escape}");
		expect(isOpen()).toBe(false);
		expect(focused()).toBe(searchButton());
		await userEvent.click(searchButton());
		expect(isOpen()).toBe(true);
		await userEvent.click(searchButton());
		await frames();
		expect(isOpen(), "a second press closes it").toBe(false);
		expect(focused()).toBe(searchButton());
		await view.unmount();
	});

	it(
		"navbar/search-focus closes on the first Escape, and keeps the text",
		interactive,
		async () => {
			await resize(PHONE);
			const view = await mountPage({});
			await openSearch();
			await press("speakers");
			// These cancel a word people are composing. Safari's has `isComposing` false and this `keyCode`.
			for (const composing of [{ isComposing: true }, { keyCode: 229 }]) {
				const event = new KeyboardEvent("keydown", {
					key: "Escape",
					bubbles: true,
					cancelable: true,
					...composing,
				});
				field().dispatchEvent(event);
				expect(event.defaultPrevented).toBe(false);
				expect(isOpen()).toBe(true);
			}
			// A list of suggestions takes the key first.
			const take = (event: Event) => event.preventDefault();
			field().addEventListener("keydown", take);
			await press("{Escape}");
			expect(isOpen()).toBe(true);
			field().removeEventListener("keydown", take);

			await press("{Escape}");
			expect(isOpen()).toBe(false);
			expect(field().value).toBe("speakers");
			expect(focused()).toBe(searchButton());

			// In the bar of a wide screen, the key is the browser's own.
			await resize(SCREEN);
			const event = new KeyboardEvent("keydown", {
				key: "Escape",
				bubbles: true,
				cancelable: true,
			});
			field().dispatchEvent(event);
			expect(event.defaultPrevented).toBe(false);
			await view.unmount();
		},
	);

	it(
		"navbar/search-focus closes as the form is sent, and where the bar has room for it",
		interactive,
		async () => {
			await resize(PHONE);
			const view = await mountPage({});
			// A router that loads no page.
			const stay = (event: Event) => event.preventDefault();
			document.addEventListener("submit", stay);
			await openSearch();
			await press("speakers{Enter}");
			document.removeEventListener("submit", stay);
			expect(isOpen()).toBe(false);

			await openSearch();
			await resize({ width: FOLD - 1, height: SCREEN.height });
			expect(isOpen(), "still folded").toBe(true);
			await resize(SCREEN);
			await expect.poll(() => isOpen()).toBe(false);
			expect(shows(field())).toBe(true);
			expect(field().value).toBe("speakers");
			await view.unmount();
		},
	);

	it(
		"navbar/search-focus focuses the button first, in a browser that doesn't on a press",
		interactive,
		async () => {
			await resize(PHONE);
			const view = await mountPage({});
			// A click from a script moves no focus, like one in Safari.
			searchButton().click();
			await frames();
			expect(focused()).toBe(field());
			await press("{Escape}");
			expect(focused()).toBe(searchButton());
			await view.unmount();
		},
	);

	it(
		"navbar/search-focus closes on a second press inside something that takes focus",
		interactive,
		async () => {
			await resize(PHONE);
			const view = await mountPage({});
			const around = bar().parentElement!;
			around.tabIndex = -1;
			await openSearch();
			// Safari focuses no button on a press. What's around it takes focus, and then the click comes.
			around.focus();
			await frames();
			expect(isOpen(), "still open as the press starts").toBe(true);
			searchButton().click();
			await frames();
			expect(isOpen(), "closed as it ends").toBe(false);
			await view.unmount();
		},
	);

	it(
		"navbar/search-focus leaves nothing listening on the page once the bar is gone",
		interactive,
		async () => {
			await resize(PHONE);
			const view = await mountPage({});
			const old = bar();
			await view.unmount();
			document.body.append(old);
			const outside = document.createElement("button");
			document.body.append(outside);
			part("search", old).showPopover();
			outside.focus();
			await frames();
			expect(isOpen(old)).toBe(true);
			old.remove();
			outside.remove();
		},
	);

	it("navbar/focus-not-covered keeps what has focus below it, up and down a long page", async () => {
		for (const size of [SCREEN, PHONE]) {
			await resize(size);
			const view = await mountPage({ scenario: "page" });
			const rows = findAll(".row");
			rows.at(-1)!.focus();
			await frames();
			expect(bar().getBoundingClientRect().top, "it stays at the top").toBe(0);
			for (const row of [...rows].reverse().slice(1)) {
				await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
				expect(focused()).toBe(row);
				expect(row.getBoundingClientRect().top, nameOf(row)).toBeGreaterThanOrEqual(bottom());
			}
			for (const row of rows.slice(1)) {
				await userEvent.keyboard("{Tab}");
				expect(focused()).toBe(row);
				expect(row.getBoundingClientRect().top, nameOf(row)).toBeGreaterThanOrEqual(bottom());
				expect(row.getBoundingClientRect().bottom, nameOf(row)).toBeLessThan(size.height + 1);
			}
			await view.unmount();
		}
	});

	it("navbar/leaves-room scrolls away on a screen under 480px tall", async () => {
		const view = await mountPage({ scenario: "page" });
		for (const size of [SHORT, { width: SCREEN.width, height: 479 }]) {
			await resize(size);
			scrollTo(0, DOWN);
			await frames();
			expect(bottom()).toBeLessThan(0);
			expect(getComputedStyle(document.documentElement).scrollPaddingTop).toBe("auto");
		}
		await view.unmount();
	});

	it("navbar/headings-clear shows the heading of a link below it, from the page and from the bar", async () => {
		for (const size of [SCREEN, PHONE]) {
			await resize(size);
			const view = await mountPage({ scenario: "page" });
			for (const link of [find(".row"), part("brand").querySelector("a")!]) {
				scrollTo(0, 0);
				link.focus();
				// The test page stops a link from going anywhere, so this is what following it does.
				location.hash = new URL((link as HTMLAnchorElement).href).hash;
				await frames();
				const { top } = find("#heading").getBoundingClientRect();
				expect(top, `from ${nameOf(link)}`).toBeGreaterThanOrEqual(bottom());
				expect(top).toBeLessThan(size.height / 2);
				history.replaceState(null, "", location.pathname + location.search);
			}
			await view.unmount();
		}
	});

	it("navbar/page-keeps-still as focus moves through it and people type", async () => {
		for (const [scenario, size] of [
			["page", SCREEN],
			["page", PHONE],
			["controls", SCREEN],
		] as const) {
			await resize(size);
			const view = await mountPage({ scenario });
			const moved: Array<string> = [];
			const check = async (what: string) => {
				await frames();
				if (Math.abs(scrollY - DOWN) >= 1) {
					moved.push(`${what}: ${scrollY}`);
				}
				scrollTo(0, DOWN);
				await frames();
			};
			// With no size of its own, it would make the bar taller or shorter with the first letter.
			for (const editable of findAll("[contenteditable]")) {
				Object.assign(editable.style, { width: "8rem", height: "2rem" });
			}
			await frames();
			scrollTo(0, DOWN);
			await frames();
			const all = stops();
			expect(all.length).toBeGreaterThanOrEqual(5);
			for (const [index, one] of all.entries()) {
				focused().blur();
				one.focus();
				await check(`focus on ${nameOf(one)}`);
				if (one.matches('input[type="search"], input[type="text"], textarea, [contenteditable]')) {
					await userEvent.keyboard("a");
					await check(`typing in ${nameOf(one)}`);
				}
				const next = all[index + 1];
				// A date and a time have stops of their own inside, before the next control.
				if (!next || one.matches('[type="date"], [type="time"]')) {
					continue;
				}
				await userEvent.keyboard("{Tab}");
				expect(focused()).toBe(next);
				await check(`Tab to ${nameOf(next)}`);
			}
			if (size === PHONE) {
				await openSearch();
				await check("opening the search");
				await userEvent.keyboard("a");
				await check("typing in the open search");
				await press("{Tab}");
				await check("Tab to the form's button");
				await press("{Escape}");
				await check("closing the search");
			}
			expect(moved).toEqual([]);
			await view.unmount();
		}
	});

	it(
		"navbar/page-keeps-still as a section, Menu and the account menu open, and focus moves inside",
		interactive,
		async () => {
			for (const [size, openers] of [
				[SCREEN, ["Products", "Me"]],
				[PHONE, ["Menu", "Me"]],
			] as const) {
				await resize(size);
				const view = await mountPage({ scenario: "page" });
				for (const name of openers) {
					scrollTo(0, DOWN);
					await frames();
					const opener = stops().find((one) => nameOf(one) === name)!;
					opener.focus();
					await press("{Enter}");
					const key = name === "Me" ? "{ArrowDown}" : "{Tab}";
					if (!focused().closest(":popover-open")) {
						await press(key);
					}
					expect(focused().closest(":popover-open"), `focus is in ${name}`).not.toBeNull();
					expect(scrollY, `${name} opens`).toBe(DOWN);
					await press(key);
					expect(scrollY, `focus moves in ${name}`).toBe(DOWN);
					await press("{Escape}");
					expect(scrollY, `${name} closes`).toBe(DOWN);
					focused().blur();
				}
				await view.unmount();
			}
		},
	);

	it(
		"navbar/height-token is the bar's height on the page while it stays",
		interactive,
		async () => {
			const token = () => document.documentElement.style.getPropertyValue("--navbar--height");
			const view = await mountPage({ position: "static" });
			await frames();
			expect(token()).toBe("");
			await view.rerender({ position: "sticky" });
			await view.expectParity("stays");
			await expect.poll(token).toBe(`${ROW}px`);
			bar().style.setProperty("--navbar--min-height", "104px");
			await expect.poll(token).toBe("104px");
			await view.rerender({ position: "static" });
			await view.expectParity("scrolls-away");
			await expect.poll(token).toBe("");
			await view.rerender({ position: "sticky" });
			await view.expectParity("stays-again");
			await expect.poll(token).toBe("104px");
			await view.unmount();
			expect(token()).toBe("");
		},
	);

	it("navbar/before-script works with no script: its links, its form and the search's button", async () => {
		await resize(PHONE);
		const view = await mountPage({});
		const hrefs = ["#home", "#products", "#headphones", "#heading", "#cart"];
		expect([...bar().querySelectorAll("a")].map((link) => link.getAttribute("href"))).toEqual(
			hrefs,
		);
		const search = part("search");
		expect(search.getAttribute("popover")).toBe("auto");
		expect(searchButton().getAttribute("popovertarget")).toBe(search.id);
		expect(searchButton().getAttribute("aria-controls")).toBe(search.id);
		expect(search.querySelector("form")!.getAttribute("action")).toBe("/search");
		expect(search.querySelector("[autofocus]")).toBeNull();
		await openSearch();

		// Every link, folded and unfolded. Without a script, the browser opens each list from its button.
		await press("{Escape}");
		const reached = new Set<string>();
		for (const size of [PHONE, SCREEN]) {
			for (const open of findAll(":popover-open")) {
				open.hidePopover();
			}
			await resize(size);
			stops()[0]!.focus();
			while (bar().contains(focused())) {
				const here = focused();
				reached.add(`${size.width} ${here.getAttribute("href")}`);
				if (here.matches('[popovertarget], [data-slot="trigger"]') && here !== searchButton()) {
					await press("{Enter}");
				}
				await press("{Tab}");
				if (focused() === here || focused() === stops()[0]) {
					break;
				}
			}
			for (const href of hrefs) {
				expect(reached).toContain(`${size.width} ${href}`);
			}
		}
		await view.unmount();
	});

	it("navbar/no-motion never animates or hides, whether or not people ask for less motion", async () => {
		for (const value of ["no-preference", "reduce"]) {
			await emulate({ name: "prefers-reduced-motion", value });
			const view = await mountPage({ scenario: "page" });
			const motion = withoutReset(() =>
				[bar(), ...bar().children].map((element) => {
					const { transitionDuration, animationName } = getComputedStyle(element);
					return [transitionDuration, animationName];
				}),
			);
			expect(motion).toEqual(motion.map(() => ["0s", "none"]));
			const height = bar().offsetHeight;
			scrollTo(0, 1000);
			await frames();
			expect(bar().getBoundingClientRect().top).toBe(0);
			expect(bar().offsetHeight).toBe(height);
			stops()[0]!.focus();
			expect(focused()).toBe(stops()[0]);
			await view.unmount();
		}
	});
});
