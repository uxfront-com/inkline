import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDialog from "../styled/IDialog.uf.tsx";

const sizes = ["sm", "md", "lg"] as const;

// The frame around an embed is as tall as its content, and a dialog opens inside it, so the example
// has a height of its own.
/**
 * A button for each size, and the dialog it opens.
 *
 * @category Components/Overlays/Dialog
 */
export default function DialogSizes() {
	const open = ref("");

	function show(size: string) {
		open.value = size;
	}

	function hide() {
		open.value = "";
	}

	return (
		<div class="_display:flex _flex-wrap:wrap _justify-content:center _align-content:center _gap:sm _min-height:[26rem]">
			{sizes.map((size) => (
				<div key={size}>
					<IButton variant="outline" label={`Open ${size}`} onClick={() => show(size)} />
					<IDialog
						id={`sizes-${size}`}
						title={`A ${size} dialog`}
						size={size}
						open={open.value === size}
						onClose={() => hide()}
					>
						{{
							default: () => (
								<p class="_margin:[0]">
									It gets as wide as its size allows, and never wider than the screen, less a
									margin.
								</p>
							),
							actions: () => <IButton label="Done" onClick={() => hide()} />,
						}}
					</IDialog>
				</div>
			))}
		</div>
	);
}
