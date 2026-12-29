import {
	computed,
	defineEmits,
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

import { ASKED, connectSplitter, ENDED, hasNoHeight, holdInput, nudge, PRESSED } from "../layer";
import {
	answer,
	buttonName,
	isStuck,
	limitsOf,
	NO_HEIGHT,
	problemsOf,
	restOf,
	settle,
	shownOf,
	unitOf,
	valueText,
} from "../state";
import type { Ask, Rules, Size } from "../state.ts";
import type { SplitterBaseProps } from "../types.ts";

// What `commit` reports. The type has to sit in this file, since not every target can read an event's
// type from another.
interface SplitterCommit {
	value: number;
	folded: boolean;
}

// Two panels, with a handle between them. The handle is a native `<input type="range">`, and not the
// separator the APG has, since NVDA, TalkBack and VoiceOver on iOS can't move one. `state.ts` works out
// where it goes, and `layer.ts` does the rest in the page.
//
// The handle does nothing before the script runs, so the server and Astro leave it empty. It has no CSS,
// so the page shares the room out from the two variables on the root. The styled Splitter's recipe does.
export default function ISplitterBase({
	label,
	orientation = "horizontal",
	min = 20,
	max = 80,
	step = 5,
	foldable,
	locale = "en-US",
	labels,
}: SplitterBaseProps) {
	/** The start panel's share of the room, in percent. */
	const value = defineModel<number>("value", { default: 50 });
	/** Whether the panel that `foldable` names is folded. */
	const folded = defineModel<boolean>("folded", { default: false });
	const emit = defineEmits<{
		/** Once at the end of a change by people, unless it ends where it started. Save the size on this one. */
		commit: [size: SplitterCommit];
	}>();
	const slots = defineSlots<{
		/** The first panel: on the left where the page reads left to right, or on top. */
		start?(): Element;
		/** The second panel. */
		end?(): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	const ready = ref(false);
	/** People pressed the handle, so its two buttons show. */
	const pressed = ref(false);
	/** Counts what people do, so the watcher below runs even when the page's size ends up where it was. */
	const moves = ref(0);
	const rules = computed<Rules>(() => ({
		limits: limitsOf(min, max),
		step: unitOf(step),
		side: foldable,
	}));
	const size = computed<Size>(() => {
		const held = value.value;
		const away = folded.value;
		return { value: settle(held, limitsOf(min, max)), folded: !!foldable && away };
	});
	/** What the input holds. It takes whole numbers alone, and a drag can end between two. */
	const shown = ref(
		shownOf(
			{ value: settle(value.value, limitsOf(min, max)), folded: !!foldable && folded.value },
			foldable,
		),
	);
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let controller: AbortController | undefined;
	/** The size from before the change that's on its way. */
	let before: Size | undefined;

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		controller = new AbortController();
		const { signal } = controller;
		el.addEventListener(
			ASKED,
			(event) => {
				const now = size.value;
				before ??= now;
				const next = answer((event as CustomEvent<Ask>).detail, now, before, rules.value);
				value.value = next.value;
				folded.value = next.folded;
				moves.value += 1;
			},
			{ signal },
		);
		el.addEventListener(
			ENDED,
			() => {
				const from = before;
				before = undefined;
				// The page gets to cap or refuse the change first. A React page that answers from an effect draws twice.
				void nextTick()
					.then(() => nextTick())
					.then(() => {
						const now = size.value;
						if (!from || signal.aborted) return;
						if (now.value === from.value && now.folded === from.folded) return;
						emit("commit", { value: now.value, folded: now.folded });
					});
			},
			{ signal },
		);
		el.addEventListener(
			PRESSED,
			(event) => {
				pressed.value = (event as CustomEvent<boolean>).detail;
			},
			{ signal },
		);
		connectSplitter(el, signal);
		ready.value = true;
		if (isDev) {
			const problems = [
				...problemsOf(label, min, max, folded.value, foldable),
				...(hasNoHeight(el) ? [NO_HEIGHT] : []),
			];
			for (const problem of problems) console.warn(`[ISplitter] ${problem}`, el);
		}
	});

	// The page has the last word: whatever it holds once it has taken a change, capped it or left it is
	// what the input shows.
	watch(
		() => ({ moves: moves.value, shown: shownOf(size.value, foldable) }),
		(next) => {
			if (shown.value !== next.shown) shown.value = next.shown;
			if (element) holdInput(element, next.shown);
		},
		{ flush: "post" },
	);
	watch(
		() => problemsOf(label, min, max, folded.value, foldable).join("\n"),
		(problems) => {
			if (isDev) {
				if (problems) console.warn(`[ISplitter] ${problems}`);
			}
		},
	);
	onUnmounted(() => {
		controller?.abort();
		element = undefined;
	});

	return (
		<div
			ref={root}
			data-orientation={orientation}
			data-folded={size.value.folded ? foldable : undefined}
			style={{
				"--splitter--start": String(size.value.value),
				"--splitter--end": String(restOf(size.value.value)),
			}}
		>
			<div data-slot="panels">
				<div data-slot="start">{slots.start?.()}</div>
				<div data-slot="handle">
					{ready.value ? (
						<input
							data-slot="control"
							type="range"
							min={foldable === "start" ? 0 : rules.value.limits.min}
							max={foldable === "end" ? 100 : rules.value.limits.max}
							step="1"
							v-model_number={shown.value}
							aria-label={label}
							aria-orientation={orientation}
							aria-valuetext={valueText(size.value, labels, locale)}
							onInput={() => {
								nudge(root.value ?? undefined, shown.value - shownOf(size.value, foldable));
							}}
						/>
					) : null}
					{ready.value ? <span data-slot="grip" aria-hidden="true" /> : null}
					{/* Out of the tab order, since the keys do more from the handle. */}
					{pressed.value ? (
						<button
							type="button"
							tabindex="-1"
							data-slot="decrease"
							aria-label={buttonName("decrease", label, labels)}
							aria-disabled={isStuck(-1, size.value, rules.value) ? "true" : undefined}
						>
							<svg
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<path d="m15 18-6-6 6-6" />
							</svg>
						</button>
					) : null}
					{pressed.value ? (
						<button
							type="button"
							tabindex="-1"
							data-slot="increase"
							aria-label={buttonName("increase", label, labels)}
							aria-disabled={isStuck(1, size.value, rules.value) ? "true" : undefined}
						>
							<svg
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<path d="m9 18 6-6-6-6" />
							</svg>
						</button>
					) : null}
				</div>
				<div data-slot="end">{slots.end?.()}</div>
			</div>
		</div>
	);
}
