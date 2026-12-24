import "virtual:styleframe.css";
import IBreadcrumb from "../styled/IBreadcrumb.uf.tsx";

const items = [
	{ label: "Home", href: "#home" },
	{ label: "Electronics", href: "#electronics" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Studio One", href: "#studio-one" },
];
const sizes = ["sm", "md", "lg"] as const;

/**
 * The three sizes, `sm`, `md` and `lg`. Each trail is named after its size, since every navigation on a
 * page needs a name of its own.
 *
 * @category Components/Navigation/Breadcrumb
 */
export default function BreadcrumbSizes() {
	return (
		<div class="_display:flex _justify-content:center">
			<div class="_display:flex _flex-direction:column _gap:md">
				{sizes.map((size) => (
					<IBreadcrumb key={size} size={size} label={`Breadcrumb, ${size}`} items={items} />
				))}
			</div>
		</div>
	);
}
