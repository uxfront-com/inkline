import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ITooltip from "../styled/ITooltip.uf.tsx";

// Room around the trigger, so its tooltip opens on its own side in a small frame too.
/**
 * A tooltip on each side of its button. `start` and `end` follow the reading direction, and each flips
 * to the opposite side when there's no room.
 *
 * @category Components/Overlays/Tooltip
 */
export default function TooltipPlacement() {
	return (
		<div class="_display:flex _flex-wrap:wrap _justify-content:center _gap:sm _padding-y:[3rem]">
			<IButton id="top" ariaDescribedby="top-tooltip" variant="outline" label="Top" />
			<ITooltip trigger="top" placement="top" label="Opens above the button" />
			<IButton id="bottom" ariaDescribedby="bottom-tooltip" variant="outline" label="Bottom" />
			<ITooltip trigger="bottom" placement="bottom" label="Opens below the button" />
			<IButton id="start" ariaDescribedby="start-tooltip" variant="outline" label="Start" />
			<ITooltip trigger="start" placement="start" label="Opens before the button" />
			<IButton id="end" ariaDescribedby="end-tooltip" variant="outline" label="End" />
			<ITooltip trigger="end" placement="end" label="Opens after the button" />
		</div>
	);
}
