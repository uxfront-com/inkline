import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";
import { page, userEvent } from "vitest/browser";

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
	interactive,
	main,
	nameOf,
	PHONE,
	press,
	resize,
	SCREEN,
	scripted,
	SHORT,
	shows,
	skip,
	skipLink,
	slot,
	slots,
	stops,
	tabThrough,
	uncovered,
	useAppLayoutPage,
} from "../page";
import AppLayoutCase from "./AppLayoutCase.uf.tsx";

useAppLayoutPage();

type Props = NonNullable<Parameters<typeof AppLayoutCase>[0]>;
const SCROLLS = ["page", "content"] as const;
const FOOTERS = ["content", "frame"] as const;
/** How far down a long page people are, where a header that stays covers what was above. */
const DOWN = 900;
/** A pixel, which a box's edge can be off by where its size isn't a whole number. */
const NEAR = 1;

const mountPage = async (props: Props = {}) => fillPage(await mount(AppLayoutCase, { props }));
const headerBottom = () => box(slot("header")).bottom;
const sidebar = () => find("nav", slot("sidebar"));
/** What stays in a side part: the part itself, or the one element in it under a footer across the bottom. */
const staying = (name: "sidebar" | "aside", footerAnchor: string) =>
	footerAnchor === "content"
		? slot(name)
		: name === "sidebar"
			? sidebar()
			: (slot(name).firstElementChild as HTMLElement);
const resetAddress = () => history.replaceState(null, "", location.pathname + location.search);
/** The end of what scrolls: the page, or the frame's content. */
async function scrollToEnd(scroll: string) {
	if (scroll === "content") {
		main().scrollTop = main().scrollHeight;
	}
	scrollTo(0, document.documentElement.scrollHeight);
	await frames();
}

describeTargets("app-layout/app-layout", () => {
	it("app-layout/same-markup renders each scenario the same on every target", async () => {
		// The folded Sidebar's tooltips differ on Astro, so its markup is compared on the server alone.
		for (const scenario of ["full", "content", "plain", "bare"]) {
			const view = await mountScenario(AppLayoutCase, scenario);
			await view.expectParity(scenario);
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("app-layout/one-main renders the page's one main, with the page in it, and with nothing else too", async () => {
		const full = await mountPage();
		expect(findAll("main, [role='main']")).toEqual([main()]);
		expect(main().tagName).toBe("MAIN");
		expect(main().contains(find("h1"))).toBe(true);
		await full.unmount();
		const bare = await mountPage({ scenario: "bare" });
		expect(findAll("main, [role='main']")).toEqual([main()]);
		expect(slots()).toEqual(["skip-link", "main"]);
		await bare.unmount();
	});

	it("app-layout/banner-outside keeps the header and the footer outside the main and every sectioning element", async () => {
		for (const scenario of ["full", "plain"] as const) {
			const view = await mountPage({ scenario });
			for (const landmark of [find("header", slot("header")), slot("footer")]) {
				expect(landmark.parentElement!.closest("main, article, aside, nav, section")).toBeNull();
			}
			expect(slot("footer").tagName).toBe("FOOTER");
			await expect.element(page.getByRole("banner")).toBeInTheDocument();
			await expect.element(page.getByRole("contentinfo")).toBeInTheDocument();
			expect(page.getByRole("banner").elements()).toHaveLength(1);
			expect(page.getByRole("contentinfo").elements()).toHaveLength(1);
			await view.unmount();
		}
	});

	it("app-layout/takes-components adds no landmark around the Navbar and the Sidebar, which go in unchanged", async () => {
		const view = await mountPage();
		for (const name of ["header", "sidebar"]) {
			const part = slot(name);
			expect(part.tagName).toBe("DIV");
			expect(part.getAttributeNames().sort()).toEqual(["data-slot"]);
		}
		expect(find("header", slot("header")).classList).toContain("navbar");
		expect(sidebar().classList).toContain("sidebar");
		expect(page.getByRole("navigation").elements()).toEqual([sidebar()]);
		await expect.element(page.getByRole("navigation", { name: "Workspace" })).toBeInTheDocument();
		await view.unmount();
	});

	it("app-layout/named-twice names the end panel when the app says so, and adds no name of its own", async () => {
		const full = await mountPage();
		expect(slot("aside").tagName).toBe("ASIDE");
		expect(slot("aside").getAttribute("aria-label")).toBe("Details");
		await expect.element(page.getByRole("complementary", { name: "Details" })).toBeInTheDocument();
		await full.unmount();
		const own = await mountPage({ scenario: "empty", ready: true });
		expect(slot("aside").hasAttribute("aria-label")).toBe(false);
		expect(main().hasAttribute("aria-label")).toBe(false);
		await own.unmount();
	});

	it("app-layout/attributes says what scrolls and where the footer goes, names each part and carries your attributes", async () => {
		const plain = await mountPage();
		expect(frame().id).toBe("frame");
		expect(frame().classList).toContain("app-layout");
		expect(frame().classList).toContain("shop");
		expect(frame().dataset).toMatchObject({ testid: "frame", scroll: "page", footer: "content" });
		expect(slots()).toEqual(["skip-link", "header", "sidebar", "main", "aside", "footer"]);
		await plain.unmount();
		const asked = await mountPage({ scroll: "content", footerAnchor: "frame" });
		expect(frame().dataset).toMatchObject({ scroll: "content", footer: "frame" });
		await asked.unmount();
	});

	it("renders no part without a slot, and leaves no room for an empty one", async () => {
		// React and Solid leave an empty part out, and the rest keep an element the recipe hides.
		const seen = () =>
			[...frame().children].filter(shows).map((child) => (child as HTMLElement).dataset.slot);
		const empty = await mountPage({ scenario: "empty" });
		expect(seen()).toEqual(["skip-link", "main"]);
		expect(box(main()).width).toBe(SCREEN.width);
		await empty.unmount();
		const filled = await mountPage({ scenario: "empty", ready: true });
		expect(seen()).toEqual(["skip-link", "main", "aside", "footer"]);
		await filled.unmount();
	});

	it("app-layout/skip-link is the first thing Tab reaches, and shows while it has focus, over a header that stays", async () => {
		for (const size of [SCREEN, PHONE]) {
			await resize(size);
			const view = await mountPage({ position: "sticky" });
			const link = skipLink();
			expect(link.textContent).toBe("Skip to content");
			expect(link.getAttribute("href")).toBe(`#${main().id}`);
			expect(box(link).width).toBeLessThanOrEqual(NEAR);
			expect(stops(document.body)[0]).toBe(link);
			focused().blur();
			await press("{Tab}");
			expect(focused()).toBe(link);
			expect(box(link).width).toBeGreaterThan(40);
			expect(box(link).top).toBeGreaterThanOrEqual(0);
			expect(box(link).left).toBeGreaterThanOrEqual(0);
			expect(box(link).right).toBeLessThanOrEqual(size.width);
			expect(uncovered(link)).toBe(true);
			expect(getComputedStyle(link).outlineStyle).toBe("solid");
			expect(getComputedStyle(link).outlineWidth).toBe("2px");
			await press("{Tab}");
			expect(box(link).width).toBeLessThanOrEqual(NEAR);
			await view.unmount();
		}
	});

	it("app-layout/skip-link takes its text from skipLabel", async () => {
		const view = await mountPage({ scenario: "plain" });
		expect(skipLink().textContent).toBe("Zum Inhalt springen");
		await view.unmount();
	});

	it("app-layout/skip-target goes to the main, and the next Tab goes to its first control", async () => {
		for (const scroll of SCROLLS) {
			const view = await mountPage({ scroll, position: "sticky", long: true });
			// Twice, since the main gives up its focus as focus moves on.
			for (const time of ["first", "again"]) {
				await skip(frame(), scripted());
				if (scripted()) {
					expect(focused(), time).toBe(main());
					expect(location.hash, time).toBe("");
					expect(getComputedStyle(main()).outlineStyle, time).toBe(
						scroll === "page" ? "none" : "solid",
					);
				}
				expect(box(main()).top, time).toBeGreaterThanOrEqual(headerBottom() - NEAR);
				await press("{Tab}");
				expect(nameOf(focused()), time).toBe("Row 0");
				expect(main().getAttribute("tabindex"), time).toBe(scroll === "page" ? null : "0");
				resetAddress();
			}
			await view.unmount();
		}
	});

	it("app-layout/skip-target scrolls the start of the content into view, past a header that scrolls away", async () => {
		for (const size of [SCREEN, PHONE]) {
			await resize(size);
			const view = await mountPage({ long: true });
			const what = `${size.width} wide`;
			skipLink().focus();
			await frames();
			expect(scrollY, what).toBe(0);
			// The header, and on a phone the Sidebar, are above the content.
			expect(box(main()).top, what).toBeGreaterThan(40);
			await skip(frame(), scripted());
			expect(scrollY, what).toBeGreaterThan(40);
			expect(Math.abs(box(main()).top), what).toBeLessThanOrEqual(NEAR);
			resetAddress();
			await view.unmount();
		}
	});

	it(
		"app-layout/skip-target leaves a press with a modifier to the browser",
		interactive,
		async () => {
			const view = await mountPage();
			const prevented: Array<boolean> = [];
			// The test page lets no link leave it, so this stands in for the browser's new tab.
			const note = (event: Event) => {
				prevented.push(event.defaultPrevented);
				event.preventDefault();
			};
			frame().parentElement!.addEventListener("click", note);
			for (const modifier of ["metaKey", "ctrlKey", "shiftKey", "altKey"]) {
				skipLink().dispatchEvent(
					new MouseEvent("click", { bubbles: true, cancelable: true, [modifier]: true }),
				);
				expect(focused(), modifier).not.toBe(main());
			}
			skipLink().dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
			expect(prevented).toEqual([false, false, false, false, true]);
			expect(focused()).toBe(main());
			await view.unmount();
		},
	);

	it("app-layout/skip-target sends Tab on from a click on plain text, after the skip link too, with the page where it was", async () => {
		const view = await mountPage({ long: true });
		await skip(frame(), scripted());
		resetAddress();
		const heading = find("#heading");
		heading.scrollIntoView({ block: "center" });
		await frames();
		const at = scrollY;
		await userEvent.click(heading);
		expect(focused()).not.toBe(main());
		expect(main().hasAttribute("tabindex")).toBe(false);
		await press("{Tab}");
		// The next control after the heading, and not the page's first row.
		expect(nameOf(focused())).toBe("Edit");
		expect(findAll(".row").some((row) => row === focused())).toBe(false);
		expect(Math.abs(scrollY - at)).toBeLessThanOrEqual(NEAR);
		await view.unmount();
	});

	it(
		"app-layout/skip-target gives a main that scrolls no focus on a click, and keeps its place in the Tab order",
		interactive,
		async () => {
			const view = await mountPage({ scroll: "content", long: true });
			const heading = find("#heading");
			heading.scrollIntoView({ block: "center" });
			await frames();
			const at = main().scrollTop;
			await userEvent.click(heading);
			expect(focused()).not.toBe(main());
			await expect.poll(() => main().getAttribute("tabindex")).toBe("0");
			expect(stops(frame())).toContain(main());
			await press("{Tab}");
			expect(nameOf(focused())).toBe("Edit");
			expect(Math.abs(main().scrollTop - at)).toBeLessThanOrEqual(NEAR);
			await view.unmount();
		},
	);

	it("app-layout/page-scrolls lets the page scroll, unless the app asks for the content", async () => {
		const onPage = await mountPage({ position: "sticky", long: true });
		expect(document.documentElement.scrollHeight).toBeGreaterThan(SCREEN.height);
		expect(getComputedStyle(main()).overflowY).toBe("visible");
		expect(main().hasAttribute("tabindex")).toBe(false);
		expect(stops(frame())).not.toContain(main());
		await onPage.unmount();
		const inContent = await mountPage({ scroll: "content", position: "sticky", long: true });
		expect(document.documentElement.scrollHeight).toBeLessThanOrEqual(SCREEN.height);
		expect(box(frame()).height).toBe(SCREEN.height);
		expect(main().scrollHeight).toBeGreaterThan(main().clientHeight);
		await inContent.unmount();
	});

	it("app-layout/scroller-focusable gives a main that scrolls a place in the Tab order, a ring and the keys", async () => {
		const view = await mountPage({ scroll: "content", long: true });
		const all = stops(frame());
		expect(all).toContain(main());
		all[all.indexOf(main()) - 1]!.focus();
		await press("{Tab}");
		expect(focused()).toBe(main());
		expect(getComputedStyle(main()).outlineStyle).toBe("solid");
		expect(getComputedStyle(main()).outlineWidth).toBe("2px");
		expect(getComputedStyle(main()).outlineOffset).toBe("-2px");
		await press("{PageDown}");
		await expect.poll(() => main().scrollTop).toBeGreaterThan(0);
		await expect.element(view.locator).toHaveNoAxeViolations();
		await view.unmount();
	});

	for (const scroll of SCROLLS) {
		for (const footerAnchor of FOOTERS) {
			it(`app-layout/focus-not-covered keeps what has focus in view as the ${scroll} scrolls, with the footer on the ${footerAnchor}`, async () => {
				for (const size of [SCREEN, PHONE]) {
					await resize(size);
					const view = await mountPage({ scroll, footerAnchor, position: "sticky", long: true });
					const what = `${size.width} wide`;
					const rows = findAll(".row");
					const inView = (element: HTMLElement) => {
						const name = `${nameOf(element) || element.tagName}, ${what}`;
						expect(box(element).top, name).toBeGreaterThanOrEqual(headerBottom() - NEAR);
						expect(box(element).bottom, name).toBeLessThanOrEqual(size.height + NEAR);
						expect(uncovered(element), name).toBe(true);
					};
					rows.at(-1)!.focus();
					await frames();
					expect(box(slot("header")).top, `the header stays, ${what}`).toBe(0);
					for (const row of [...rows].reverse().slice(1)) {
						await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
						expect(focused()).toBe(row);
						inView(row);
					}
					for (const row of rows.slice(1)) {
						await userEvent.keyboard("{Tab}");
						expect(focused()).toBe(row);
						inView(row);
					}
					// A link to a heading. The test page stops a link, so this is what following it does.
					rows[0]!.focus();
					location.hash = "#heading";
					await frames();
					inView(find("#heading"));
					resetAddress();
					// At the end of the page, where the footer is.
					await scrollToEnd(scroll);
					for (const last of [
						find("button", slot("aside")),
						find("a", slot("footer")),
						[...sidebar().querySelectorAll<HTMLElement>("a[href]")].at(-1)!,
					]) {
						last.focus();
						await frames();
						inView(last);
					}
					await view.unmount();
				}
			});
		}
	}

	for (const footerAnchor of FOOTERS) {
		it(`app-layout/panel-in-reach keeps each side panel no taller than the room it has, with the footer on the ${footerAnchor}`, async () => {
			for (const size of [SCREEN, DESKTOP]) {
				await resize(size);
				const view = await mountPage({ footerAnchor, position: "sticky", long: true });
				for (const at of [0, DOWN, document.documentElement.scrollHeight]) {
					scrollTo(0, at);
					await frames();
					for (const name of ["sidebar", "aside"] as const) {
						const panel = staying(name, footerAnchor);
						const what = `${name} at ${at}, ${size.width} wide`;
						// A footer across the bottom takes its own height from the panel as it comes into view.
						const lifted = footerAnchor === "frame" && at > DOWN ? box(slot("footer")).height : 0;
						expect(box(panel).top, what).toBeGreaterThanOrEqual(headerBottom() - lifted - NEAR);
						expect(box(panel).bottom, what).toBeLessThanOrEqual(size.height + NEAR);
						expect(box(panel).height, what).toBeLessThanOrEqual(
							size.height - headerBottom() + NEAR,
						);
						expect(box(panel).height, what).toBeGreaterThan(0);
					}
					if (at === DOWN) {
						expect(box(sidebar()).top, "the Sidebar stays").toBeLessThanOrEqual(
							headerBottom() + NEAR,
						);
					}
					const lastLink = [...sidebar().querySelectorAll<HTMLElement>("a[href]")].at(-1)!;
					lastLink.focus({ preventScroll: true });
					expect(uncovered(lastLink), `the last link at ${at}`).toBe(true);
				}
				// At the end of the page, the footer is between the panels or under them.
				const footer = box(slot("footer"));
				if (footerAnchor === "frame") {
					expect(footer.width).toBe(size.width);
					expect(box(sidebar()).bottom).toBeLessThanOrEqual(footer.top + NEAR);
					expect(box(slot("aside")).bottom).toBeLessThanOrEqual(footer.top + NEAR);
				} else {
					expect(footer.left).toBeGreaterThanOrEqual(box(slot("sidebar")).right - NEAR);
					expect(footer.right).toBeLessThanOrEqual(box(slot("aside")).left + NEAR);
				}
				await view.unmount();
			}
		});
	}

	it("app-layout/panel-in-reach keeps a short page as tall as the screen, with a footer across the bottom", async () => {
		const view = await mountPage({ footerAnchor: "frame", position: "sticky" });
		expect(document.documentElement.scrollHeight).toBeLessThanOrEqual(SCREEN.height);
		expect(box(frame()).height).toBe(SCREEN.height);
		expect(Math.abs(box(slot("footer")).bottom - SCREEN.height)).toBeLessThanOrEqual(NEAR);
		expect(box(sidebar()).bottom).toBeLessThanOrEqual(box(slot("footer")).top + NEAR);
		expect(Math.abs(box(sidebar()).top - headerBottom())).toBeLessThanOrEqual(NEAR);
		await view.unmount();
	});

	it("app-layout/short-screen lets nothing stay, and fixes no height, on a short screen", async () => {
		for (const scroll of SCROLLS) {
			for (const footerAnchor of FOOTERS) {
				const view = await mountPage({ scroll, footerAnchor, position: "sticky", long: true });
				for (const size of [SHORT, { width: SCREEN.width, height: 479 }]) {
					await resize(size);
					const what = `${scroll}, ${footerAnchor}, ${size.width} wide`;
					expect(document.documentElement.scrollHeight, what).toBeGreaterThan(DOWN + size.height);
					scrollTo(0, DOWN);
					await frames();
					expect(scrollY, what).toBe(DOWN);
					expect(headerBottom(), what).toBeLessThan(0);
					expect(box(sidebar()).bottom, what).toBeLessThan(0);
					expect(getComputedStyle(main()).overflowY, what).toBe("visible");
					scrollTo(0, 0);
				}
				await view.unmount();
			}
		}
	});

	it("app-layout/reflow, app-layout/end-panel-below: is one column at 320 pixels, in the order of the code, with every part in reach", async () => {
		await resize(PHONE);
		for (const scroll of SCROLLS) {
			for (const footerAnchor of FOOTERS) {
				const view = await mountPage({ scroll, footerAnchor, position: "sticky" });
				const what = `${scroll}, ${footerAnchor}`;
				// From the top, where a header that stays is over nothing yet.
				scrollTo(0, 0);
				await frames();
				fits(frame(), PHONE.width, what);
				const parts = ["header", "sidebar", "main", "aside", "footer"].map((name) => slot(name));
				for (const [index, part] of parts.entries()) {
					expect(box(part).left, what).toBe(0);
					expect(box(part).width, what).toBe(PHONE.width);
					const next = parts[index + 1];
					if (next) {
						expect(box(next).top, what).toBeGreaterThanOrEqual(box(part).bottom - NEAR);
					}
				}
				const all = stops(frame());
				const seen = await tabThrough();
				expect(seen.map(nameOf), what).toEqual(all.map(nameOf));
				for (const one of all) {
					one.focus();
					await frames();
					expect(uncovered(one), `${what}: ${nameOf(one)}`).toBe(true);
					fits(frame(), PHONE.width, what);
				}
				await view.unmount();
			}
		}
	});

	it("app-layout/end-panel-below holds a long end panel to two fifths of a small screen where the content scrolls, and it scrolls", async () => {
		await resize(PHONE);
		const view = await mountPage({
			scroll: "content",
			position: "sticky",
			long: true,
			details: true,
		});
		const panel = slot("aside");
		expect(box(frame()).height).toBe(PHONE.height);
		expect(Math.abs(box(panel).height - PHONE.height * 0.4)).toBeLessThanOrEqual(NEAR);
		expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight);
		expect(getComputedStyle(panel).overflowY).toBe("auto");
		expect(box(main()).height).toBeGreaterThan(0);
		expect(document.documentElement.scrollHeight).toBeLessThanOrEqual(PHONE.height);
		await view.unmount();
	});

	it("app-layout/source-order, app-layout/mirrors: visits the parts in the order they're seen, with one side panel and with two, in both directions", async () => {
		for (const dir of ["ltr", "rtl"]) {
			for (const scenario of ["full", "plain"] as const) {
				document.documentElement.dir = dir;
				const view = await mountPage({ scenario });
				const what = `${scenario}, ${dir}`;
				const seen = await tabThrough();
				expect(seen.map(nameOf), what).toEqual(stops(frame()).map(nameOf));
				const [header, side, content, footer] = ["header", "sidebar", "main", "footer"].map(
					(name) => box(slot(name)),
				);
				const end = scenario === "full" ? box(slot("aside")) : null;
				/** Whether `after` starts where `before` ends, in the direction of the text. */
				const follows = (before: DOMRect, after: DOMRect) =>
					dir === "ltr" ? after.left >= before.right - NEAR : after.right <= before.left + NEAR;
				expect(side!.top, what).toBeGreaterThanOrEqual(header!.bottom - NEAR);
				expect(follows(side!, content!), what).toBe(true);
				if (end) {
					expect(follows(content!, end), what).toBe(true);
				}
				expect(footer!.top, what).toBeGreaterThanOrEqual(content!.bottom - NEAR);
				// The sidebar is at the start of the frame, and the end panel at the far side.
				const edges = box(frame());
				expect(dir === "ltr" ? side!.left : edges.right - side!.right, what).toBe(
					dir === "ltr" ? edges.left : 0,
				);
				if (end) {
					expect(dir === "ltr" ? edges.right - end.right : end.left, what).toBe(
						dir === "ltr" ? 0 : edges.left,
					);
				}
				for (const part of frame().children) {
					expect(getComputedStyle(part).order, what).toBe("0");
				}
				await view.unmount();
			}
		}
	});

	it("app-layout/first-paint has the content at the Sidebar's edge as it's drawn, folded or not, and it stays there", async () => {
		const widths: Array<number> = [];
		for (const folded of [true, false]) {
			const view = await mount(AppLayoutCase, { props: { folded, position: "sticky" } });
			await fillPage(view);
			const start = box(main()).left;
			expect(start).toBe(box(sidebar()).right);
			// A copy of the markup has no script, like the page before it runs.
			const before = frame().cloneNode(true) as HTMLElement;
			frame().after(before);
			expect(box(main(before)).left).toBe(start);
			before.remove();
			await frames();
			await frames();
			expect(box(main()).left).toBe(start);
			widths.push(start);
			await view.unmount();
		}
		expect(widths[0]).toBeLessThan(widths[1]!);
	});

	it("app-layout/no-script has every part in place and every link in reach in a copy of the markup, and the skip link goes into the main", async () => {
		for (const size of [DESKTOP, PHONE]) {
			await resize(size);
			const view = await mountPage({ position: "sticky" });
			const markup = frame().outerHTML;
			await view.unmount();
			// A copy of the page's markup has no script, like the page before it runs.
			const copy = document.createElement("div");
			copy.innerHTML = markup;
			document.body.append(copy);
			await frames();
			const what = `${size.width} wide`;
			const before = frame(copy);
			expect(slots(before)).toEqual(["skip-link", "header", "sidebar", "main", "aside", "footer"]);
			for (const part of before.children) {
				expect(shows(part), what).toBe(true);
			}
			fits(before, size.width, what);
			const links = [...before.querySelectorAll<HTMLElement>("a[href]")];
			expect(links.map((link) => link.getAttribute("href"))).toEqual([
				`#${main(before).id}`,
				"#heading",
				"#help",
				"#inbox",
				"#orders",
				"#team",
				"#settings",
				"#heading",
				"#heading",
				"#terms",
			]);
			const seen = await tabThrough(before);
			for (const link of links) {
				expect(seen, `${what}: ${nameOf(link)}`).toContain(link);
				link.focus();
				await frames();
				expect(uncovered(link), `${what}: ${nameOf(link)}`).toBe(true);
			}
			await skip(before, false);
			await press("{Tab}");
			expect(nameOf(focused()), what).toBe("Row 0");
			resetAddress();
			copy.remove();
		}
	});
});
