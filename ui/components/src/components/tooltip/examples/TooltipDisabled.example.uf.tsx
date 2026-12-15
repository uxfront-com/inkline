import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ITooltip from "../styled/ITooltip.uf.tsx";

// Room around the trigger, so its tooltip opens on its own side in a small frame too.
/**
 * A disabled button that keeps its focus, so its tooltip can say how to enable it. The reason is on the
 * page as well, since a touch screen can't open a tooltip.
 *
 * @category Components/Overlays/Tooltip
 */
export default function TooltipDisabled() {
	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:xs _padding-y:[3rem]">
			<IButton
				id="publish"
				ariaDescribedby="publish-tooltip"
				color="primary"
				label="Publish"
				disabled={true}
				focusableWhenDisabled={true}
			/>
			<ITooltip trigger="publish" label="Add a title to publish" />
			<p class="_margin:[0] _font-size:sm _color:text-weak">A title is required</p>
		</div>
	);
}
