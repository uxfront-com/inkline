import { onMounted, ref, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./SidebarSmallScreen.css";
import ISidebar from "../styled/ISidebar.uf.tsx";
import { ICONS, INBOX, REPORTS, SETTINGS, routeOf, titleOf } from "./content";

/**
 * A phone's width. "Menu" opens the sidebar in a Drawer, and following a link closes it.
 *
 * @category Components/Navigation/Sidebar
 */
export default function SidebarSmallScreen() {
	const page = useTemplateRef<HTMLDivElement>();
	const current = ref("#inbox");
	const open = ref(false);

	onMounted(() => {
		page.value?.addEventListener("click", (event) => {
			const href = routeOf(event);
			if (!href) return;
			current.value = href;
		});
	});

	return (
		<div
			ref={page}
			class="sidebar-small-screen _box-sizing:[border-box] _width:[20rem] _max-width:[100%] _min-height:[26rem] _margin-inline:auto _border-width:thin _border-style:solid _border-color:gray-300"
		>
			<ISidebar
				id="small-screen"
				label="Workspace"
				items={[INBOX, REPORTS, SETTINGS]}
				current={current.value}
				v-model:open={open.value}
			>
				{{
					bar: () => <strong>Acme</strong>,
					icon: (scope) => (
						<svg
							viewBox="0 0 16 16"
							width="1.25em"
							height="1.25em"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d={ICONS[scope.item.id]} />
						</svg>
					),
				}}
			</ISidebar>
			<div class="_flex:[1] _min-width:[0] _padding:md">
				<p class="_margin:[0] _font-weight:semibold">{titleOf(current.value)}</p>
			</div>
		</div>
	);
}
