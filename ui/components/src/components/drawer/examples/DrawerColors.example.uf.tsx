import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDrawer from "../styled/IDrawer.uf.tsx";

const colors = ["neutral", "light", "dark"] as const;

// A `light` or a `dark` panel looks the same in both themes, so its Button takes the color made for it.
const actionColors = { neutral: "neutral", light: "dark", dark: "light" } as const;

// The frame around an embed is as tall as its content, and a drawer opens inside it, so the example
// has a height of its own.
/**
 * A button for each color, and the drawer it opens.
 *
 * @category Components/Overlays/Drawer
 */
export default function DrawerColors() {
	const open = ref("");

	function show(color: string) {
		open.value = color;
	}

	function hide() {
		open.value = "";
	}

	return (
		<div class="_display:flex _flex-wrap:wrap _justify-content:center _align-content:center _gap:sm _min-height:[26rem]">
			{colors.map((color) => (
				<div key={color}>
					<IButton variant="outline" label={`Open ${color}`} onClick={() => show(color)} />
					<IDrawer
						id={`colors-${color}`}
						title={`A ${color} drawer`}
						color={color}
						open={open.value === color}
						onClose={() => hide()}
					>
						{{
							default: () => (
								<p class="_margin:[0]">
									A neutral drawer follows the page's theme. A light or a dark one looks the same in
									both.
								</p>
							),
							actions: () => (
								<IButton color={actionColors[color]} label="Done" onClick={() => hide()} />
							),
						}}
					</IDrawer>
				</div>
			))}
		</div>
	);
}
