import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IToggleGroup from "../styled/IToggleGroup.uf.tsx";
import { views } from "./content";

/**
 * Each color in each variant, with one on. `neutral` follows the theme. `light` and `dark` stay the same
 * in both, so each sits on the surface it's made for: `light` on a dark one, and `dark` on a light one.
 *
 * @category Components/Forms/Toggle Group
 */
export default function ToggleGroupColors() {
	const neutralSolid = ref("list");
	const neutralOutline = ref("list");
	const neutralGhost = ref("list");
	const lightSolid = ref("list");
	const lightOutline = ref("list");
	const lightGhost = ref("list");
	const darkSolid = ref("list");
	const darkOutline = ref("list");
	const darkGhost = ref("list");
	return (
		<div class="_display:grid _gap:md">
			<div class="_display:grid _gap:md _padding:md _border-radius:md">
				<IToggleGroup
					label="View, neutral solid"
					color="neutral"
					variant="solid"
					options={views}
					v-model:value={neutralSolid.value}
				/>
				<IToggleGroup
					label="View, neutral outline"
					color="neutral"
					variant="outline"
					options={views}
					v-model:value={neutralOutline.value}
				/>
				<IToggleGroup
					label="View, neutral ghost"
					color="neutral"
					variant="ghost"
					options={views}
					v-model:value={neutralGhost.value}
				/>
			</div>
			<div class="_display:grid _gap:md _padding:md _border-radius:md _background-color:gray-900 _color:white">
				<IToggleGroup
					label="View, light solid"
					color="light"
					variant="solid"
					options={views}
					v-model:value={lightSolid.value}
				/>
				<IToggleGroup
					label="View, light outline"
					color="light"
					variant="outline"
					options={views}
					v-model:value={lightOutline.value}
				/>
				<IToggleGroup
					label="View, light ghost"
					color="light"
					variant="ghost"
					options={views}
					v-model:value={lightGhost.value}
				/>
			</div>
			<div class="_display:grid _gap:md _padding:md _border-radius:md _background-color:white _color:black">
				<IToggleGroup
					label="View, dark solid"
					color="dark"
					variant="solid"
					options={views}
					v-model:value={darkSolid.value}
				/>
				<IToggleGroup
					label="View, dark outline"
					color="dark"
					variant="outline"
					options={views}
					v-model:value={darkOutline.value}
				/>
				<IToggleGroup
					label="View, dark ghost"
					color="dark"
					variant="ghost"
					options={views}
					v-model:value={darkGhost.value}
				/>
			</div>
		</div>
	);
}
