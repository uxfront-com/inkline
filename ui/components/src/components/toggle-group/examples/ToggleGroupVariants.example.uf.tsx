import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IToggleGroup from "../styled/IToggleGroup.uf.tsx";
import { styles } from "./content";

/**
 * The three variants, `solid`, `outline` and `ghost`, in each color, with `multiple`. An item that's on
 * looks the same as in a group with one on.
 *
 * @category Components/Forms/Toggle Group
 */
export default function ToggleGroupVariants() {
	const neutralSolid = ref<Array<string>>(["bold"]);
	const neutralOutline = ref<Array<string>>(["bold"]);
	const neutralGhost = ref<Array<string>>(["bold"]);
	const lightSolid = ref<Array<string>>(["bold"]);
	const lightOutline = ref<Array<string>>(["bold"]);
	const lightGhost = ref<Array<string>>(["bold"]);
	const darkSolid = ref<Array<string>>(["bold"]);
	const darkOutline = ref<Array<string>>(["bold"]);
	const darkGhost = ref<Array<string>>(["bold"]);
	return (
		<div class="_display:grid _gap:md">
			<div class="_display:grid _gap:md _padding:md _border-radius:md">
				<IToggleGroup
					label="Text style, neutral solid"
					color="neutral"
					variant="solid"
					multiple={true}
					options={styles}
					v-model:value={neutralSolid.value}
				/>
				<IToggleGroup
					label="Text style, neutral outline"
					color="neutral"
					variant="outline"
					multiple={true}
					options={styles}
					v-model:value={neutralOutline.value}
				/>
				<IToggleGroup
					label="Text style, neutral ghost"
					color="neutral"
					variant="ghost"
					multiple={true}
					options={styles}
					v-model:value={neutralGhost.value}
				/>
			</div>
			<div class="_display:grid _gap:md _padding:md _border-radius:md _background-color:gray-900 _color:white">
				<IToggleGroup
					label="Text style, light solid"
					color="light"
					variant="solid"
					multiple={true}
					options={styles}
					v-model:value={lightSolid.value}
				/>
				<IToggleGroup
					label="Text style, light outline"
					color="light"
					variant="outline"
					multiple={true}
					options={styles}
					v-model:value={lightOutline.value}
				/>
				<IToggleGroup
					label="Text style, light ghost"
					color="light"
					variant="ghost"
					multiple={true}
					options={styles}
					v-model:value={lightGhost.value}
				/>
			</div>
			<div class="_display:grid _gap:md _padding:md _border-radius:md _background-color:white _color:black">
				<IToggleGroup
					label="Text style, dark solid"
					color="dark"
					variant="solid"
					multiple={true}
					options={styles}
					v-model:value={darkSolid.value}
				/>
				<IToggleGroup
					label="Text style, dark outline"
					color="dark"
					variant="outline"
					multiple={true}
					options={styles}
					v-model:value={darkOutline.value}
				/>
				<IToggleGroup
					label="Text style, dark ghost"
					color="dark"
					variant="ghost"
					multiple={true}
					options={styles}
					v-model:value={darkGhost.value}
				/>
			</div>
		</div>
	);
}
