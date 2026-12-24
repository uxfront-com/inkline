import "virtual:styleframe.css";
import IBreadcrumb from "../styled/IBreadcrumb.uf.tsx";

const items = [
	{ label: "Home", href: "#home" },
	{ label: "Electronics", href: "#electronics" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Studio One", href: "#studio-one" },
];

/**
 * A slash in the `separator` slot, in place of the chevron. Screen readers don't read it either.
 *
 * @category Components/Navigation/Breadcrumb
 */
export default function BreadcrumbSeparator() {
	return (
		<div class="_display:flex _justify-content:center">
			<IBreadcrumb label="Breadcrumb, with slashes" items={items}>
				{{ separator: () => <>/</> }}
			</IBreadcrumb>
		</div>
	);
}
