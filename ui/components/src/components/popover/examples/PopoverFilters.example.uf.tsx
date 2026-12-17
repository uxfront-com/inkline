import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICheckbox from "../../checkbox/styled/ICheckbox.uf.tsx";
import IPopover from "../styled/IPopover.uf.tsx";

// Room below the button, so its popover opens on its own side in a small frame too.
/**
 * A few filters beside the button that opens them, while the page around them stays in use. The first
 * one takes focus as it opens.
 *
 * @category Components/Overlays/Popover
 */
export default function PopoverFilters() {
	const openOnly = ref(true);
	const assigned = ref(false);
	const pull = ref(false);

	return (
		<div class="_display:flex _justify-content:center _padding-bottom:[14rem]">
			<IButton popovertarget="filters" ariaHaspopup="dialog" variant="outline" label="Filters" />
			<IPopover id="filters" title="Filters">
				<ICheckbox label="Open issues only" v-model:checked={openOnly.value} />
				<ICheckbox label="Assigned to me" v-model:checked={assigned.value} />
				<ICheckbox label="Has a pull request" v-model:checked={pull.value} />
			</IPopover>
		</div>
	);
}
