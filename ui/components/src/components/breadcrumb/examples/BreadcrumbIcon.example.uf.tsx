import "virtual:styleframe.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import IBreadcrumb from "../styled/IBreadcrumb.uf.tsx";

const items = [
	{ label: "Home", href: "#home" },
	{ label: "Electronics", href: "#electronics" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Studio One", href: "#studio-one" },
];

/**
 * A house beside the word "Home", on a Link in the `item` slot. The slot takes the place of the whole link,
 * so it sets `aria-current` too.
 *
 * @category Components/Navigation/Breadcrumb
 */
export default function BreadcrumbIcon() {
	return (
		<div class="_display:flex _justify-content:center">
			<IBreadcrumb label="Breadcrumb, with an icon" items={items}>
				{{
					item: ({ item, current }) =>
						item.href === "#home" ? (
							<ILink variant="standalone" label={item.label} href={item.href}>
								{{
									leading: () => (
										<svg
											viewBox="0 0 24 24"
											fill="none"
											stroke="currentColor"
											stroke-width="2"
											stroke-linecap="round"
											stroke-linejoin="round"
										>
											<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
											<path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
										</svg>
									),
								}}
							</ILink>
						) : (
							<ILink
								variant="standalone"
								label={item.label}
								href={item.href}
								aria-current={current ? "page" : undefined}
							/>
						),
				}}
			</IBreadcrumb>
		</div>
	);
}
