import {
	computed,
	defineModel,
	defineSlots,
	isDev,
	nextTick,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import {
	focusedTab,
	foundPanel,
	keyedTab,
	linkedPanel,
	openValue,
	pressedTab,
	showPanel,
	shownTab,
	tabsProblems,
} from "../panels";
import type { TabItem, TabsBaseProps } from "../types.ts";

// A list of tabs over their panels, one of them open. Each tab is a link to its panel with
// `role="tab"`, so it works before the script runs, and people can copy it, while screen readers still
// say "tab". `panels.ts` does what the Tabs do in the page.
//
// Every panel is always in the page, so it keeps its state, and opening a tab changes attributes, never
// elements. The server's markup hides nothing and leaves every enabled tab in the tab order, since the
// arrow keys and the single tab stop need the script. A closed panel's item says `data-state="closed"`
// there, and a style of your own hides it until then, as the Tabs' recipe does. On Astro, which runs no
// client code, it stays that way.
//
// The listeners are on the root, added once it's mounted, since a key handler on the list, or one that
// reads a list's item, doesn't compile. The name and the description land on the list, and every other
// attribute on the root.
export default function ITabsBase({
	id,
	tabs,
	label,
	ariaLabelledby,
	ariaDescribedby,
	orientation = "horizontal",
	activation = "automatic",
	size = "md",
}: TabsBaseProps) {
	const value = defineModel<string>("value", { default: "" });
	const slots = defineSlots<{
		/** An icon before a tab's label, hidden from assistive technologies. */
		leading?(props: { tab: TabItem }): Element;
		/** What a tab says, when it's more than its label, like a count after it. Never a button or a link. */
		tab?(props: { tab: TabItem }): Element;
		/** A panel's content. It stays in the page while the panel is closed, so it keeps its state. */
		panel?(props: { tab: TabItem }): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	// The tab with focus, which in `manual` can be a closed one.
	const focused = ref("");
	const ready = ref(false);
	const open = computed(() => openValue(tabs, value.value));
	// The list is one tab stop: the tab with focus, or else the open one.
	const stop = computed(() =>
		tabs.some((tab) => tab.value === focused.value) ? focused.value : open.value,
	);
	let element: HTMLElement | undefined;
	let controller: AbortController | undefined;
	// The tab people opened last, which a second key can follow before the first one's change renders.
	let latest = "";

	/** Opens a tab people asked for, and reports it once. */
	async function show(next: string | undefined) {
		if (!next || next === latest) return;
		latest = next;
		value.value = next;
		// The page can keep the tab it had, by leaving `value` as it was.
		await nextTick();
		if (element) latest = shownTab(element);
	}

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		controller = new AbortController();
		const { signal } = controller;
		el.addEventListener(
			"click",
			(event) => {
				void show(pressedTab(el, event));
			},
			{ signal },
		);
		el.addEventListener(
			"keydown",
			(event) => {
				void show(keyedTab(el, event));
			},
			{ signal },
		);
		el.addEventListener(
			"focusin",
			(event) => {
				focused.value = focusedTab(el, event.target);
			},
			{ signal },
		);
		el.addEventListener(
			"focusout",
			(event) => {
				if (focusedTab(el, event.relatedTarget)) return;
				// Later, since a tab that's removed while it has focus says so in the middle of a render, where
				// Svelte allows no writes.
				queueMicrotask(() => {
					if (!focusedTab(el, el.querySelector(":focus"))) focused.value = "";
				});
			},
			{ signal },
		);
		el.addEventListener(
			"beforematch",
			(event) => {
				void show(foundPanel(el, event.target));
			},
			{ signal },
		);
		window.addEventListener(
			"hashchange",
			() => {
				void show(linkedPanel(el));
			},
			{ signal },
		);
		if (isDev) {
			for (const problem of tabsProblems(id, tabs, value.value, !!(label || ariaLabelledby))) {
				console.warn(`[ITabs] ${problem}`, el);
			}
		}
		// A link wins over `value`, which then follows it.
		latest = open.value;
		const linked = linkedPanel(el);
		void show(linked);
		showPanel(el, linked ?? open.value);
		ready.value = true;
	});

	// Once the new state is in the page, since a panel that opens may be a new one. Vue and Svelte let a
	// page change its list in place, which leaves `tabs` the same one, so this reads what's in it too.
	watch(
		() => [open.value, tabs, tabs.map((tab) => `${tab.value} ${tab.disabled}`).join("\n")],
		() => {
			latest = open.value;
			if (element) showPanel(element, open.value);
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		controller?.abort();
		element = undefined;
	});

	return (
		<div ref={root} data-orientation={orientation} data-activation={activation} data-size={size}>
			<div
				data-slot="list"
				role="tablist"
				aria-label={label}
				aria-labelledby={ariaLabelledby}
				aria-describedby={ariaDescribedby}
				aria-orientation={orientation === "vertical" ? "vertical" : undefined}
			>
				{tabs.map((tab) => (
					<a
						key={tab.value}
						data-slot="tab"
						role="tab"
						id={`${id}-tab-${tab.value}`}
						data-value={tab.value}
						href={tab.disabled ? undefined : `#${id}-${tab.value}`}
						aria-controls={`${id}-${tab.value}`}
						aria-selected={tab.value === open.value ? "true" : "false"}
						aria-disabled={tab.disabled ? "true" : undefined}
						tabindex={(ready.value ? tab.value === stop.value : !tab.disabled) ? 0 : -1}
					>
						{slots.leading ? (
							<span data-slot="leading" aria-hidden="true">
								{slots.leading?.({ tab })}
							</span>
						) : null}
						{slots.tab?.({ tab }) ?? tab.label}
					</a>
				))}
			</div>
			<div data-slot="panels">
				{tabs.map((tab) => (
					<div
						key={tab.value}
						data-slot="item"
						data-state={tab.value === open.value ? "open" : "closed"}
						data-value={tab.value}
					>
						<div
							data-slot="panel"
							role="tabpanel"
							id={`${id}-${tab.value}`}
							aria-labelledby={`${id}-tab-${tab.value}`}
							tabindex="0"
						>
							{slots.panel?.({ tab })}
						</div>
					</div>
				))}
			</div>
		</div>
	);
}
