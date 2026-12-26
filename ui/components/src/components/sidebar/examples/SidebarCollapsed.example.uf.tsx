import { onMounted, ref, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./SidebarExample.css";
import ISidebar from "../styled/ISidebar.uf.tsx";
import { ICONS, INBOX, REPORTS, SETTINGS, routeOf, titleOf } from "./content";

/**
 * The rail. Hover an icon for its name, or press the group to open the sidebar with it. A small screen has no
 * rail, and shows "Menu".
 *
 * @category Components/Navigation/Sidebar
 */
export default function SidebarCollapsed() {
	const page = useTemplateRef<HTMLDivElement>();
	const current = ref("#sales");
	const collapsed = ref(true);

	onMounted(() => {
		page.value?.addEventListener("click", (event) => {
			const href = routeOf(event);
			if (!href) return;
			current.value = href;
		});
	});

	return (
		<div ref={page} class="sidebar-example">
			<ISidebar
				id="collapsed"
				label="Acme"
				items={[INBOX, REPORTS, { id: "team", label: "Team", href: "#team" }, SETTINGS]}
				current={current.value}
				collapsible={true}
				v-model:collapsed={collapsed.value}
			>
				{{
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
					footer: () => (
						<span class="_display:flex _align-items:center _gap:sm _padding-inline:sm _font-weight:semibold">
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
								<path d={ICONS.person} />
							</svg>
							<span data-slot="label">Ana Pop</span>
						</span>
					),
				}}
			</ISidebar>
			<div class="_flex:[1] _min-width:[0] _padding:md">
				<p class="_margin:[0] _font-weight:semibold">{titleOf(current.value)}</p>
			</div>
		</div>
	);
}
