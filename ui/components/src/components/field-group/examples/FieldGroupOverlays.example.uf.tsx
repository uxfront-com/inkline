import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../../dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../../dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IPopover from "../../popover/styled/IPopover.uf.tsx";
import ITooltip from "../../tooltip/styled/ITooltip.uf.tsx";
import IFieldGroup from "../styled/IFieldGroup.uf.tsx";

// Room around the group, so each overlay opens on its own side in a small frame too.
/**
 * A popover, a tooltip and a menu, each beside its trigger. They change no seam, and the controls in
 * the popover keep all their corners.
 *
 * @category Components/Forms/Field Group
 */
export default function FieldGroupOverlays() {
	return (
		<div class="_padding-top:[3rem] _padding-bottom:[13rem]">
			<IFieldGroup label="Project actions">
				<IButton
					label="Filters"
					variant="outline"
					popovertarget="project-filters"
					ariaHaspopup="dialog"
				/>
				<IPopover id="project-filters" title="Filters">
					<div class="_display:flex _gap:xs">
						<IInput ariaLabel="Owner" placeholder="Owner" size="sm" />
						<IButton label="Apply" size="sm" color="primary" />
					</div>
				</IPopover>
				<IButton
					id="archive-project"
					label="Archive"
					variant="outline"
					ariaDescribedby="archive-project-tooltip"
				/>
				<ITooltip trigger="archive-project" label="Archived projects stay in search" />
				<IButton label="More" variant="outline" popovertarget="project-more" ariaHaspopup="menu" />
				<IDropdownMenu id="project-more">
					<IDropdownMenuItem>Rename</IDropdownMenuItem>
					<IDropdownMenuItem>Duplicate</IDropdownMenuItem>
				</IDropdownMenu>
			</IFieldGroup>
		</div>
	);
}
