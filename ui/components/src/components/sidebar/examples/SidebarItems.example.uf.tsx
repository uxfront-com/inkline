import { onMounted, ref, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./SidebarExample.css";
import ISidebar from "../styled/ISidebar.uf.tsx";
import { ICONS, INBOX, SEARCH, SETTINGS, routeOf, titleOf } from "./content";

/**
 * Icons, badges, an action beside each link, a header and a footer. An action is a button, and not a part of
 * its link.
 *
 * @category Components/Navigation/Sidebar
 */
export default function SidebarItems() {
	const page = useTemplateRef<HTMLDivElement>();
	const current = ref("#inbox");
	const last = ref("");

	function more(event: MouseEvent) {
		last.value = (event.currentTarget as Element).getAttribute("aria-label") ?? "";
	}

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
				id="items"
				label="Acme"
				items={[
					INBOX,
					SEARCH,
					{ id: "reports", label: "Reports", href: "#reports", badge: "New" },
					SETTINGS,
				]}
				current={current.value}
				drawer={false}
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
					action: (scope) => (
						<button type="button" aria-label={`More for ${scope.item.label}`} onClick={more}>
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
								<path d={ICONS.more} />
							</svg>
						</button>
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
				<p role="status">{last.value ? `You pressed ${last.value}.` : ""}</p>
			</div>
		</div>
	);
}
