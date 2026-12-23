import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDrawer from "../styled/IDrawer.uf.tsx";

const variants = ["solid", "soft", "subtle"] as const;

// The frame around an embed is as tall as its content, and a drawer opens inside it, so the example
// has a height of its own.
/**
 * A button for each variant, and the drawer it opens.
 *
 * @category Components/Overlays/Drawer
 */
export default function DrawerVariants() {
	const open = ref("");

	function show(variant: string) {
		open.value = variant;
	}

	function hide() {
		open.value = "";
	}

	return (
		<div class="_display:flex _flex-wrap:wrap _justify-content:center _align-content:center _gap:sm _min-height:[26rem]">
			{variants.map((variant) => (
				<div key={variant}>
					<IButton variant="outline" label={`Open ${variant}`} onClick={() => show(variant)} />
					<IDrawer
						id={`variants-${variant}`}
						title={`A ${variant} drawer`}
						variant={variant}
						open={open.value === variant}
						onClose={() => hide()}
					>
						{{
							default: () => (
								<p class="_margin:[0]">
									The variant sets the panel's background, its text color and its border.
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
