import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ITooltip from "../styled/ITooltip.uf.tsx";

// Room around the trigger, so its tooltip opens on its own side in a small frame too.
/**
 * An outline Archive button with its tooltip, and every other prop left to its default.
 *
 * @category Components/Overlays/Tooltip
 */
export default function TooltipPlayground() {
	return (
		<div class="_padding-y:[3rem]">
			<IButton id="archive" ariaDescribedby="archive-tooltip" variant="outline" label="Archive">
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
							stroke-linejoin="round"
						>
							<rect width="20" height="5" x="2" y="3" rx="1" />
							<path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
							<path d="M10 12h4" />
						</svg>
					),
				}}
			</IButton>
			<ITooltip trigger="archive" label="Archived projects stay in search" />
		</div>
	);
}
