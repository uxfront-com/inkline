import {
	defineEmits,
	defineModel,
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import {
	configurePalette,
	connectPalette,
	disconnectPalette,
	OPEN_EVENT,
	paletteProblems,
	RUN_EVENT,
	setPaletteText,
	showHighlight,
	STATE_EVENT,
} from "../layer";
import type { CommandPaletteControlBaseProps, PaletteState } from "../types.ts";

// What's in the palette's dialog, and its link to `layer.ts`, which works with the page. It's apart from
// `ICommandPaletteBase` since that one has the Dialog for its root. Qwik gives code that runs once
// mounted an element of its own component, and adds a hidden `<script>` beside one with none.
//
// The layer holds what people have done, and says so with events on the element here. Their listeners
// only write refs, or call the palette's, which only write refs too, so the watchers do the rest with
// this render's values.
export default function ICommandPaletteControlBase({
	settings,
	place,
}: CommandPaletteControlBaseProps) {
	/** What people typed. */
	const text = defineModel<string>("text", { default: "" });
	/** What people have done, as the layer last said. Svelte keeps the name `state` for itself. */
	const progress = defineModel<PaletteState>("progress", { required: true });
	const emit = defineEmits<{
		/** The text field now holds this text. */
		fieldChange: [text: string];
		/** People asked to open the palette, or to close it. */
		openChange: [open: boolean];
		/** The palette has closed and given focus back, and this command runs. */
		run: [value: string];
	}>();
	const slots = defineSlots<{
		/** The text field and the list. */
		default?(): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let stopListening: AbortController | undefined;
	// The texts given to the model that it hasn't answered with yet. A page's answer can arrive after
	// people have typed more, so one that only repeats these changes nothing.
	let sent: Array<string> = [];

	/** The text as the layer last said, and the last command run, in an object, so the same twice is two. */
	const typed = ref(text.value);
	const ran = ref<{ value: string } | undefined>(undefined);

	watch(
		() => ran.value,
		(next) => {
			if (next) emit("run", next.value);
		},
	);
	watch(
		() => typed.value,
		(next) => {
			if (next === text.value) return;
			sent = [...sent, next];
			text.value = next;
		},
	);
	watch(
		() => text.value,
		(next) => {
			const answered = sent.indexOf(next);
			sent = sent.slice(answered + 1);
			if (answered === -1 && element) setPaletteText(element, next);
		},
	);

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		stopListening = new AbortController();
		const { signal } = stopListening;
		el.addEventListener(
			STATE_EVENT,
			(event) => {
				const next = (event as CustomEvent<PaletteState>).detail;
				typed.value = next.text;
				progress.value = next;
				emit("fieldChange", next.text);
			},
			{ signal },
		);
		el.addEventListener(
			OPEN_EVENT,
			(event) => emit("openChange", (event as CustomEvent<boolean>).detail),
			{ signal },
		);
		el.addEventListener(
			RUN_EVENT,
			(event) => {
				ran.value = { value: (event as CustomEvent<string>).detail };
			},
			{ signal },
		);
		connectPalette(el, settings, text.value);
		if (isDev) {
			for (const problem of paletteProblems(el)) {
				console.warn(`[ICommandPalette] ${problem}`, el);
			}
		}
	});

	// Once the commands, and the dialog as it opens or closes, are in the page.
	watch(
		() => settings,
		(next) => {
			if (!element) return;
			configurePalette(element, next);
			if (isDev) {
				for (const problem of paletteProblems(element)) {
					console.warn(`[ICommandPalette] ${problem}`, element);
				}
			}
		},
		{ flush: "post" },
	);
	watch(
		() => place,
		() => {
			if (element) showHighlight(element);
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		// Before it stops listening, since a command can still have to run.
		const value = element && disconnectPalette(element);
		stopListening?.abort();
		element = undefined;
		if (value !== undefined) emit("run", value);
	});

	return (
		<div ref={root} data-slot="palette">
			{slots.default?.()}
		</div>
	);
}
