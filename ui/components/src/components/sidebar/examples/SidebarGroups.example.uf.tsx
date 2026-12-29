import { onMounted, ref, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./SidebarExample.css";
import ISidebar from "../styled/ISidebar.uf.tsx";
import { ICONS, SETTINGS, TEAM, routeOf, titleOf } from "./content";

/**
 * Two sections with headings, and two groups. The current page is in the first one, so it starts open.
 *
 * @category Components/Navigation/Sidebar
 */
export default function SidebarGroups() {
	const page = useTemplateRef<HTMLDivElement>();
	const current = ref("#sales");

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
				id="groups"
				label="Workspace"
				items={[
					{
						heading: "Work",
						items: [
							{ id: "inbox", label: "Inbox", href: "#inbox" },
							{
								id: "reports",
								label: "Reports",
								children: [
									{
										id: "sales",
										label: "Sales",
										href: "#sales",
										badge: "2",
										badgeLabel: "2 drafts",
									},
									{ id: "costs", label: "Costs", href: "#costs" },
								],
							},
						],
					},
					{ heading: "Company", items: [TEAM, SETTINGS] },
				]}
				current={current.value}
				drawer={false}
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
				}}
			</ISidebar>
			<div class="_flex:[1] _min-width:[0] _padding:md">
				<p class="_margin:[0] _font-weight:semibold">{titleOf(current.value)}</p>
			</div>
		</div>
	);
}
