import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ITooltip from "../../tooltip/styled/ITooltip.uf.tsx";
import IToolbar from "../styled/IToolbar.uf.tsx";

// Room around the tools, so the tooltip opens on its own side in a small frame too.
/**
 * Paste is disabled until something is cut or copied. The arrow keys still reach it, and its tooltip
 * says why. A touch screen can't open a tooltip, so the reason is on the page as well.
 *
 * @category Components/Actions/Toolbar
 */
export default function ToolbarDisabled() {
	const hasCopied = ref(false);

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:xs _padding-y:[3rem]">
			<IToolbar label="Clipboard">
				<IButton
					variant="outline"
					label="Cut"
					onClick={() => {
						hasCopied.value = true;
					}}
				/>
				<IButton
					variant="outline"
					label="Copy"
					onClick={() => {
						hasCopied.value = true;
					}}
				/>
				<IButton
					id="toolbar-paste"
					ariaDescribedby="toolbar-paste-tooltip"
					variant="outline"
					label="Paste"
					disabled={!hasCopied.value}
					focusableWhenDisabled={true}
				/>
				<ITooltip
					trigger="toolbar-paste"
					label={hasCopied.value ? "Pastes what you copied last" : "Cut or copy something first"}
				/>
			</IToolbar>
			<p class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
				{hasCopied.value ? "" : "Cut or copy something to paste it"}
			</p>
		</div>
	);
}
