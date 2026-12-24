import "virtual:styleframe.css";
import IBreadcrumb from "../styled/IBreadcrumb.uf.tsx";

const items = [
	{ label: "Home", href: "#home" },
	{ label: "Electronics", href: "#electronics" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Studio One", href: "#studio-one" },
];
const colors = ["primary", "neutral"] as const;

/**
 * A `primary` trail, and a `neutral` one, whose steps take the color of the text around them.
 *
 * @category Components/Navigation/Breadcrumb
 */
export default function BreadcrumbColors() {
	return (
		<div class="_display:flex _justify-content:center">
			<div class="_display:flex _flex-direction:column _gap:md">
				{colors.map((color) => (
					<IBreadcrumb key={color} color={color} label={`Breadcrumb, ${color}`} items={items} />
				))}
			</div>
		</div>
	);
}
