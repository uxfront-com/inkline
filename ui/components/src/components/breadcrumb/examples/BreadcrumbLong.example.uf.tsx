import "virtual:styleframe.css";
import IBreadcrumb from "../styled/IBreadcrumb.uf.tsx";

const items = [
	{ label: "Home", href: "#home" },
	{ label: "Electronics", href: "#electronics" },
	{ label: "Audio", href: "#audio" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Studio One wireless headphones with noise cancelling", href: "#studio-one" },
];

/**
 * A long trail with a long name, in a box as narrow as a phone. It wraps between its steps, and the long
 * name wraps beside its separator.
 *
 * @category Components/Navigation/Breadcrumb
 */
export default function BreadcrumbLong() {
	return (
		<div class="_display:flex _justify-content:center">
			<div class="_width:[100%] _max-width:[18rem]">
				<IBreadcrumb label="Breadcrumb, wrapping" items={items} />
			</div>
		</div>
	);
}
