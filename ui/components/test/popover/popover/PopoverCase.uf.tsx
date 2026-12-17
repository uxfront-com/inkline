// A harness parent. Each `scenario` renders a different set, with room around it for a popover on every
// side, and `Before` and `After` buttons around it:
//
// - `default`: a Filters button and its popover, which holds two buttons.
// - `text`: the same, with only text in it.
// - `marked`: the same, with `data-autofocus` on its second button.
// - `attributes`: the same, with a class, a test id and a listener on the popover.
// - `pair`: two buttons for one popover, and a third with a popover of its own.
// - `nested`: a popover inside the first one.
// - `dialog`: the popover in a `<dialog>`, with a Tooltip on a button in it.
// - `tall`: content taller than any test's screen.
// - `driven`: the default one, with buttons of the page's own that set `open`, `placement` and `arrow`.
//   A test presses these in place of a `rerender`, whose recorded step would hold the place of an open
//   popover in pixels, and that depends on the platform's font.
//
// `open` drives the popover's `open` model, and it emits `openChange` as that changes and
// `close` as the popover does.
import { defineEmits, ref, watch } from "@uxfront/unframework";

import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import IPopover from "../../../src/components/popover/styled/IPopover.uf.tsx";
import type { PopoverProps } from "../../../src/components/popover/types.ts";
import ITooltip from "../../../src/components/tooltip/styled/ITooltip.uf.tsx";

export interface PopoverCaseProps extends Partial<Omit<PopoverProps, "id">> {
	scenario?:
		| "default"
		| "text"
		| "marked"
		| "attributes"
		| "pair"
		| "nested"
		| "dialog"
		| "tall"
		| "driven";
	open?: boolean;
	/** Whether the popover is in the page. */
	shown?: boolean;
}

export default function PopoverCase({
	scenario = "default",
	title = "Filters",
	placement,
	arrow,
	closeLabel,
	color,
	variant,
	size,
	open = false,
	shown = true,
}: PopoverCaseProps) {
	const emit = defineEmits<{ close: [reason: string]; openChange: [open: boolean]; heard: [] }>();
	const model = ref(open);
	const side = ref<"top" | "bottom" | "end">("bottom");
	const pointer = ref(true);

	watch(
		() => open,
		(next) => {
			model.value = next;
		},
	);
	watch(
		() => model.value,
		(next) => emit("openChange", next),
	);

	return (
		<div style="padding: 200px 320px">
			<IButton id="before" label="Before" />
			{scenario === "default" ? (
				<>
					<IButton id="trigger" popovertarget="filters" ariaHaspopup="dialog" label="Filters" />
					{shown ? (
						<IPopover
							id="filters"
							title={title}
							placement={placement}
							arrow={arrow}
							closeLabel={closeLabel}
							color={color}
							variant={variant}
							size={size}
							v-model:open={model.value}
							onClose={(reason: string) => emit("close", reason)}
						>
							<button type="button" id="first">
								First
							</button>
							<button type="button" id="second">
								Second
							</button>
						</IPopover>
					) : null}
				</>
			) : null}
			{scenario === "text" ? (
				<>
					<IButton id="trigger" popovertarget="filters" ariaHaspopup="dialog" label="Filters" />
					<IPopover id="filters" title={title}>
						<p id="words">Only text.</p>
					</IPopover>
				</>
			) : null}
			{scenario === "marked" ? (
				<>
					<IButton id="trigger" popovertarget="filters" ariaHaspopup="dialog" label="Filters" />
					<IPopover id="filters" title={title}>
						<button type="button" id="first">
							First
						</button>
						<button type="button" id="second" data-autofocus="">
							Second
						</button>
					</IPopover>
				</>
			) : null}
			{scenario === "attributes" ? (
				<>
					<IButton id="trigger" popovertarget="filters" ariaHaspopup="dialog" label="Filters" />
					<IPopover
						id="filters"
						title={title}
						class="mine"
						data-testid="filters-popover"
						onBeforetoggle={() => emit("heard")}
					>
						<p>Only text.</p>
					</IPopover>
				</>
			) : null}
			{scenario === "pair" ? (
				<>
					<IButton id="trigger" popovertarget="filters" ariaHaspopup="dialog" label="Filters" />
					<IButton id="again" popovertarget="filters" ariaHaspopup="dialog" label="More filters" />
					<IPopover id="filters" title={title} onClose={(reason: string) => emit("close", reason)}>
						<button type="button" id="first">
							First
						</button>
					</IPopover>
					<IButton id="sort" popovertarget="sorting" ariaHaspopup="dialog" label="Sort" />
					<IPopover id="sorting" title="Sort">
						<button type="button">Newest</button>
					</IPopover>
				</>
			) : null}
			{scenario === "nested" ? (
				<>
					<IButton id="trigger" popovertarget="filters" ariaHaspopup="dialog" label="Filters" />
					<IPopover id="filters" title={title} onClose={(reason: string) => emit("close", reason)}>
						<IButton id="inner" popovertarget="people" ariaHaspopup="dialog" label="People" />
						<IPopover id="people" title="People">
							<button type="button" id="person">
								Ada
							</button>
						</IPopover>
					</IPopover>
				</>
			) : null}
			{scenario === "dialog" ? (
				<dialog id="dialog" aria-label="Share project">
					<p id="line">Anyone with the link can view it.</p>
					<IButton id="trigger" popovertarget="filters" ariaHaspopup="dialog" label="Permissions" />
					<IPopover id="filters" title={title} onClose={(reason: string) => emit("close", reason)}>
						<IButton id="guests" ariaDescribedby="guests-tooltip" label="Guests" />
						<ITooltip trigger="guests" label="Guests can only comment" />
					</IPopover>
				</dialog>
			) : null}
			{scenario === "tall" ? (
				<>
					<IButton id="trigger" popovertarget="filters" ariaHaspopup="dialog" label="Filters" />
					<IPopover id="filters" title={title} placement={placement}>
						<div id="content" style="min-height: 1500px">
							<button type="button" id="first">
								First
							</button>
						</div>
					</IPopover>
				</>
			) : null}
			{scenario === "driven" ? (
				<>
					<IButton id="trigger" popovertarget="filters" ariaHaspopup="dialog" label="Filters" />
					<IPopover
						id="filters"
						title={title}
						placement={side.value}
						arrow={pointer.value}
						v-model:open={model.value}
						onClose={(reason: string) => emit("close", reason)}
					>
						<button type="button" id="first">
							First
						</button>
					</IPopover>
					<button
						type="button"
						id="set-open"
						onClick={() => {
							model.value = true;
						}}
					>
						Open
					</button>
					<button
						type="button"
						id="set-closed"
						onClick={() => {
							model.value = false;
						}}
					>
						Close
					</button>
					<button
						type="button"
						id="set-end"
						onClick={() => {
							side.value = "end";
						}}
					>
						Place at the end
					</button>
					<button
						type="button"
						id="set-top"
						onClick={() => {
							side.value = "top";
							pointer.value = false;
						}}
					>
						Place on top, with no arrow
					</button>
				</>
			) : null}
			<IButton id="after" label="After" />
		</div>
	);
}
