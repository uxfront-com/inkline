import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICheckboxGroup from "../../checkbox/styled/ICheckboxGroup.uf.tsx";
import IDrawer from "../styled/IDrawer.uf.tsx";

// The frame around an embed is as tall as its content, and a drawer opens inside it, so the example
// has a height of its own.
/**
 * A Filters button and the drawer it opens at the end of the screen, with every other prop left to
 * its default.
 *
 * @category Components/Overlays/Drawer
 */
export default function DrawerPlayground() {
	const open = ref(false);
	const status = ref(["active"]);

	return (
		<div class="_display:flex _justify-content:center _align-items:center _min-height:[26rem]">
			<IButton
				label="Filters"
				onClick={() => {
					open.value = true;
				}}
			/>
			<IDrawer
				id="playground-filters"
				title="Filters"
				description="Narrow down the list of projects."
				open={open.value}
				onClose={() => {
					open.value = false;
				}}
			>
				{{
					default: () => (
						<ICheckboxGroup
							name="playground-status"
							legend="Status"
							options={[
								{ value: "active", label: "Active" },
								{ value: "paused", label: "Paused" },
								{ value: "done", label: "Done" },
							]}
							v-model:value={status.value}
						/>
					),
					actions: () => (
						<>
							<IButton
								variant="outline"
								label="Clear"
								onClick={() => {
									status.value = [];
								}}
							/>
							<IButton
								color="primary"
								label="Show results"
								onClick={() => {
									open.value = false;
								}}
							/>
						</>
					),
				}}
			</IDrawer>
		</div>
	);
}
