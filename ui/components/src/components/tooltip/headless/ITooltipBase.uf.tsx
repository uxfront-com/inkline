import {
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { connectTooltip, disconnectTooltip, triggerProblem } from "../layer";
import type { TooltipBaseProps } from "../types.ts";

// A `<span>` with the text, right after its trigger and in the page whether it's open or not, so the
// trigger's description is there before it opens. A `<span>` is valid wherever its trigger is, even
// in a line of text. It adds nothing around the trigger, and finds it by its `id`.
//
// `layer.ts` opens and closes it, and this component only follows along: `data-state` comes from the
// element's own `beforetoggle` event. Until the component mounts, and on Astro, which runs no client
// code, it stays closed, and only the stylesheet hides it.
//
// Its id comes from the required `trigger`, so a trigger can name it in `aria-describedby` on the
// server. An `id` you pass falls through and wins.
export default function ITooltipBase({
	trigger,
	label,
	type = "description",
	delay = 500,
	placement = "top",
	arrow = true,
}: TooltipBaseProps) {
	// `pointer` is the arrow's element, so a styled tooltip can give it a class. It's for the arrow
	// alone: the tooltip holds only text.
	const slots = defineSlots<{ pointer?(): Element }>();
	const root = useTemplateRef<HTMLSpanElement>();
	const state = ref<"open" | "closed">("closed");
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		// Listened for here, since React hears `beforetoggle` only on an element it rendered with
		// `popover`, and Unframework takes no `popover` in a template yet.
		el.addEventListener("beforetoggle", (event) => {
			state.value = event.newState === "open" ? "open" : "closed";
		});
		connectTooltip(el, trigger);
		if (isDev) {
			const problem = triggerProblem(el, trigger);
			if (problem) console.warn(`[ITooltip] ${problem}`, el);
		}
	});

	watch(
		() => trigger,
		(next) => {
			if (element) connectTooltip(element, next);
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		if (element) disconnectTooltip(element);
	});

	return (
		<span
			ref={root}
			id={`${trigger}-tooltip`}
			role={type === "description" ? "tooltip" : undefined}
			aria-hidden={type === "label" ? "true" : undefined}
			data-state={state.value}
			data-placement={placement}
			data-delay={delay === 500 ? undefined : delay}
		>
			{label}
			{arrow ? (slots.pointer?.() ?? <span data-slot="arrow" aria-hidden="true" />) : null}
		</span>
	);
}
