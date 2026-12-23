import { nextTick, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDialog from "../../dialog/styled/IDialog.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IDrawer from "../styled/IDrawer.uf.tsx";

const SAVED = "Website redesign";

// The frame around an embed is as tall as its content, and a drawer opens inside it, so the example
// has a height of its own.
/**
 * A drawer whose Discard changes button opens a Dialog that asks first. With changes in it, so does
 * every other way out.
 *
 * @category Components/Overlays/Drawer
 */
export default function DrawerNested() {
	const open = ref(false);
	const asking = ref(false);
	const name = ref(SAVED);

	function close(reason: string) {
		// The browser has already closed it for `closed`, so there's nothing left to ask.
		if (reason !== "closed" && name.value !== SAVED) {
			asking.value = true;
		} else {
			open.value = false;
		}
	}

	// The Dialog closes first, and the drawer after it. While the Dialog is open, the page is out of
	// reach, so the drawer couldn't give focus back to the button that opened it.
	async function discard() {
		asking.value = false;
		await nextTick();
		open.value = false;
		name.value = SAVED;
	}

	return (
		<div class="_display:flex _justify-content:center _align-items:center _min-height:[26rem]">
			<IButton
				variant="outline"
				label="Edit project"
				onClick={() => {
					open.value = true;
				}}
			/>
			<IDrawer
				id="nested-project"
				title="Edit project"
				open={open.value}
				onClose={(reason: string) => close(reason)}
			>
				{{
					default: () => (
						<div class="_display:flex _flex-direction:column _gap:xs">
							<label for="nested-name" class="_font-size:sm _font-weight:medium">
								Project name
							</label>
							<IInput id="nested-name" autocomplete="off" v-model:value={name.value} />
						</div>
					),
					actions: () => (
						<>
							<IButton
								variant="outline"
								label="Discard changes"
								onClick={() => {
									asking.value = true;
								}}
							/>
							<IButton
								color="primary"
								label="Save changes"
								onClick={() => {
									open.value = false;
								}}
							/>
						</>
					),
				}}
			</IDrawer>
			<IDialog
				id="nested-discard"
				role="alertdialog"
				size="sm"
				title="Discard changes?"
				description="The project keeps the name it had."
				open={asking.value}
				onClose={() => {
					asking.value = false;
				}}
			>
				{{
					actions: () => (
						<>
							<IButton
								variant="outline"
								label="Keep editing"
								onClick={() => {
									asking.value = false;
								}}
							/>
							<IButton color="error" label="Discard changes" onClick={() => discard()} />
						</>
					),
				}}
			</IDialog>
		</div>
	);
}
