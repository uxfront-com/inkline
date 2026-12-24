import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IPagination from "../styled/IPagination.uf.tsx";

/**
 * The three colors, each on the surface it's for. `neutral` follows the theme, and `light` and `dark` stay as
 * they are in both modes.
 *
 * @category Components/Navigation/Pagination
 */
export default function PaginationColors() {
	const page = ref(2);
	return (
		<div class="_display:grid _gap:md">
			<div class="_padding:md _border-radius:md">
				<IPagination pages={5} label="Orders, neutral" v-model:page={page.value} />
			</div>
			<div class="_padding:md _border-radius:md _background-color:white">
				<IPagination pages={5} color="light" label="Orders, light" v-model:page={page.value} />
			</div>
			<div class="_padding:md _border-radius:md _background-color:gray-900">
				<IPagination pages={5} color="dark" label="Orders, dark" v-model:page={page.value} />
			</div>
		</div>
	);
}
