import "virtual:styleframe.css";
import "./AppLayoutExample.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import INavbar from "../../navbar/styled/INavbar.uf.tsx";
import { ICONS } from "../../sidebar/examples/content";
import ISidebar from "../../sidebar/styled/ISidebar.uf.tsx";
import type { SidebarItem } from "../../sidebar/types.ts";
import IAppLayout from "../styled/IAppLayout.uf.tsx";
import { FEW_LINES } from "./content";

const ITEMS: Array<SidebarItem> = [
	{
		id: "inbox",
		label: "البريد الوارد",
		href: "#inbox-ar",
		badge: "٣",
		badgeLabel: "٣ غير مقروءة",
	},
	{ id: "reports", label: "الطلبات", href: "#orders-ar" },
	{ id: "team", label: "الفريق", href: "#team-ar" },
	{ id: "settings", label: "الإعدادات", href: "#settings-ar" },
];
const SECTIONS: Array<{ id: string; title: string }> = [
	{ id: "languages-delivery", title: "التوصيل" },
	{ id: "languages-returns", title: "الإرجاع" },
	{ id: "languages-repairs", title: "الإصلاح" },
];

/**
 * One frame in Arabic, from right to left: the Sidebar is on the right and the end panel on the left,
 * and the code keeps its order. `skipLabel` and `asideLabel` are translated, and so are the Sidebar's
 * `label` and `toggleLabel`.
 *
 * @category Components/Layout/App Layout
 */
export default function AppLayoutLanguages() {
	return (
		<div class="app-layout-example" lang="ar" dir="rtl">
			<IAppLayout class="app-layout-box" skipLabel="انتقل إلى المحتوى" asideLabel="التفاصيل">
				{{
					header: () => (
						<INavbar position="sticky">
							{{
								brand: () => (
									<a href="#home">
										<svg
											viewBox="0 0 20 20"
											width="20"
											height="20"
											fill="currentColor"
											aria-hidden="true"
										>
											<path d="M10 1 19 18H14L10 10 6 18H1Z" />
										</svg>
										Acme
									</a>
								),
								actions: () => (
									<ILink variant="standalone" color="neutral" label="المساعدة" href="#help-ar" />
								),
							}}
						</INavbar>
					),
					sidebar: () => (
						<ISidebar
							id="languages"
							label="مساحة العمل"
							toggleLabel="الشريط الجانبي"
							items={ITEMS}
							current="#inbox-ar"
							drawer={false}
							collapsible={true}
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
					),
					default: () => (
						<div class="_display:grid _gap:md _padding:md">
							{SECTIONS.map((section) => (
								<section key={section.id} class="_display:grid _gap:sm">
									<h2 id={section.id} class="_font-size:lg _font-weight:semibold">
										{section.title}
									</h2>
									{FEW_LINES.map((line) => (
										<p key={line}>
											سطر عن هذا القسم، مع <a href={`#${section.id}`}>رابط إلى عنوانه</a>.
										</p>
									))}
								</section>
							))}
						</div>
					),
					aside: () => (
						<div class="_display:grid _gap:sm _padding:md">
							<h2 class="_margin:[0] _font-size:md _font-weight:semibold">التفاصيل</h2>
							<p>ما يدعم الصفحة يظهر هنا، مثل الطلب الذي اخترته.</p>
						</div>
					),
					footer: () => (
						<div class="_padding-x:md _padding-y:sm _border-width:[0] _border-top-width:thin _border-style:solid _border-color:gray-300">
							<a href="#terms-ar">الشروط</a>
						</div>
					),
				}}
			</IAppLayout>
		</div>
	);
}
