// A harness parent for the headless trail, with no recipe. `plain` is three steps with a class of the
// page's own, `sized` sets a size and a color and collapses a step, and `slots` fills both slots, with a
// link of the page's own.
import IBreadcrumbBase from "../../../src/components/breadcrumb/headless/IBreadcrumbBase.uf.tsx";

const items = [
	{ label: "Home", href: "#home" },
	{ label: "Headphones", href: "#headphones" },
	{ label: "Studio One", href: "#studio-one" },
];

export default function BreadcrumbBaseCase({
	scenario = "plain",
}: {
	scenario?: "plain" | "sized" | "slots";
}) {
	return (
		<div>
			{scenario === "plain" ? <IBreadcrumbBase class="mine" items={items} /> : null}
			{scenario === "sized" ? (
				<IBreadcrumbBase size="lg" color="neutral" maxItems={2} items={items} />
			) : null}
			{scenario === "slots" ? (
				<IBreadcrumbBase maxItems={2} items={items}>
					{{
						item: ({ item, current }) => (
							<a class="my-link" href={item.href} aria-current={current ? "page" : undefined}>
								{item.label}
							</a>
						),
						separator: () => <b>/</b>,
					}}
				</IBreadcrumbBase>
			) : null}
		</div>
	);
}
