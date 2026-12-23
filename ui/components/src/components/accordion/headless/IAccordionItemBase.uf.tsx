import {
	defineModel,
	defineSlots,
	inject,
	isDev,
	nextTick,
	onMounted,
	ref,
	useTemplateRef,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { AccordionItemProps } from "../types.ts";
import { AccordionGroupKey } from "./IAccordionBase.uf.tsx";

// A section of an Accordion: the browser's own `<details>`, with a real heading in its `<summary>`.
// The browser opens and closes it, for a press, `Enter`, `Space`, find in page and a link to something
// inside it, and hides what's closed from focus and from screen readers. So it has no role, no
// `aria-expanded` and no keys of its own, and it works before any script loads, and on Astro.
//
// `open` follows the element's own `toggle` event, whatever opened or closed the section. A
// stylesheet reads the state from the `open` attribute, which is right with or without a script.
export default function IAccordionItemBase({ heading }: AccordionItemProps) {
	/** Whether the section is open. Without a binding, the section keeps its own state. */
	const open = defineModel<boolean>("open", { default: false });
	const slots = defineSlots<{
		/** What the section holds, which shows while it's open. */
		default?(): Element;
		/** The heading, when it's more than plain text. The header is one control, so put nothing in it people can press. */
		headingContent?(): Element;
	}>();
	const fallback = ref<{ headingLevel: 2 | 3 | 4 | 5 | 6; name: string | undefined }>({
		headingLevel: 3,
		name: undefined,
	});
	const group = inject(AccordionGroupKey, fallback);
	const root = useTemplateRef<HTMLDetailsElement>();

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		// People may have opened or closed it before this script loaded.
		if (el.open !== open.value) open.value = el.open;
		// Vue, Svelte and Angular write `open` as they take over the server's markup, which closes a
		// section people had opened. The browser reports that next, as the first event, so open it again.
		if (!el.open) {
			el.addEventListener(
				"toggle",
				(event) => {
					if (event.oldState === "open" && !el.open) open.value = true;
				},
				{ once: true },
			);
		}
		if (isDev) {
			if (!el.querySelector("summary")?.textContent?.trim()) {
				console.warn(
					"[IAccordionItem] has no heading. Give it one that says what's inside the section.",
					el,
				);
			}
		}
	});

	/**
	 * A parent that binds `open` can refuse the change, and the section then goes back. One it took is
	 * left alone, since people may have pressed the header again by now.
	 */
	async function settle(el: HTMLDetailsElement, asked: boolean) {
		await nextTick();
		if (open.value !== asked) el.toggleAttribute("open", open.value);
	}

	return (
		<details
			ref={root}
			name={group.value.name}
			open={open.value}
			onToggle={(event: Event) => {
				// It can arrive after the section has gone, so this reads the event's own element.
				const el = event.currentTarget as HTMLDetailsElement;
				// A parent that set `open` hears nothing back about its own change.
				if (el.open === open.value) return;
				open.value = el.open;
				void settle(el, el.open);
			}}
		>
			<summary
				data-slot="trigger"
				onClick={(event: MouseEvent) => {
					// With a `name`, opening this section closes another. When that one was above, everything
					// moves up, and the header people pressed can leave the screen. By the next frame the
					// browser has done both and drawn neither. `nearest` scrolls only when it has to.
					if (!group.value.name) return;
					const summary = event.currentTarget as HTMLElement;
					requestAnimationFrame(() => {
						if ((summary.parentElement as HTMLDetailsElement).open) {
							summary.scrollIntoView({ block: "nearest" });
						}
					});
				}}
			>
				<component
					is={
						group.value.headingLevel === 2
							? "h2"
							: group.value.headingLevel === 4
								? "h4"
								: group.value.headingLevel === 5
									? "h5"
									: group.value.headingLevel === 6
										? "h6"
										: "h3"
					}
					data-slot="heading"
				>
					{slots.headingContent?.() ?? heading}
				</component>
				{/* It repeats the state for the eye, so it's hidden from assistive technologies. */}
				<svg
					data-slot="icon"
					viewBox="0 0 16 16"
					width="16"
					height="16"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d="m4 6 4 4 4-4" />
				</svg>
			</summary>
			<div data-slot="content">
				<div data-slot="body">{slots.default?.()}</div>
			</div>
		</details>
	);
}
