import "virtual:styleframe.css";
import "./BreadcrumbStates.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import IBreadcrumb from "../styled/IBreadcrumb.uf.tsx";

const items = [
	{ label: "Home", href: "#home" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Studio One", href: "#studio-one" },
];

/**
 * A step at rest, and as it looks on hover and with keyboard focus, and the current page. The state is on
 * "Headphones", which is the last step where it's the current page.
 *
 * @category Components/Navigation/Breadcrumb
 */
export default function BreadcrumbStates() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(16rem,1fr))] _gap:md _width:[100%] _max-width:[36rem] _margin-inline:[auto]">
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<IBreadcrumb label="Breadcrumb, rest" items={items} />
				<figcaption class="_font-size:xs _color:text-weak">Rest</figcaption>
			</figure>
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<IBreadcrumb label="Breadcrumb, hover" items={items}>
					{{
						item: ({ item, current }) => (
							<ILink
								class={item.href === "#headphones" ? "breadcrumb-state-hover" : undefined}
								variant="standalone"
								label={item.label}
								href={item.href}
								aria-current={current ? "page" : undefined}
							/>
						),
					}}
				</IBreadcrumb>
				<figcaption class="_font-size:xs _color:text-weak">Hover</figcaption>
			</figure>
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<IBreadcrumb label="Breadcrumb, focus" items={items}>
					{{
						item: ({ item, current }) => (
							<ILink
								class={item.href === "#headphones" ? "breadcrumb-state-focus" : undefined}
								variant="standalone"
								label={item.label}
								href={item.href}
								aria-current={current ? "page" : undefined}
							/>
						),
					}}
				</IBreadcrumb>
				<figcaption class="_font-size:xs _color:text-weak">Focus</figcaption>
			</figure>
			<figure class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:2xs _margin:[0]">
				<IBreadcrumb label="Breadcrumb, current page" items={items.slice(0, 2)} />
				<figcaption class="_font-size:xs _color:text-weak">Current page</figcaption>
			</figure>
		</div>
	);
}
