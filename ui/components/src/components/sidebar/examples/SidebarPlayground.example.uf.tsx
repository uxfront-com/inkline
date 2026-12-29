import { onMounted, ref, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./SidebarExample.css";
import ISidebar from "../styled/ISidebar.uf.tsx";
import { ICONS, INBOX, REPORTS, SEARCH, SETTINGS, routeOf, titleOf } from "./content";

/**
 * An app's sidebar with a badge and a group, which folds to a rail of icons. On a small screen, "Menu" opens it
 * in a Drawer.
 *
 * @category Components/Navigation/Sidebar
 */
export default function SidebarPlayground() {
	const page = useTemplateRef<HTMLDivElement>();
	const current = ref("#sales");
	const collapsed = ref(false);
	const expanded = ref<Array<string>>([]);
	const open = ref(false);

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
				id="playground"
				label="Workspace"
				items={[INBOX, SEARCH, { heading: "Company", items: [REPORTS, SETTINGS] }]}
				current={current.value}
				collapsible={true}
				drawer={true}
				toggleLabel="Sidebar"
				openLabel="Menu"
				closeLabel="Close"
				color="neutral"
				variant="solid"
				size="md"
				v-model:collapsed={collapsed.value}
				v-model:expanded={expanded.value}
				v-model:open={open.value}
			>
				{{
					header: () => (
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
								<path d={ICONS.logo} />
							</svg>
							<span data-slot="label">Acme</span>
						</span>
					),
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
					bar: () => <strong>Acme</strong>,
				}}
			</ISidebar>
			<div class="_flex:[1] _min-width:[0] _padding:md">
				<p class="_margin:[0] _font-weight:semibold">{titleOf(current.value)}</p>
			</div>
		</div>
	);
}
