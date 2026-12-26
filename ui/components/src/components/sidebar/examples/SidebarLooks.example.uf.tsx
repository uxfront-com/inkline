import { onMounted, ref, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISidebar from "../styled/ISidebar.uf.tsx";
import type { SidebarProps } from "../types.ts";
import { ICONS, INBOX, SEARCH, SETTINGS, routeOf } from "./content";

interface Look extends Pick<SidebarProps, "color" | "variant" | "size"> {
	id: string;
	label: string;
}
const LOOKS: Array<Look> = [
	{ id: "neutral-solid", label: "Neutral, solid", color: "neutral", variant: "solid", size: "md" },
	{ id: "neutral-soft", label: "Neutral, soft", color: "neutral", variant: "soft", size: "md" },
	{
		id: "neutral-subtle",
		label: "Neutral, subtle",
		color: "neutral",
		variant: "subtle",
		size: "md",
	},
	{ id: "light-solid", label: "Light, solid", color: "light", variant: "solid", size: "md" },
	{ id: "light-soft", label: "Light, soft", color: "light", variant: "soft", size: "md" },
	{ id: "light-subtle", label: "Light, subtle", color: "light", variant: "subtle", size: "md" },
	{ id: "dark-solid", label: "Dark, solid", color: "dark", variant: "solid", size: "md" },
	{ id: "dark-soft", label: "Dark, soft", color: "dark", variant: "soft", size: "md" },
	{ id: "dark-subtle", label: "Dark, subtle", color: "dark", variant: "subtle", size: "md" },
	{ id: "small", label: "Small", color: "neutral", variant: "solid", size: "sm" },
	{ id: "medium", label: "Medium", color: "neutral", variant: "solid", size: "md" },
	{ id: "large", label: "Large", color: "neutral", variant: "solid", size: "lg" },
];

/**
 * The nine panels, each color in each variant, then the three sizes. Each follows the light and the dark theme.
 *
 * @category Components/Navigation/Sidebar
 */
export default function SidebarLooks() {
	const page = useTemplateRef<HTMLDivElement>();
	const current = ref("#inbox");

	onMounted(() => {
		page.value?.addEventListener("click", (event) => {
			const href = routeOf(event);
			if (!href) return;
			current.value = href;
		});
	});

	return (
		<div ref={page} class="_display:flex _flex-wrap:wrap _gap:md">
			{LOOKS.map((look) => (
				<div key={look.id} class="_width:[16rem] _max-width:[100%] _height:[13rem]">
					<ISidebar
						id={`looks-${look.id}`}
						label={look.label}
						items={[{ heading: look.label, items: [INBOX, SEARCH, SETTINGS] }]}
						current={current.value}
						drawer={false}
						color={look.color}
						variant={look.variant}
						size={look.size}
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
				</div>
			))}
		</div>
	);
}
