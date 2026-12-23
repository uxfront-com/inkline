import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IToggleGroup from "../styled/IToggleGroup.uf.tsx";
import { icons, styles, views } from "./content";

/**
 * An icon before each label, then icons alone at each size. The labels are hidden from view with
 * `iconOnly`, and still name the items. Each icon draws with `currentColor`, so it follows the text.
 *
 * @category Components/Forms/Toggle Group
 */
export default function ToggleGroupIcons() {
	const view = ref("list");
	const sm = ref<Array<string>>(["bold"]);
	const md = ref<Array<string>>(["bold"]);
	const lg = ref<Array<string>>(["bold"]);
	return (
		<div class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:md">
			<IToggleGroup label="View" options={views} v-model:value={view.value}>
				{{
					leading: (scope) => (
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d={icons[scope.option.value]} />
						</svg>
					),
				}}
			</IToggleGroup>
			<div class="_display:flex _flex-wrap:wrap _align-items:center _gap:lg">
				<IToggleGroup
					size="sm"
					label="Text style, sm"
					multiple={true}
					iconOnly={true}
					options={styles}
					v-model:value={sm.value}
				>
					{{
						leading: (scope) => (
							<svg
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d={icons[scope.option.value]} />
							</svg>
						),
					}}
				</IToggleGroup>
				<IToggleGroup
					size="md"
					label="Text style, md"
					multiple={true}
					iconOnly={true}
					options={styles}
					v-model:value={md.value}
				>
					{{
						leading: (scope) => (
							<svg
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d={icons[scope.option.value]} />
							</svg>
						),
					}}
				</IToggleGroup>
				<IToggleGroup
					size="lg"
					label="Text style, lg"
					multiple={true}
					iconOnly={true}
					options={styles}
					v-model:value={lg.value}
				>
					{{
						leading: (scope) => (
							<svg
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d={icons[scope.option.value]} />
							</svg>
						),
					}}
				</IToggleGroup>
			</div>
		</div>
	);
}
