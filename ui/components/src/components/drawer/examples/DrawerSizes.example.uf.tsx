import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDrawer from "../styled/IDrawer.uf.tsx";

const sizes = ["sm", "md", "lg"] as const;

// The frame around an embed is as tall as its content, and a drawer opens inside it, so the example
// has a height of its own.
/**
 * A button for each size, and the drawer it opens.
 *
 * @category Components/Overlays/Drawer
 */
export default function DrawerSizes() {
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
					<IDrawer
						id={`sizes-${size}`}
						title={`A ${size} drawer`}
						size={size}
						open={open.value === size}
						onClose={() => hide()}
					>
						{{
							default: () => (
								<p class="_margin:[0]">
									It gets as wide as its size allows, and never wider than the screen.
								</p>
							),
							actions: () => <IButton label="Done" onClick={() => hide()} />,
						}}
					</IDrawer>
				</div>
			))}
		</div>
	);
}
