// A harness parent. `default` is a headless popover on a native button, and `parts` one with a header,
// a body and an arrow of its own. Both have room around them for a popover on every side.
import { defineEmits } from "@uxfront/unframework";

import IPopoverBase from "../../../src/components/popover/headless/IPopoverBase.uf.tsx";
import type { PopoverBaseProps } from "../../../src/components/popover/types.ts";

export interface PopoverBaseCaseProps extends Partial<PopoverBaseProps> {
	scenario?: "default" | "parts";
}

export default function PopoverBaseCase({
	scenario = "default",
	id = "filters",
	title = "Filters",
	placement,
	arrow,
	closeLabel,
}: PopoverBaseCaseProps) {
	const emit = defineEmits<{ close: [reason: string] }>();

	return (
		<div style="padding: 200px 400px">
			<button type="button" id="trigger" popovertarget="filters" aria-haspopup="dialog">
				Filters
			</button>
			{scenario === "default" ? (
				<IPopoverBase
					id={id}
					title={title}
					placement={placement}
					arrow={arrow}
					closeLabel={closeLabel}
					onClose={(reason: string) => emit("close", reason)}
				>
					<p>Only text.</p>
				</IPopoverBase>
			) : (
				<IPopoverBase
					id={id}
					title={title}
					class="mine"
					onClose={(reason: string) => emit("close", reason)}
				>
					{{
						header: () => (
							<header data-slot="header">
								<h2 id="filters-title">All filters</h2>
								<button type="button" data-slot="close">
									Dismiss
								</button>
							</header>
						),
						body: () => (
							<section data-slot="body" aria-labelledby="filters-title">
								<button type="button" id="first">
									First
								</button>
							</section>
						),
						pointer: () => <i data-slot="arrow" aria-hidden="true" class="mine-arrow" />,
					}}
				</IPopoverBase>
			)}
		</div>
	);
}
