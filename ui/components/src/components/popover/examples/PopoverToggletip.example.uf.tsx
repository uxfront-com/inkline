import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IPopover from "../styled/IPopover.uf.tsx";

// Room below the button, so its popover opens on its own side in a small frame too.
/**
 * A toggletip: an icon-only button that shows a hint when it's pressed, on a touch screen too. The hint
 * holds a link, which a Tooltip can't.
 *
 * @category Components/Overlays/Popover
 */
export default function PopoverToggletip() {
	return (
		<div class="_display:flex _align-items:center _justify-content:center _gap:2xs _padding-bottom:[13rem] _font-size:sm">
			<span>Billing cycle</span>
			<IButton
				popovertarget="billing-cycle"
				ariaHaspopup="dialog"
				label="About billing cycles"
				variant="ghost"
				size="sm"
				iconOnly={true}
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
							stroke-linejoin="round"
						>
							<circle cx="12" cy="12" r="10" />
							<path d="M12 16v-4M12 8h.01" />
						</svg>
					),
				}}
			</IButton>
			<IPopover id="billing-cycle" title="Billing cycles">
				<p class="_margin:0">
					You're billed on the day you signed up, every month.{" "}
					<a href="#how-billing-works" class="_text-decoration:underline">
						How billing works
					</a>
				</p>
			</IPopover>
		</div>
	);
}
