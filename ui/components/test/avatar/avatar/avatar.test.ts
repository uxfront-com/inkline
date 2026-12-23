import { describeTargets, it, mountScenario } from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { userEvent } from "vitest/browser";

import { PHOTO_EVENT, watchPhoto } from "../../../src/components/avatar/photo";
import AvatarCase from "./AvatarCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

const PHOTO =
	"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2280%22%20height%3D%2240%22%2F%3E";
const BROKEN = "data:image/png;base64,AAAA";

// The test page loads no styles, and the recipe sizes the photo, which decides whether a failed one
// shows. Spec files share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());

type Page = Pick<View, "container">;
const avatars = (view: Page) => [...view.container.querySelectorAll<HTMLElement>(".avatar")];
const avatar = (view: Page) => avatars(view)[0]!;
const at = (view: Page, id: string) => view.container.querySelector<HTMLElement>(`#${id}`)!;
const slot = (root: HTMLElement, name: string) =>
	root.querySelector<HTMLElement>(`:scope > [data-slot="${name}"]`);
const photo = (root: HTMLElement) => root.querySelector<HTMLImageElement>(":scope > img")!;
const parts = (root: HTMLElement) =>
	[...root.children].map((part) => part.getAttribute("data-slot"));

/** What people see: the photo, the initials or the icon, by what isn't hidden and has a size. */
function shown(root: HTMLElement): Array<string> {
	const visible = (part: Element | null) =>
		part !== null && getComputedStyle(part).visibility === "visible";
	return [
		...(photo(root)?.naturalWidth > 0 && visible(photo(root)) ? ["photo"] : []),
		...["initials", "icon"].filter((name) => visible(slot(root, name))),
	];
}

/** The avatar recipe's rules for an element, in the order they apply here. */
const rulesFor = (element: Element) =>
	[...(sheet as HTMLStyleElement).sheet!.cssRules]
		.filter((rule): rule is CSSStyleRule => "selectorText" in rule)
		.filter(
			({ selectorText }) => selectorText.includes(".avatar") && element.matches(selectorText),
		);

/**
 * Whether the photo has the sizing that makes Chromium draw nothing for a failed one. Its limits
 * stretch it over the box, as a set width and height would, so only the rule tells the two apart.
 */
function sizedByLimits(root: HTMLElement): boolean {
	const size = rulesFor(photo(root))
		.filter((rule) => rule.style.width !== "")
		.at(-1)?.style;
	return size?.width === "auto" && size.minWidth === "100%";
}

/** An avatar's markup, outside any framework, with an image that has already finished. */
async function finished(attributes: Record<string, string>): Promise<HTMLElement> {
	const root = document.createElement("span");
	const image = document.createElement("img");
	for (const [name, value] of Object.entries(attributes)) {
		image.setAttribute(name, value);
	}
	const settled = new Promise((resolve) => {
		image.addEventListener("load", resolve);
		image.addEventListener("error", resolve);
	});
	root.append(image);
	document.body.append(root);
	if (Object.keys(attributes).length > 0) {
		await settled;
	}
	expect(image.complete).toBe(true);
	loose.push(root);
	return root;
}
const loose: Array<HTMLElement> = [];
afterEach(() => {
	for (const root of loose.splice(0)) {
		root.remove();
	}
});

/** What `photo.ts` says about a root, from when it starts until it's stopped right after. */
function firstWord(root: HTMLElement): Array<unknown> {
	const heard: Array<unknown> = [];
	root.addEventListener(PHOTO_EVENT, (event) => heard.push((event as CustomEvent).detail));
	watchPhoto(root)();
	return heard;
}

describeTargets("avatar/avatar", () => {
	it('"avatar/deterministic-dom": the same props render the same markup on every target, and parts only when given', async () => {
		// `data-image` never appears on Astro, so these avatars have no photo.
		for (const scenario of [
			"named",
			"nameless",
			"word",
			"icon",
			"own-icon",
			"controls",
			"group",
			"sizes",
		]) {
			const view = await mountScenario(AvatarCase, scenario);
			await view.expectParity(scenario);
			expect(avatar(view).querySelectorAll("[id]")).toHaveLength(0);
			await view.unmount();
		}
	});

	it("\"avatar/one-name\": with alt it's one image with one name, and the initials aren't read out", async () => {
		const view = await mountScenario(AvatarCase, "group");
		await expect
			.element(view.getByRole("img", { name: "Ada Lovelace", exact: true }))
			.toBeVisible();
		expect(avatar(view).getAttribute("role")).toBe("img");
		expect(avatar(view).hasAttribute("aria-hidden")).toBe(false);
		await expect.element(view.locator).toHaveNoAxeViolations();
		await view.unmount();
		const photos = await mountScenario(AvatarCase, "photos");
		expect(photo(at(photos, "loads")).getAttribute("alt")).toBe("");
		await expect.element(photos.locator).toHaveNoAxeViolations();
	});

	it('"avatar/hidden-by-default": with a blank alt and no status, it\'s hidden from assistive technologies', async () => {
		const view = await mountScenario(AvatarCase, "nameless");
		expect(avatar(view).getAttribute("aria-hidden")).toBe("true");
		expect(avatar(view).hasAttribute("role")).toBe(false);
		expect(avatar(view).hasAttribute("aria-label")).toBe(false);
	});

	it('"avatar/status-in-name": the status\'s word ends the name, and is the name without an alt', async () => {
		const label = async (scenario: string) => {
			const view = await mountScenario(AvatarCase, scenario);
			const name = avatar(view).getAttribute("aria-label");
			await view.unmount();
			return name;
		};
		expect(await label("named")).toBe("Ada Lovelace, Away");
		expect(await label("word")).toBe("Beschäftigt");
		// An empty `statusLabel` gives the default word.
		expect(await label("own-icon")).toBe("Design team, Online");
	});

	it('"avatar/status-in-name": a status that comes later joins the name', interactive, async () => {
		const view = await mountScenario(AvatarCase, "changes");
		expect(at(view, "presence").getAttribute("aria-label")).toBe("Mary Jackson");
		await userEvent.click(at(view, "leave"));
		await expect
			.poll(() => at(view, "presence").getAttribute("aria-label"))
			.toBe("Mary Jackson, Away");
		expect(slot(at(view, "presence"), "status")).not.toBeNull();
	});

	it('"avatar/fallback-order": the photo covers the initials, and the icon shows without them', async () => {
		const view = await mountScenario(AvatarCase, "photos");
		const root = at(view, "loads");
		expect(parts(root)).toEqual(["initials", "image"]);
		expect(getComputedStyle(photo(root)).position).toBe("absolute");
		await expect.poll(() => shown(root)[0]).toBe("photo");
		await view.unmount();
		const icon = await mountScenario(AvatarCase, "icon");
		expect(parts(avatar(icon))).toEqual(["icon"]);
		expect(slot(avatar(icon), "icon")!.querySelector("svg")!.getAttribute("aria-hidden")).toBe(
			"true",
		);
		await icon.unmount();
		const own = await mountScenario(AvatarCase, "own-icon");
		expect(slot(avatar(own), "icon")!.querySelector("[data-icon]")).not.toBeNull();
		expect(slot(avatar(own), "icon")!.querySelector("svg")).toBeNull();
	});

	it('"avatar/no-broken-image": a photo that fails leaves the initials or the icon, in a box of the same size', async () => {
		const view = await mountScenario(AvatarCase, "photos");
		for (const [id, fallback] of [
			["fails", "initials"],
			["fails-icon", "icon"],
			["own-fails", "initials"],
			["srcset-fails", "initials"],
		] as const) {
			const root = at(view, id);
			await expect.poll(() => photo(root).complete, { message: id }).toBe(true);
			expect(photo(root).naturalWidth, id).toBe(0);
			await expect.poll(() => shown(root), { message: id }).toEqual([fallback]);
			expect(sizedByLimits(root), id).toBe(true);
			// Astro runs no script, so only the photo's size keeps the frame away there.
			if (view.target !== "astro") {
				await expect.poll(() => root.dataset.image, { message: id }).toBe("failed");
				expect(getComputedStyle(photo(root)).visibility, id).toBe("hidden");
			}
		}
		// `avatar/no-shift`: whatever became of the photo, the box is the same.
		for (const root of avatars(view)) {
			const { width, height } = root.getBoundingClientRect();
			expect([root.id, width, height]).toEqual([root.id, 40, 40]);
		}
	});

	it('"avatar/no-broken-image": notices a photo that failed, or loaded, before the script ran', async () => {
		expect(firstWord(await finished({ src: BROKEN }))).toEqual(["failed"]);
		expect(firstWord(await finished({ srcset: `${BROKEN} 1x` }))).toEqual(["failed"]);
		expect(firstWord(await finished({}))).toEqual(["failed"]);
		expect(firstWord(await finished({ src: PHOTO }))).toEqual(["loaded"]);
		// An image of the app's own may have only a `srcset`.
		expect(firstWord(await finished({ srcset: `${PHOTO} 1x` }))).toEqual(["loaded"]);
	});

	it('"avatar/no-broken-image": says nothing of an avatar with no photo, or of an image in its icon', async () => {
		const root = document.createElement("span");
		root.innerHTML = `<span data-slot="icon"><img alt="" src="${BROKEN}"></span>`;
		loose.push(root);
		document.body.append(root);
		const heard: Array<unknown> = [];
		root.addEventListener(PHOTO_EVENT, (event) => heard.push((event as CustomEvent).detail));
		const stop = watchPhoto(root);
		await new Promise((done) => {
			root.querySelector("img")!.addEventListener("error", done);
		});
		stop();
		expect(new Set(heard)).toEqual(new Set([null]));
	});

	it('"avatar/fallback-order": hears a photo that finishes loading after the script started', async () => {
		const root = document.createElement("span");
		const image = document.createElement("img");
		root.append(image);
		document.body.append(root);
		loose.push(root);
		const heard: Array<unknown> = [];
		root.addEventListener(PHOTO_EVENT, (event) => heard.push((event as CustomEvent).detail));
		const stop = watchPhoto(root);
		const loads = new Promise((done) => {
			image.addEventListener("load", done);
		});
		// A blob's address is new each time, so the browser has to load it and can't finish at once.
		const address = URL.createObjectURL(
			new Blob(['<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"/>'], {
				type: "image/svg+xml",
			}),
		);
		image.src = address;
		expect(image.complete).toBe(false);
		await loads;
		stop();
		URL.revokeObjectURL(address);
		expect(heard.at(-1)).toBe("loaded");
	});

	it('"avatar/no-flash": the initials wait a moment beside a photo that\'s still loading, and only there', () => {
		const root = document.createElement("span");
		root.className = "avatar";
		root.innerHTML = '<span data-slot="initials">AL</span>';
		document.body.append(root);
		loose.push(root);
		// The harness stops every animation, so only the rule has the wait.
		const wait = () =>
			rulesFor(slot(root, "initials")!)
				.filter((rule) => rule.style.animationDelay !== "")
				.at(-1)?.style.animationDelay;
		expect(wait()).toBe("0s");
		root.append(document.createElement("img"));
		expect(wait()).toBe("300ms");
		root.dataset.image = "failed";
		expect(wait()).toBe("0s");
	});

	it('"avatar/photo-removed": the initials come back when the photo goes, and hide when it returns', async () => {
		const view = await mountScenario(AvatarCase, "changes");
		if (view.target === "astro") {
			// It runs no script, so nothing takes a photo away there.
			expect(photo(at(view, "prop"))).not.toBeNull();
			return;
		}
		const seen = () =>
			["prop", "own", "address"].map((id) => [at(view, id).dataset.image, ...shown(at(view, id))]);
		const there = ["loaded", "photo"];
		await expect.poll(seen).toEqual([there, there, there]);
		await userEvent.click(at(view, "remove"));
		// The third keeps an `<img>` with no address, which has nothing to show.
		await expect.poll(seen).toEqual([
			[undefined, "initials"],
			[undefined, "initials"],
			["failed", "initials"],
		]);
		await userEvent.click(at(view, "add"));
		await expect.poll(seen).toEqual([there, there, there]);
		await userEvent.click(at(view, "break"));
		await expect.poll(seen).toEqual([["failed", "initials"], there, there]);
		await userEvent.click(at(view, "add"));
		await expect.poll(seen).toEqual([there, there, there]);
	});

	it('"avatar/initials-as-given": the initials show as they are, never in capitals and never guessed', async () => {
		const view = await mountScenario(AvatarCase, "nameless");
		const initials = slot(avatar(view), "initials")!;
		expect(initials.textContent).toBe("ß");
		expect(getComputedStyle(initials).textTransform).toBe("none");
		await view.unmount();
		const icon = await mountScenario(AvatarCase, "icon");
		expect(avatar(icon).textContent?.trim()).toBe("");
	});

	it('"avatar/not-a-control": it takes no focus, and names the link or the button around it', async () => {
		const view = await mountScenario(AvatarCase, "controls");
		await expect
			.element(view.getByRole("link", { name: "Ada Lovelace", exact: true }))
			.toBeVisible();
		await expect
			.element(view.getByRole("button", { name: "Account, Ada Lovelace", exact: true }))
			.toBeVisible();
		for (const root of avatars(view)) {
			expect(root.localName).toBe("span");
			expect(root.tabIndex).toBe(-1);
			expect(root.querySelectorAll("a, button, [tabindex]")).toHaveLength(0);
		}
		await expect.element(view.locator).toHaveNoAxeViolations();
	});

	it('"avatar/native-attributes": attributes and classes land on the root, and the photo\'s on the photo', async () => {
		const view = await mountScenario(AvatarCase, "named");
		expect(avatar(view).id).toBe("mine");
		expect(avatar(view).title).toBe("Ada");
		expect(avatar(view).classList.contains("extra")).toBe(true);
		await view.unmount();
		const photos = await mountScenario(AvatarCase, "photos");
		const image = photo(at(photos, "loads"));
		expect(image.getAttribute("loading")).toBe("lazy");
		expect(image.getAttribute("sizes")).toBe("40px");
		expect(image.getAttribute("srcset")).toMatch(/ 2x$/);
		expect(photo(at(photos, "fails")).hasAttribute("loading")).toBe(false);
	});

	it('"avatar/native-attributes": listeners land on the root', interactive, async () => {
		const view = await mountScenario(AvatarCase, "named");
		await userEvent.click(avatar(view));
		expect(view.emitted("press")).toHaveLength(1);
	});

	it('"avatar/own-image": an image of your own takes the photo\'s place, and falls back the same way', async () => {
		const view = await mountScenario(AvatarCase, "photos");
		const own = at(view, "own-loads");
		expect(own.querySelectorAll("img")).toHaveLength(1);
		expect(photo(own).getAttribute("referrerpolicy")).toBe("no-referrer");
		for (const id of ["own-loads", "srcset-loads"]) {
			await expect.poll(() => shown(at(view, id))[0], { message: id }).toBe("photo");
			if (view.target !== "astro") {
				await expect.poll(() => at(view, id).dataset.image, { message: id }).toBe("loaded");
				expect(shown(at(view, id)), id).toEqual(["photo"]);
			}
		}
		if (view.target !== "astro") {
			await expect.poll(() => at(view, "own-fails").dataset.image).toBe("failed");
		}
	});

	it('"avatar/groupable": the root is one element that needs nothing around it', async () => {
		const view = await mountScenario(AvatarCase, "group");
		const group = view.container.querySelector<HTMLElement>("[data-group]")!;
		expect(avatars(view)).toHaveLength(3);
		for (const root of avatars(view)) {
			// Angular puts each component in a host element with `display: contents`, which draws no box.
			for (let around = root.parentElement!; around !== group; around = around.parentElement!) {
				expect(getComputedStyle(around).display).toBe("contents");
			}
		}
		const [first, second] = avatars(view);
		second!.style.marginInlineStart = "-10px";
		const gap = second!.getBoundingClientRect().left - first!.getBoundingClientRect().right;
		expect(gap).toBeLessThan(0);
	});

	it('"avatar/data-attributes": the parts have data-slot, and the root its status, its size and its photo', async () => {
		const view = await mountScenario(AvatarCase, "named");
		expect(parts(avatar(view))).toEqual(["initials", "status"]);
		expect(avatar(view).dataset.status).toBe("away");
		expect(avatar(view).dataset.size).toBe("md");
		expect(avatar(view).hasAttribute("data-image")).toBe(false);
		await view.unmount();
		const icon = await mountScenario(AvatarCase, "icon");
		expect(avatar(icon).hasAttribute("data-status")).toBe(false);
	});

	it('"avatar/photo-fills": the photo covers the box, and is cropped rather than stretched', async () => {
		const view = await mountScenario(AvatarCase, "photos");
		const root = at(view, "loads");
		await expect.poll(() => photo(root).naturalWidth).toBeGreaterThan(0);
		const { width, height } = photo(root).getBoundingClientRect();
		expect([width, height]).toEqual([40, 40]);
		expect(getComputedStyle(photo(root)).objectFit).toBe("cover");
	});

	it('"avatar/scales-with-text": the box, the initials and the dot double with the text size', async () => {
		const view = await mountScenario(AvatarCase, "sizes");
		const measure = () =>
			avatars(view).map((root) => {
				const dot = slot(root, "status")!.querySelector("svg")!.getBoundingClientRect().width;
				return { box: root.getBoundingClientRect().width, dot };
			});
		const before = measure();
		expect(before.map(({ box }) => box)).toEqual([24, 32, 40, 48, 64]);
		expect(before.map(({ dot }) => dot)).toEqual([8, 10, 12, 14, 18]);
		try {
			document.documentElement.style.fontSize = "200%";
			expect(measure()).toEqual(before.map(({ box, dot }) => ({ box: box * 2, dot: dot * 2 })));
			for (const root of avatars(view)) {
				expect(slot(root, "initials")!.offsetWidth).toBeLessThan(root.offsetWidth);
			}
		} finally {
			document.documentElement.style.fontSize = "";
		}
	});

	it('"avatar/status-contrast": the dark theme has its own color for a status that needs one', async () => {
		const view = await mountScenario(AvatarCase, "named");
		const color = () => getComputedStyle(slot(avatar(view), "status")!).color;
		const light = color();
		try {
			view.container.dataset.theme = "dark";
			expect(color()).not.toBe(light);
		} finally {
			delete view.container.dataset.theme;
		}
	});

	it('"avatar/mirrors-in-rtl": the dot sits in the end corner in both text directions', async () => {
		const view = await mountScenario(AvatarCase, "named");
		const root = avatar(view);
		const offset = () => {
			const box = root.getBoundingClientRect();
			const dot = slot(root, "status")!.querySelector("svg")!.getBoundingClientRect();
			return { left: dot.left - box.left, right: box.right - dot.right };
		};
		expect(offset().right).toBe(0);
		root.dir = "rtl";
		expect(offset().left).toBe(0);
	});
});
