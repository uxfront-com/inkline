import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ITooltip from "../../tooltip/styled/ITooltip.uf.tsx";
import IToolbar from "../styled/IToolbar.uf.tsx";
import IToolbarSeparator from "../styled/IToolbarSeparator.uf.tsx";

// Room beside the column on both sides, so it stays in the middle and each tooltip has its place.
/**
 * A column of icon-only tools, whose tooltips show the names their hidden labels already give them. The
 * up and down arrows move between them, and the separator lies flat.
 *
 * @category Components/Actions/Toolbar
 */
export default function ToolbarVertical() {
	return (
		<div class="_padding-inline:[7rem]">
			<IToolbar label="Canvas" orientation="vertical">
				<IButton id="toolbar-zoom-in" variant="ghost" iconOnly={true} label="Zoom in">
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
								<circle cx="11" cy="11" r="8" />
								<path d="M21 21l-4.35-4.35" />
								<path d="M11 8v6" />
								<path d="M8 11h6" />
							</svg>
						),
					}}
				</IButton>
				<ITooltip trigger="toolbar-zoom-in" type="label" label="Zoom in" placement="end" />
				<IButton id="toolbar-zoom-out" variant="ghost" iconOnly={true} label="Zoom out">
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
								<circle cx="11" cy="11" r="8" />
								<path d="M21 21l-4.35-4.35" />
								<path d="M8 11h6" />
							</svg>
						),
					}}
				</IButton>
				<ITooltip trigger="toolbar-zoom-out" type="label" label="Zoom out" placement="end" />
				<IToolbarSeparator />
				<IButton id="toolbar-rotate-left" variant="ghost" iconOnly={true} label="Rotate left">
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
								<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
								<path d="M3 3v5h5" />
							</svg>
						),
					}}
				</IButton>
				<ITooltip trigger="toolbar-rotate-left" type="label" label="Rotate left" placement="end" />
				<IButton id="toolbar-rotate-right" variant="ghost" iconOnly={true} label="Rotate right">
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
								<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
								<path d="M21 3v5h-5" />
							</svg>
						),
					}}
				</IButton>
				<ITooltip
					trigger="toolbar-rotate-right"
					type="label"
					label="Rotate right"
					placement="end"
				/>
			</IToolbar>
		</div>
	);
}
