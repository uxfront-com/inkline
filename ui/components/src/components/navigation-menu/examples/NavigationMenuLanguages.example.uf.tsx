import "virtual:styleframe.css";
import INavigationMenu from "../styled/INavigationMenu.uf.tsx";
import type { NavigationMenuItem } from "../types.ts";

const german: Array<NavigationMenuItem> = [
	{
		label: "Produkte",
		items: [
			{ label: "Alle Produkte", href: "#de/produkte" },
			{ label: "Kopfhörerverstärker", href: "#de/kopfhoererverstaerker" },
		],
	},
	{ label: "Geschäftsbedingungen", href: "#de/geschaeftsbedingungen" },
];
const arabic: Array<NavigationMenuItem> = [
	{
		label: "المنتجات",
		items: [
			{ label: "كل المنتجات", href: "#ar/products" },
			{ label: "سماعات", href: "#ar/headphones" },
		],
	},
	{ label: "الأسعار", href: "#ar/pricing" },
];

/**
 * German, whose long names wrap, and Arabic, right to left.
 *
 * @category Components/Navigation/Navigation Menu
 */
export default function NavigationMenuLanguages() {
	return (
		<div class="_display:grid _gap:md">
			<INavigationMenu lang="de" items={german} label="Hauptmenü" menuLabel="Menü" />
			<INavigationMenu
				lang="ar"
				dir="rtl"
				items={arabic}
				label="الرئيسية"
				menuLabel="القائمة"
				current="#ar/headphones"
			/>
		</div>
	);
}
