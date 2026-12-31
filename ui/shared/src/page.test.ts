import { afterEach, describe, expect, it, vi } from "vitest";

const KEY = Symbol.for("@inkline/shared");
const page = globalThis as { [KEY]?: unknown };

/** Another copy of the package, with modules of its own. */
async function copy() {
	vi.resetModules();
	return import("./index.ts");
}

const regions = () => document.querySelectorAll("[data-inkline-announcer]");
/** The messages in the region, in order. */
const said = () => [...(regions()[0]?.children ?? [])].map((node) => node.textContent);
/** A component's element, in the page. */
function button(): HTMLElement {
	const element = document.createElement("button");
	document.body.append(element);
	return element;
}

afterEach(() => {
	vi.useRealTimers();
	document.body.replaceChildren();
	delete page[KEY];
});

describe("the page's state", () => {
	it("isn't created by an import, so a server render leaves nothing behind", async () => {
		await copy();
		expect(Object.hasOwn(page, KEY)).toBe(false);
	});

	it("gives two copies one live region, which goes with its last user", async () => {
		const [free, pro] = [await copy(), await copy()];
		expect(free.announce).not.toBe(pro.announce);
		const [mine, theirs] = [button(), button()];

		expect(free.prepareAnnouncer(mine)).toBe(pro.prepareAnnouncer(theirs));
		expect(regions()).toHaveLength(1);
		expect(regions()[0]?.getAttribute("data-inkline-announcer")).toBe("2");

		pro.releaseAnnouncer(mine);
		expect(regions()[0]?.getAttribute("data-inkline-announcer")).toBe("1");
		free.releaseAnnouncer(theirs);
		expect(regions()).toHaveLength(0);
	});

	it("says what both copies announce, in order and once each", async () => {
		vi.useFakeTimers();
		const [free, pro] = [await copy(), await copy()];
		free.announce(button(), "Saved");
		pro.announce(button(), "3 results");
		vi.advanceTimersByTime(200);
		expect(said()).toEqual(["Saved", "3 results"]);
	});

	it("makes a copy wait for a region another one has just placed", async () => {
		vi.useFakeTimers();
		const [free, pro] = [await copy(), await copy()];
		// Past the wait that a page which has just loaded would have anyway.
		vi.advanceTimersByTime(5000);
		free.prepareAnnouncer(button());
		pro.announce(button(), "3 results");
		expect(said()).toEqual([]);
		vi.advanceTimersByTime(200);
		expect(said()).toEqual(["3 results"]);
	});

	it("drops a message whose component left before the region settled", async () => {
		vi.useFakeTimers();
		const shared = await copy();
		const element = button();
		shared.announce(element, "Saved");
		shared.releaseAnnouncer(element);
		vi.advanceTimersByTime(200);
		shared.announce(element, "3 results");
		vi.advanceTimersByTime(200);
		expect(said()).toEqual(["3 results"]);
	});
});
