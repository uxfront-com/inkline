import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDropdownMenu from "../../dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuCheckboxItem from "../../dropdown-menu/styled/IDropdownMenuCheckboxItem.uf.tsx";
import IDropdownMenuRadioGroup from "../../dropdown-menu/styled/IDropdownMenuRadioGroup.uf.tsx";
import IDropdownMenuRadioItem from "../../dropdown-menu/styled/IDropdownMenuRadioItem.uf.tsx";
import IDropdownMenuSeparator from "../../dropdown-menu/styled/IDropdownMenuSeparator.uf.tsx";
import IContextMenu from "../styled/IContextMenu.uf.tsx";

// The canvas is the area and the thing in one, so its `id` is what `area` names. Room below it, so a
// menu fits in a small frame too.
/**
 * A canvas with an option to turn on and a set of zoom levels, the same in its Context Menu and behind
 * its View options button. A click or `Space` keeps the menu open, and `Enter` closes it.
 *
 * @category Components/Overlays/Context Menu
 */
export default function ContextMenuCheckable() {
	const grid = ref(true);
	const zoom = ref("100");
	const lines = [20, 40, 60, 80, 100, 120, 140, 160, 180];

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:sm _padding-bottom:[8rem]">
			<div
				id="canvas"
				data-context-value="canvas"
				class="_position:relative _box-sizing:[border-box] _width:full _max-width:[28rem] _height:[13rem] _border-width:thin _border-style:solid _border-color:gray-500 _border-radius:md _overflow:hidden"
			>
				<svg
					viewBox="0 0 200 100"
					width="100%"
					height="100%"
					preserveAspectRatio="xMidYMid slice"
					aria-hidden="true"
					class="_color:primary"
				>
					{grid.value ? (
						<g stroke="currentColor" stroke-width="0.25">
							{lines.map((at) => (
								<path key={at} d={`M${at} 0V100M0 ${at / 2}H200`} />
							))}
						</g>
					) : null}
					<rect
						x={100 - Number(zoom.value) / 10}
						y={50 - Number(zoom.value) / 10}
						width={Number(zoom.value) / 5}
						height={Number(zoom.value) / 5}
						rx="2"
						fill="currentColor"
					/>
				</svg>
				<div class="_position:absolute _top:[0.5rem] _inset-inline-end:[0.5rem]">
					<IButton
						popovertarget="canvas-options"
						ariaHaspopup="menu"
						variant="solid"
						size="sm"
						label="View options"
					/>
					<IDropdownMenu id="canvas-options">
						<IDropdownMenuCheckboxItem v-model:checked={grid.value}>
							Show grid
						</IDropdownMenuCheckboxItem>
						<IDropdownMenuSeparator />
						<IDropdownMenuRadioGroup label="Zoom" v-model:value={zoom.value}>
							<IDropdownMenuRadioItem value="50">50%</IDropdownMenuRadioItem>
							<IDropdownMenuRadioItem value="100">100%</IDropdownMenuRadioItem>
							<IDropdownMenuRadioItem value="200">200%</IDropdownMenuRadioItem>
						</IDropdownMenuRadioGroup>
					</IDropdownMenu>
				</div>
			</div>
			<IContextMenu id="canvas-menu" area="canvas" label="View options">
				<IDropdownMenuCheckboxItem v-model:checked={grid.value}>
					Show grid
				</IDropdownMenuCheckboxItem>
				<IDropdownMenuSeparator />
				<IDropdownMenuRadioGroup label="Zoom" v-model:value={zoom.value}>
					<IDropdownMenuRadioItem value="50">50%</IDropdownMenuRadioItem>
					<IDropdownMenuRadioItem value="100">100%</IDropdownMenuRadioItem>
					<IDropdownMenuRadioItem value="200">200%</IDropdownMenuRadioItem>
				</IDropdownMenuRadioGroup>
			</IContextMenu>
		</div>
	);
}
