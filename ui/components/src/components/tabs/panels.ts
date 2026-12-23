/**
 * What the Tabs do in the page, with no framework in it: reading keys, presses, links and found text,
 * moving focus, and hiding closed panels. Nothing else writes `hidden`, since the server never does,
 * so every panel can be reached before the script runs.
 *
 * Each function takes the Tabs' root and reads what it needs from the markup, so it's right after any
 * change. It only looks at the root's own tabs, never at those of Tabs inside a panel. One that says
 * which tab to open returns its `value`, or nothing when it's disabled.
 */
import type { TabItem } from "./types.ts";

/** The tab that's open: the one `value` names, or else the first people can open. */
export function openValue(tabs: Array<TabItem>, value: string): string {
	const named = tabs.find((tab) => tab.value === value);
	return (named ?? tabs.find((tab) => !tab.disabled) ?? tabs[0])?.value ?? "";
}

/** The root's own tabs, in order. */
function tabsOf(root: HTMLElement): Array<HTMLElement> {
	return [...root.querySelectorAll<HTMLElement>(':scope > [data-slot="list"] > [data-slot="tab"]')];
}

/** The item around each of the root's own panels, in the tabs' order. */
function itemsOf(root: HTMLElement): Array<HTMLElement> {
	return [
		...root.querySelectorAll<HTMLElement>(':scope > [data-slot="panels"] > [data-slot="item"]'),
	];
}

/** The root's own tab around `target`. */
function tabAround(root: HTMLElement, target: EventTarget | null): HTMLElement | undefined {
	return tabsOf(root).find((tab) => tab.contains(target as Node | null));
}

const isDisabled = (tab: HTMLElement) => tab.getAttribute("aria-disabled") === "true";

/** The value of a tab to open, unless it's disabled. */
function opens(tab: HTMLElement | undefined): string | undefined {
	return tab && !isDisabled(tab) ? tab.dataset.value : undefined;
}

/** The value of the tab the page shows as open, which a change reaches once it has rendered. */
export function shownTab(root: HTMLElement): string {
	const tab = tabsOf(root).find((each) => each.getAttribute("aria-selected") === "true");
	return tab?.dataset.value ?? "";
}

const hasModifier = (event: KeyboardEvent | MouseEvent) =>
	event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;

/**
 * The tab a press opens. `Enter` on a link is a press too. The link isn't followed, so trying four
 * tabs doesn't take four presses of Back to undo. A press with a modifier is the browser's, like the
 * one that opens the panel's link in a new browser tab.
 */
export function pressedTab(root: HTMLElement, event: MouseEvent): string | undefined {
	const tab = tabAround(root, event.target);
	if (!tab || hasModifier(event)) return undefined;
	event.preventDefault();
	return opens(tab);
}

/** Where a key goes from the tab at `from`, or `undefined` for a key that isn't the list's. */
function destination(root: HTMLElement, key: string, from: number, count: number) {
	if (key === "Home") return 0;
	if (key === "End") return count - 1;
	// The arrows follow what people see, so Left goes to the next tab where the page reads right to left.
	const rtl = getComputedStyle(root).direction === "rtl";
	const [previous, next] =
		root.dataset.orientation === "vertical"
			? ["ArrowUp", "ArrowDown"]
			: rtl
				? ["ArrowRight", "ArrowLeft"]
				: ["ArrowLeft", "ArrowRight"];
	if (key === previous) return (from - 1 + count) % count;
	if (key === next) return (from + 1) % count;
	return undefined;
}

/**
 * Moves focus with the arrows, `Home` and `End`, and returns the tab the key opens: the one it
 * reaches, unless `activation` is `manual`, or the focused one on `Space`, which does nothing on a
 * link of its own. A key with a modifier, or pressed inside a panel, is left alone.
 */
export function keyedTab(root: HTMLElement, event: KeyboardEvent): string | undefined {
	const tab = tabAround(root, event.target);
	if (!tab || hasModifier(event)) return undefined;
	if (event.key === " ") {
		event.preventDefault();
		return opens(tab);
	}
	const list = tabsOf(root);
	const to = destination(root, event.key, list.indexOf(tab), list.length);
	const target = to === undefined ? undefined : list[to];
	if (!target) return undefined;
	event.preventDefault();
	target.focus();
	return root.dataset.activation === "manual" ? undefined : opens(target);
}

/** The value of the tab that holds `target`, which has focus, or `""` outside the list. */
export function focusedTab(root: HTMLElement, target: EventTarget | null): string {
	return tabAround(root, target)?.dataset.value ?? "";
}

/**
 * Hides every panel but the open one, on the item around it. An `until-found` element stays in the tab
 * order and the accessibility tree itself, and only what's in it goes, so it can't be the panel. Links
 * and find in page can open it, and a disabled tab's is plainly hidden, so neither does.
 */
export function showPanel(root: HTMLElement, value: string): void {
	const tabs = tabsOf(root);
	itemsOf(root).forEach((item, index) => {
		const tab = tabs[index];
		const hidden = tab && isDisabled(tab) ? "" : "until-found";
		if (item.dataset.value === value) item.removeAttribute("hidden");
		else if (item.getAttribute("hidden") !== hidden) item.setAttribute("hidden", hidden);
	});
}

/** The tab whose panel holds `target`, like the text find in page found. */
export function foundPanel(root: HTMLElement, target: EventTarget | null): string | undefined {
	const index = itemsOf(root).findIndex((item) => item.contains(target as Node));
	return target ? opens(tabsOf(root)[index]) : undefined;
}

/** The tab whose panel the address points at, or points into. */
export function linkedPanel(root: HTMLElement): string | undefined {
	return foundPanel(root, linkedElement());
}

/**
 * What the address points at, looked up as it's written, then decoded, the way the browser does. One
 * that can't be decoded, like `#50%`, points at nothing. A router can empty the address while the page
 * starts, and `:target` is still where the browser went.
 */
function linkedElement(): Element | null {
	const hash = location.hash.slice(1);
	if (!hash) return document.querySelector(":target");
	const exact = document.getElementById(hash);
	if (exact) return exact;
	try {
		return document.getElementById(decodeURIComponent(hash));
	} catch {
		return null;
	}
}

/** What's wrong with how a Tabs is set up, for its author, one message for each. */
export function tabsProblems(
	id: string,
	tabs: Array<TabItem>,
	value: string,
	named: boolean,
): Array<string> {
	const values = tabs.map((tab) => tab.value);
	const repeated = values.filter((other, index) => values.indexOf(other) !== index);
	const problems = [...new Set(repeated)].map(
		(other) =>
			`has more than one tab with the value "${other}": give each one its own, since ids are made from it.`,
	);
	for (const part of [id, ...values]) {
		if (!part || /\s/.test(part)) {
			problems.push(
				`can't make an id from "${part}": use an id and values with at least one character and no spaces.`,
			);
		}
	}
	if (!named) {
		problems.push(
			"has a list with no name, so screen readers can't say what its tabs are for: give it a label, or ariaLabelledby.",
		);
	}
	if (value && tabs.length > 0 && !values.includes(value)) {
		problems.push(`has no tab with the value "${value}", so it opened the first one it could.`);
	}
	return problems;
}
