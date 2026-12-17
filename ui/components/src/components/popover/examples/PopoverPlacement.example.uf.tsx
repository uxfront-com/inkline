import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IPopover from "../styled/IPopover.uf.tsx";

// Two by two, with room on every side, so each popover opens on its own in a small frame too.
/**
 * A popover on each side of its button. `start` and `end` follow the reading direction, and each flips
 * to the opposite side when there's no room, or goes below or above on a narrow screen.
 *
 * @category Components/Overlays/Popover
 */
export default function PopoverPlacement() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(2,max-content)] _justify-content:center _gap:sm _padding-y:[8rem]">
			<IButton popovertarget="top" ariaHaspopup="dialog" variant="outline" label="Top" />
			<IPopover id="top" title="Top" placement="top">
				<p class="_margin:0">It opens above the button.</p>
			</IPopover>
			<IButton popovertarget="bottom" ariaHaspopup="dialog" variant="outline" label="Bottom" />
			<IPopover id="bottom" title="Bottom" placement="bottom">
				<p class="_margin:0">It opens below the button.</p>
			</IPopover>
			<IButton popovertarget="start" ariaHaspopup="dialog" variant="outline" label="Start" />
			<IPopover id="start" title="Start" placement="start">
				<p class="_margin:0">It opens before the button.</p>
			</IPopover>
			<IButton popovertarget="end" ariaHaspopup="dialog" variant="outline" label="End" />
			<IPopover id="end" title="End" placement="end">
				<p class="_margin:0">It opens after the button.</p>
			</IPopover>
		</div>
	);
}
