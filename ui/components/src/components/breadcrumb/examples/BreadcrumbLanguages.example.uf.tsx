import "virtual:styleframe.css";
import IBreadcrumb from "../styled/IBreadcrumb.uf.tsx";

const items = [
	{ label: "الرئيسية", href: "#home-ar" },
	{ label: "إلكترونيات", href: "#electronics-ar" },
	{ label: "سماعات", href: "#headphones-ar" },
	{ label: "ستوديو ون", href: "#studio-one-ar" },
];

/**
 * A trail in Arabic, right to left. The first step is on the right, and the chevrons point left by
 * themselves.
 *
 * @category Components/Navigation/Breadcrumb
 */
export default function BreadcrumbLanguages() {
	return (
		<div class="_display:flex _justify-content:center">
			<div dir="rtl" lang="ar">
				<IBreadcrumb label="مسار التنقل" items={items} />
			</div>
		</div>
	);
}
