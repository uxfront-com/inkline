import { onMounted, ref, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./SidebarExample.css";
import ISidebar from "../styled/ISidebar.uf.tsx";
import { REPORTS, TEAM, routeOf, titleOf } from "./content";

/**
 * What a router does: it takes each press on a link, and only `current` changes. The open groups stay open.
 *
 * @category Components/Navigation/Sidebar
 */
export default function SidebarRouter() {
	const page = useTemplateRef<HTMLDivElement>();
	const current = ref("#sales");
	const expanded = ref<Array<string>>([]);
	const routes = ref(0);

	onMounted(() => {
		page.value?.addEventListener("click", (event) => {
			const href = routeOf(event);
			if (!href) return;
			current.value = href;
			routes.value += 1;
		});
	});

	return (
		<div ref={page} class="sidebar-example">
			<ISidebar
				id="router"
				label="Workspace"
				items={[{ id: "inbox", label: "Inbox", href: "#inbox" }, REPORTS, TEAM]}
				current={current.value}
				drawer={false}
				v-model:expanded={expanded.value}
			/>
			<div class="_flex:[1] _min-width:[0] _padding:md">
				<p class="_margin:[0] _font-weight:semibold">{titleOf(current.value)}</p>
				<p>{`current is ${current.value}, after ${routes.value} ${routes.value === 1 ? "route" : "routes"} and no page load.`}</p>
			</div>
		</div>
	);
}
