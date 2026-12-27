/**
 * Two copies of `@inkline/shared` in one page, as a project gets when its packages want different
 * versions of it. The page still has to have one live region and one stack of dialogs. It runs in a
 * browser, on the packed build, since only there does a dialog open and focus move.
 */
import type { Server } from "node:http";
import { join } from "node:path";

import type { Browser } from "playwright";

import type { PackedPackage } from "./npm.ts";
import { listen } from "./npm.ts";
import { run } from "./run.ts";

/** What the page has to do, and what it did. */
interface Outcome {
	what: string;
	expected: unknown;
	actual: unknown;
}

/** Unpacks the package and loads it twice. `serve` gives a server of a folder's files. */
export async function copiesProblems(
	browser: Browser,
	{ tarball }: PackedPackage,
	work: string,
	serve: (dir: string) => Server,
): Promise<Array<string>> {
	await run("tar", ["-xzf", tarball, "-C", work], work);
	const server = serve(join(work, "package/dist"));
	const page = await browser.newPage();
	try {
		const url = await listen(server);
		await page.route(`${url}/`, (route) =>
			route.fulfill({
				contentType: "text/html",
				body: '<!doctype html><button id="opener">Open</button><dialog id="outer"><button id="inner-opener">More</button></dialog><dialog id="inner"><button>Done</button></dialog>',
			}),
		);
		await page.goto(`${url}/`);
		const outcomes = await page.evaluate(useCopies);
		return outcomes
			.filter(({ expected, actual }) => JSON.stringify(expected) !== JSON.stringify(actual))
			.map(
				({ what, expected, actual }) =>
					`${what}: ${JSON.stringify(actual)}, not ${JSON.stringify(expected)}`,
			);
	} finally {
		await page.close();
		server.close();
	}
}

/** Runs in the page. A module with another query is another copy, with a state of its own. */
async function useCopies(): Promise<Array<Outcome>> {
	interface Shared {
		CLOSE_REQUEST: string;
		prepareAnnouncer: (element: Element) => HTMLElement;
		connectDialog: (element: HTMLDialogElement) => AbortSignal;
		disconnectDialog: (element: HTMLDialogElement) => void;
		openDialog: (element: HTMLDialogElement) => void;
		closeDialog: (element: HTMLDialogElement) => void;
	}
	const load = async (copy: string) => (await import(`/index.mjs?${copy}`)) as Shared;
	const [free, pro] = [await load("free"), await load("pro")];
	const [opener, innerOpener] = document.querySelectorAll<HTMLElement>("#opener, #inner-opener");
	const [outer, inner] = document.querySelectorAll("dialog");
	if (!opener || !innerOpener || !outer || !inner) {
		throw new Error("the page doesn't hold its two openers and two dialogs");
	}

	const outcomes: Array<Outcome> = [];
	const check = (what: string, expected: unknown, actual: unknown) => {
		outcomes.push({ what, expected, actual });
	};
	check("the two are different copies", true, free.openDialog !== pro.openDialog);

	free.prepareAnnouncer(opener);
	pro.prepareAnnouncer(innerOpener);
	const regions = document.querySelectorAll("[data-inkline-announcer]");
	check("live regions", 1, regions.length);

	const asked: Array<string> = [];
	for (const dialog of [outer, inner]) {
		dialog.addEventListener(free.CLOSE_REQUEST, () => asked.push(dialog.id));
	}
	opener.focus();
	const outerSignal = free.connectDialog(outer);
	free.openDialog(outer);
	innerOpener.focus();
	pro.connectDialog(inner);
	pro.openDialog(inner);
	window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true }));
	check("the dialogs Escape asks to close, with one copy's over the other's", ["inner"], asked);

	// The browser gives no focus back from a dialog that has left the page, so only the stack can.
	inner.remove();
	free.disconnectDialog(inner);
	check(
		"focus, after the other copy closed the inner dialog",
		"inner-opener",
		document.activeElement?.id,
	);
	outer.remove();
	pro.closeDialog(outer);
	check(
		"focus, after the other copy closed the outer dialog",
		"opener",
		document.activeElement?.id,
	);
	pro.disconnectDialog(outer);
	check("the outer dialog's listeners ended by the other copy", true, outerSignal.aborted);
	return outcomes;
}
