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

import IButtonBase from "../../button/headless/IButtonBase.uf.tsx";
import {
	connectPopover,
	disconnectPopover,
	isPopoverOpen,
	popoverCloseReason,
	setPopoverOpen,
} from "../layer";
import type { PopoverBaseProps } from "../types.ts";

// A `popover="auto"` element, so a button with `popovertarget` opens it, and the browser closes it on
// `Escape`, on a press outside and from its close button, before any script loads. It's a dialog that
// isn't modal: the page around it keeps working. Render it right after its trigger.
//
// `layer.ts` adds what the browser leaves out, from where it's placed to where focus goes, and this
// component follows along: `data-state`, `open` and `close` all come from the element's own `toggle`
// event. Until the component mounts, and on Astro, which runs no client code, its CSS places it.
//
// The title is a `<p>`, since the popover sits among the page's own content, where a heading would
// break the page's outline.
export default function IPopoverBase({
	id,
	title,
	placement = "bottom",
	arrow = true,
	closeLabel = "Close",
}: PopoverBaseProps) {
	// It closed, and why. It never fires when you closed it with `open`. The reasons are
	// `PopoverCloseReason`'s, written out, since the compiler reads no imported type here.
	const emit = defineEmits<{
		close: [reason: "escape" | "outside" | "close-button" | "trigger" | "closed"];
	}>();
	const open = defineModel<boolean>("open", { default: false });
	// Each of the last three replaces a part's whole element, so a styled popover can give it a class. A
	// header of yours keeps the title's id, `<id>-title`, and a button with `data-slot="close"`.
	const slots = defineSlots<{
		default?(): Element;
		header?(): Element;
		body?(): Element;
		pointer?(): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	const state = ref<"open" | "closed">("closed");
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		connectPopover(el);
		if (isPopoverOpen(el)) {
			// Its trigger opened it before this ran.
			state.value = "open";
			open.value = true;
		} else if (open.value) {
			setPopoverOpen(el, true);
		}
		if (isDev) {
			if (!title.trim())
				console.warn(
					"[IPopover] has no title. Give it one, since it's what names the popover.",
					el,
				);
		}
	});

	watch(
		() => open.value,
		(next) => {
			if (element) setPopoverOpen(element, next);
		},
		{ flush: "post" },
	);

	watch(
		() => [placement, arrow],
		() => {
			if (element) connectPopover(element);
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		if (element) disconnectPopover(element);
		element = undefined;
	});

	return (
		<div
			ref={root}
			id={id}
			role="dialog"
			aria-labelledby={`${id}-title`}
			popover="auto"
			data-state={state.value}
			data-placement={placement}
			onToggle={(event: ToggleEvent) => {
				// Its last `toggle` can arrive after it has gone.
				if (!element) return;
				const opened = event.newState === "open";
				state.value = opened ? "open" : "closed";
				open.value = opened;
				const reason = opened ? null : popoverCloseReason(event.currentTarget as HTMLElement);
				if (reason) emit("close", reason);
			}}
		>
			{slots.header?.() ?? (
				<div data-slot="header">
					<p id={`${id}-title`} data-slot="title">
						{title}
					</p>
					<IButtonBase
						data-slot="close"
						label={closeLabel}
						iconOnly={true}
						popovertarget={id}
						popovertargetaction="hide"
					>
						{{
							leading: () => (
								<svg
									viewBox="0 0 24 24"
									width="1em"
									height="1em"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
									stroke-linecap="round"
								>
									<path d="M18 6 6 18M6 6l12 12" />
								</svg>
							),
						}}
					</IButtonBase>
				</div>
			)}
			{slots.body?.() ?? <div data-slot="body">{slots.default?.()}</div>}
			{arrow ? (slots.pointer?.() ?? <span data-slot="arrow" aria-hidden="true" />) : null}
		</div>
	);
}
