import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import AppLayoutAnatomy from "../../../src/components/app-layout/examples/AppLayoutAnatomy.example.uf.tsx";
import AppLayoutContent from "../../../src/components/app-layout/examples/AppLayoutContent.example.uf.tsx";
import AppLayoutFolded from "../../../src/components/app-layout/examples/AppLayoutFolded.example.uf.tsx";
import AppLayoutLanguages from "../../../src/components/app-layout/examples/AppLayoutLanguages.example.uf.tsx";
import AppLayoutPage from "../../../src/components/app-layout/examples/AppLayoutPage.example.uf.tsx";
import AppLayoutPanels from "../../../src/components/app-layout/examples/AppLayoutPanels.example.uf.tsx";
import AppLayoutPlayground from "../../../src/components/app-layout/examples/AppLayoutPlayground.example.uf.tsx";
import AppLayoutSmallScreen from "../../../src/components/app-layout/examples/AppLayoutSmallScreen.example.uf.tsx";
import {
	box,
	DESKTOP,
	fillPage,
	find,
	findAll,
	fits,
	focused,
	frame,
	frames,
	hasSlot,
	main,
	nameOf,
	PHONE,
	press,
	resize,
	SCREEN,
	scripted,
	shows,
	skip,
	skipLink,
	slot,
	stops,
	tabThrough,
	tap,
	uncovered,
	useAppLayoutPage,
	withTouch,
} from "../page";
import server from "./__expected__/ssr.default.html?raw";

const examples = {
	AppLayoutAnatomy,
	AppLayoutContent,
	AppLayoutFolded,
	AppLayoutLanguages,
	AppLayoutPage,
	AppLayoutPanels,
	AppLayoutPlayground,
	AppLayoutSmallScreen,
};
/** Its picture is `inert`, with nothing to press. */
const PICTURE = "AppLayoutAnatomy";
const NEAR = 1;

useAppLayoutPage();

const resetAddress = () => history.replaceState(null, "", location.pathname + location.search);
/** The room after an example, so the page it's on scrolls, as an app's page does. */
function addRoom(): HTMLElement {
	const room = document.createElement("div");
	room.style.height = "100vh";
	document.body.append(room);
	return room;
}
/** The first thing `Tab` reaches in the content. */
const firstInMain = (of: HTMLElement) => stops(main(of))[0];
/** A copy of the page's markup has no script, like the page before it runs. */
function copyOf(of: HTMLElement): HTMLElement {
	const copy = document.createElement("div");
	copy.innerHTML = of.outerHTML;
	return copy;
}

describeTargets("app-layout/app-layout-examples", () => {
	for (const [name, example] of Object.entries(examples)) {
		const picture = name === PICTURE;

		it(`app-layout/one-main, app-layout/named-twice: ${name} is one frame with one main, and no two landmarks of a kind share a name`, async () => {
			const view = await fillPage(await mount(example));
			expect(findAll(".app-layout")).toHaveLength(1);
			expect(findAll("main, [role='main']")).toEqual([main()]);
			expect(find("header", slot("header")).classList).toContain("navbar");
			expect(find("nav", slot("sidebar")).classList).toContain("sidebar");
			const names = findAll("header, nav, main, aside, footer").map(
				(landmark) => `${landmark.tagName} ${landmark.getAttribute("aria-label") ?? ""}`,
			);
			expect(new Set(names).size, names.join(", ")).toBe(names.length);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		});

		it(`app-layout/skip-link, app-layout/skip-target: ${name} starts with the skip link, which goes into the main`, async () => {
			const room = addRoom();
			const view = await fillPage(await mount(example));
			expect(skipLink().getAttribute("href")).toBe(`#${main().id}`);
			if (picture) {
				expect(stops(document.body)).toEqual([]);
			} else {
				expect(stops(document.body)[0]).toBe(skipLink());
				focused().blur();
				await press("{Tab}");
				expect(focused()).toBe(skipLink());
				expect(uncovered(skipLink())).toBe(true);
				await skip(frame(), scripted());
				if (scripted()) {
					expect(focused()).toBe(main());
					expect(location.hash).toBe("");
				}
				await press("{Tab}");
				expect(focused()).toBe(firstInMain(frame()));
				resetAddress();
				// A click on plain text, and `Tab` goes on from there with the page where it was.
				const heading = find("h2", main());
				heading.scrollIntoView({ block: "center" });
				await frames();
				const at = scrollY;
				await userEvent.click(heading);
				await press("{Tab}");
				expect(focused(), "after a click").not.toBe(skipLink());
				if (scripted() || frame().dataset.scroll === "page") {
					const after = stops(frame()).find(
						(one) => heading.compareDocumentPosition(one) & Node.DOCUMENT_POSITION_FOLLOWING,
					);
					expect(focused(), "after a click").toBe(after);
				}
				expect(Math.abs(scrollY - at)).toBeLessThanOrEqual(NEAR);
			}
			await view.unmount();
			room.remove();
		});

		it(`app-layout/reflow fits ${name} at 320 pixels, and reaches all of it by keyboard and by touch`, async () => {
			await resize(PHONE);
			const room = addRoom();
			const view = await fillPage(await mount(example));
			fits(frame(), PHONE.width, name);
			if (picture) {
				await view.unmount();
				room.remove();
				return;
			}
			const all = stops(frame());
			const seen = await tabThrough();
			expect(seen.map(nameOf)).toEqual(all.map(nameOf));
			for (const one of all) {
				one.focus();
				await frames();
				expect(uncovered(one), nameOf(one)).toBe(true);
				fits(frame(), PHONE.width, `${name}, ${nameOf(one)}`);
			}
			focused().blur();
			// Each tap has to land on what it's for, so nothing covers it.
			const tapped: Array<Element | null> = [];
			const note = (event: Event) => {
				tapped.push((event.target as Element).closest("a, button"));
				if ((event.target as Element).closest("a")) {
					event.preventDefault();
				}
			};
			frame().addEventListener("click", note, true);
			await withTouch(async () => {
				for (const one of all.filter((stop) => stop.matches("a, button") && stop !== skipLink())) {
					await tap(one);
					expect(tapped.at(-1), nameOf(one)).toBe(one);
					fits(frame(), PHONE.width, `${name}, after ${nameOf(one)}`);
				}
			});
			await view.unmount();
			room.remove();
		});

		it(`app-layout/focus-not-covered keeps what has focus in ${name} in view, with Tab and Shift+Tab, and a heading people follow a link to`, async () => {
			const room = addRoom();
			const view = await fillPage(await mount(example));
			expect(document.documentElement.scrollHeight).toBeGreaterThan(SCREEN.height);
			if (picture) {
				await view.unmount();
				room.remove();
				return;
			}
			const header = () => box(slot("header"));
			const stays = () => header().top >= -NEAR;
			const inView = (element: HTMLElement, what: string) => {
				const label = `${nameOf(element) || element.tagName}, ${what}`;
				if (stays() && !slot("header").contains(element) && element !== skipLink()) {
					expect(box(element).top, label).toBeGreaterThanOrEqual(header().bottom - NEAR);
				}
				expect(box(element).bottom, label).toBeLessThanOrEqual(SCREEN.height + NEAR);
				expect(uncovered(element), label).toBe(true);
			};
			const all = stops(frame());
			all[0]!.focus();
			for (const one of all) {
				expect(focused()).toBe(one);
				inView(one, "Tab");
				await press("{Tab}");
			}
			all.at(-1)!.focus();
			for (const one of [...all].reverse()) {
				expect(focused()).toBe(one);
				inView(one, "Shift+Tab");
				await press("{Shift>}{Tab}{/Shift}");
			}
			// The test page stops a link from going anywhere, so this is what following it does.
			const link = find("a[href^='#']", main()) as HTMLAnchorElement;
			scrollTo(0, 0);
			link.focus();
			location.hash = new URL(link.href).hash;
			await frames();
			inView(find(`[id="${new URL(link.href).hash.slice(1)}"]`), "a heading");
			resetAddress();
			await view.unmount();
			room.remove();
		});

		it(`app-layout/source-order visits the parts of ${name} in the order they're seen`, async () => {
			const view = await fillPage(await mount(example));
			const rtl = getComputedStyle(frame()).direction === "rtl";
			const places = Object.fromEntries(
				["header", "sidebar", "main", "aside", "footer"]
					.filter((part) => hasSlot(part))
					.map((part) => [part, box(slot(part))]),
			) as Record<string, DOMRect>;
			// A part the example leaves out is in nobody's way.
			const below = (before: string, after: string) =>
				!places[after] || places[after].top >= places[before]!.bottom - NEAR;
			const beside = (before: string, after: string) =>
				!places[after] ||
				(rtl
					? places[after].right <= places[before]!.left + NEAR
					: places[after].left >= places[before]!.right - NEAR);
			expect(below("header", "sidebar"), "the sidebar after the header").toBe(true);
			expect(below("sidebar", "main") || beside("sidebar", "main"), "the content").toBe(true);
			expect(below("main", "aside") || beside("main", "aside"), "the end panel").toBe(true);
			// Under the content, which is between the side parts or above them.
			expect(below("main", "footer"), "the footer after the content").toBe(true);
			for (const part of frame().children) {
				expect(getComputedStyle(part).order).toBe("0");
			}
			if (!picture) {
				const seen = await tabThrough();
				expect(seen.map(nameOf)).toEqual(stops(frame()).map(nameOf));
			}
			await view.unmount();
		});

		it(`app-layout/first-paint draws ${name} with every part where it stays`, async () => {
			const view = await fillPage(await mount(example));
			const places = () =>
				[...frame().children].filter(shows).map((part) => {
					const { left, top, width } = box(part);
					return [(part as HTMLElement).dataset.slot, left, top, width].join(" ");
				});
			const drawn = places();
			// Beside it, a copy of its markup, which no script has run on.
			const copy = copyOf(view.container.firstElementChild as HTMLElement);
			view.container.append(copy);
			const before = frame(copy);
			expect(box(main(before)).left).toBe(box(main()).left);
			expect(box(main(before)).width).toBe(box(main()).width);
			copy.remove();
			await frames();
			await frames();
			expect(places()).toEqual(drawn);
			await view.unmount();
		});

		for (const size of [DESKTOP, PHONE]) {
			it(`app-layout/no-script has every part and every link of ${name} in reach at ${size.width} pixels with no script, and its skip link goes into the main`, async () => {
				await resize(size);
				const mounted = await fillPage(await mount(example));
				const copy = copyOf(mounted.container.firstElementChild as HTMLElement);
				await mounted.unmount();
				document.body.append(copy);
				await frames();
				const before = frame(copy);
				for (const part of before.children) {
					expect(shows(part), (part as HTMLElement).dataset.slot).toBe(true);
				}
				fits(before, size.width, name);
				const links = [...before.querySelectorAll<HTMLElement>("a[href]")];
				expect(links.length).toBeGreaterThan(5);
				if (!picture) {
					const seen = await tabThrough(before);
					for (const link of links) {
						expect(seen, nameOf(link)).toContain(link);
						link.focus();
						await frames();
						expect(uncovered(link), nameOf(link)).toBe(true);
					}
					await skip(before, false);
					await press("{Tab}");
					expect(focused()).toBe(firstInMain(before));
					resetAddress();
				}
				copy.remove();
			});
		}
	}

	it("app-layout/first-paint has the content of AppLayoutFolded at the folded Sidebar's edge in the server's markup, where it is once the script has run", async () => {
		const view = await fillPage(await mount(AppLayoutFolded));
		const start = box(main()).left;
		const rail = box(find("nav", slot("sidebar"))).width;
		expect(start).toBe(box(frame()).left + rail);
		// The server's markup, as the test of its render keeps it.
		const fromServer = document.createElement("div");
		fromServer.innerHTML = server;
		view.container.append(fromServer);
		expect(find("nav", slot("sidebar", frame(fromServer))).hasAttribute("data-collapsed")).toBe(
			true,
		);
		expect(box(find("nav", slot("sidebar", frame(fromServer)))).width).toBe(rail);
		expect(box(main(frame(fromServer))).left).toBe(start);
		fromServer.remove();
		await view.unmount();
	});
});
