import { ref, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICheckbox from "../../checkbox/styled/ICheckbox.uf.tsx";
import ITooltip from "../../tooltip/styled/ITooltip.uf.tsx";
import IPopover from "../styled/IPopover.uf.tsx";

// Inkline has no Dialog yet, so this is a native `<dialog>`. The popover is rendered inside it, or the
// dialog would make it inert. Room around the button, so the dialog and its popover fit in a small
// frame too.
/**
 * A popover in a dialog, with a tooltip on one of its options. Each `Escape` closes only the layer on
 * top: the tooltip, then the popover, then the dialog.
 *
 * @category Components/Overlays/Popover
 */
export default function PopoverDialog() {
	const dialog = useTemplateRef<HTMLDialogElement>();
	const owners = ref(true);
	const members = ref(false);
	const guests = ref(false);

	return (
		<div class="_display:flex _justify-content:center _padding-y:[14rem]">
			<IButton
				ariaHaspopup="dialog"
				label="Share project"
				onClick={() => dialog.value?.showModal()}
			/>
			<dialog
				ref={dialog}
				aria-labelledby="share-title"
				class="_width:[20rem] _max-width:[calc(100vw_-_2rem)] _margin:[auto] _padding:md _border-width:thin _border-style:solid _border-color:gray-300 _border-radius:md _background-color:background _color:text"
			>
				<h2 id="share-title" class="_margin:0 _margin-bottom:xs _font-size:md">
					Share project
				</h2>
				<p class="_margin:0 _margin-bottom:sm">Anyone with the link can view it.</p>
				<div class="_display:flex _justify-content:[space-between] _gap:sm">
					<IButton
						popovertarget="share-permissions"
						ariaHaspopup="dialog"
						variant="outline"
						label="Permissions"
					/>
					<IPopover id="share-permissions" title="Who can edit">
						<ICheckbox label="Owners" v-model:checked={owners.value} />
						<ICheckbox label="Members" v-model:checked={members.value} />
						<ICheckbox
							id="guests"
							ariaDescribedby="guests-tooltip"
							label="Guests"
							v-model:checked={guests.value}
						/>
						<ITooltip trigger="guests" label="Guests can only comment" />
					</IPopover>
					<IButton label="Done" onClick={() => dialog.value?.close()} />
				</div>
			</dialog>
		</div>
	);
}
