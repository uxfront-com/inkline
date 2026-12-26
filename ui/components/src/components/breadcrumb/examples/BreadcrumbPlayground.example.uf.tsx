import "virtual:styleframe.css";
import IBreadcrumb from "../styled/IBreadcrumb.uf.tsx";

const items = [
	{ label: "Home", href: "#home" },
	{ label: "Electronics", href: "#electronics" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Studio One", href: "#studio-one" },
];

/**
 * A trail of four steps, from the home page down to the current page, with every other prop left to its
 * default.
 *
 * @category Components/Navigation/Breadcrumb
 */
export default function BreadcrumbPlayground() {
	return (
		<div class="_display:flex _justify-content:center">
			<IBreadcrumb items={items} />
		</div>
	);
}
