import "virtual:styleframe.css";
import IBreadcrumb from "../styled/IBreadcrumb.uf.tsx";

const items = [
	{ label: "Home", href: "#home" },
	{ label: "Electronics", href: "#electronics" },
	{ label: "Audio", href: "#audio" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Over-ear", href: "#over-ear" },
	{ label: "Wireless", href: "#wireless" },
	{ label: "Studio One", href: "#studio-one" },
];

/**
 * Seven steps with `maxItems` at 3, so the four in the middle are behind the "…" button, which opens
 * them in place.
 *
 * @category Components/Navigation/Breadcrumb
 */
export default function BreadcrumbCollapsed() {
	return (
		<div class="_display:flex _justify-content:center">
			<IBreadcrumb label="Breadcrumb, collapsed" maxItems={3} items={items} />
		</div>
	);
}
