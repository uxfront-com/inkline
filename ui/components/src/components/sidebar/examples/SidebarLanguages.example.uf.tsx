import { onMounted, ref, useTemplateRef } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISidebar from "../styled/ISidebar.uf.tsx";
import type { SidebarItem } from "../types.ts";
import { ICONS, routeOf } from "./content";

const GERMAN: Array<SidebarItem> = [
	{ id: "inbox", label: "Posteingang", href: "#inbox", badge: "3", badgeLabel: "3 ungelesen" },
	{
		id: "reports",
		label: "Berichte",
		children: [
			{ id: "sales", label: "Umsatzsteuervoranmeldungen", href: "#sales" },
			{ id: "costs", label: "Kosten", href: "#costs" },
		],
	},
	{ id: "settings", label: "Benachrichtigungseinstellungen", href: "#settings" },
];
const ARABIC: Array<SidebarItem> = [
	{ id: "inbox", label: "البريد الوارد", href: "#inbox", badge: "٣", badgeLabel: "٣ غير مقروءة" },
	{
		id: "reports",
		label: "التقارير",
		children: [
			{ id: "sales", label: "المبيعات", href: "#sales" },
			{ id: "costs", label: "التكاليف", href: "#costs" },
		],
	},
	{ id: "settings", label: "الإعدادات", href: "#settings" },
];

/**
 * German names that wrap, and an Arabic sidebar from right to left, each with a badge, an action and an open
 * group.
 *
 * @category Components/Navigation/Sidebar
 */
export default function SidebarLanguages() {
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
		<div ref={page} class="_display:flex _flex-wrap:wrap _gap:xl">
			<div lang="de" dir="ltr" class="_width:[16rem] _max-width:[100%] _height:[22rem]">
				<ISidebar
					id="languages-de"
					label="Arbeitsbereich"
					toggleLabel="Seitenleiste"
					items={GERMAN}
					current={current.value}
					collapsible={true}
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
						action: (scope) => (
							<button type="button" aria-label={`Mehr zu ${scope.item.label}`}>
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
					}}
				</ISidebar>
			</div>
			<div lang="ar" dir="rtl" class="_width:[16rem] _max-width:[100%] _height:[22rem]">
				<ISidebar
					id="languages-ar"
					label="مساحة العمل"
					toggleLabel="الشريط الجانبي"
					items={ARABIC}
					current={current.value}
					collapsible={true}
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
						action: (scope) => (
							<button type="button" aria-label={`المزيد عن ${scope.item.label}`}>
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
					}}
				</ISidebar>
			</div>
		</div>
	);
}
