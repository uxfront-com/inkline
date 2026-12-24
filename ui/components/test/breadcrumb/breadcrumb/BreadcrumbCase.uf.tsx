// A harness parent, with one trail for each scenario after a button of the page's own, for the keyboard
// path. `plain` is five steps, `collapsed` shows three of them, and `translated` does in German, small
// and `neutral`. `single` is one step. `attributes` sets everything the Breadcrumb doesn't declare,
// `separator` puts a slash between the steps, and `router` renders each step in the `item` slot, with a
// click handler that takes the click as a router does. `narrow` is a long name and a long word in a box
// as narrow as a small phone, `short` has names of one and two letters, and `rtl` goes from right to
// left, with a trail from left to right inside it, and one from right to left inside that. Their `lang`
// says the opposite, since only `dir` counts. `nan` has a `maxItems` that isn't a number, like from an empty setting. `max` sets `maxItems` on
// `plain`. A press on the page's own button makes the trail one step longer.
// `routed` reports each click the router's handler sees, and `pressed` the name of the element the
// trail's ref holds, for each press a listener on the trail hears. It listens for `pointerdown`, since
// Unframework refuses a click handler on a `<nav>` in its own source (`UF3030`).
import { computed, defineEmits, ref, useTemplateRef } from "@uxfront/unframework";

import IBreadcrumb from "../../../src/components/breadcrumb/styled/IBreadcrumb.uf.tsx";
import ILink from "../../../src/components/link/styled/ILink.uf.tsx";

export default function BreadcrumbCase({
	scenario = "plain",
	max,
}: {
	scenario?:
		| "plain"
		| "collapsed"
		| "translated"
		| "single"
		| "attributes"
		| "separator"
		| "router"
		| "narrow"
		| "short"
		| "rtl"
		| "nan";
	max?: number;
}) {
	const emit = defineEmits<{ routed: [type: string, shift: boolean]; pressed: [size: string] }>();
	const trail = useTemplateRef<HTMLElement>();
	const deeper = ref(false);
	const items = computed(() => {
		const steps = [
			{ label: "Home", href: "#home" },
			{ label: "Electronics", href: "#electronics" },
			{ label: "Audio", href: "#audio" },
			{ label: "Headphones", href: "#headphones" },
			{ label: "Studio One", href: "#studio-one" },
		];
		// A new first step behind the button, so its place can't be told by that step.
		return deeper.value
			? [...steps.slice(0, 1), { label: "Shop", href: "#shop" }, ...steps.slice(1)]
			: steps;
	});

	return (
		<div>
			<button type="button" id="before" onClick={() => (deeper.value = true)}>
				Before
			</button>
			{scenario === "plain" ? <IBreadcrumb items={items.value} maxItems={max} /> : null}
			{scenario === "collapsed" ? <IBreadcrumb items={items.value} maxItems={3} /> : null}
			{scenario === "translated" ? (
				<IBreadcrumb
					label="Brotkrümel"
					moreLabel="Weitere Seiten"
					maxItems={3}
					size="sm"
					color="neutral"
					items={items.value}
				/>
			) : null}
			{scenario === "single" ? (
				<IBreadcrumb size="lg" items={[{ label: "Home", href: "#home" }]} />
			) : null}
			{scenario === "attributes" ? (
				<>
					<h2 id="here">You are here</h2>
					<IBreadcrumb
						ref={trail}
						id="trail"
						class="page-trail"
						aria-labelledby="here"
						items={items.value}
						onPointerdown={() => emit("pressed", trail.value?.getAttribute("data-size") ?? "")}
					/>
				</>
			) : null}
			{scenario === "separator" ? (
				<IBreadcrumb maxItems={3} items={items.value}>
					{{ separator: () => <>/</> }}
				</IBreadcrumb>
			) : null}
			{scenario === "router" ? (
				<IBreadcrumb maxItems={3} items={items.value}>
					{{
						item: ({ item, current }) => (
							<ILink
								class="router-link"
								variant="standalone"
								label={item.label}
								href={item.href}
								aria-current={current ? "page" : undefined}
								onClick={(event: MouseEvent) => {
									// A router leaves a click with a modifier key to the browser, and cancels the rest.
									if (!event.shiftKey) {
										event.preventDefault();
									}
									emit("routed", event.type, event.shiftKey);
								}}
							/>
						),
					}}
				</IBreadcrumb>
			) : null}
			{scenario === "narrow" ? (
				<div class="narrow" style="width: 17rem">
					<IBreadcrumb
						items={[
							{ label: "Home", href: "#home" },
							{ label: "Electronics", href: "#electronics" },
							{ label: "Donaudampfschifffahrtselektrizitätenhauptbetriebswerk", href: "#word" },
							{
								label: "Studio One wireless headphones with noise cancelling",
								href: "#studio-one",
							},
						]}
					/>
				</div>
			) : null}
			{scenario === "short" ? (
				<IBreadcrumb
					size="sm"
					maxItems={3}
					items={[
						{ label: "A", href: "#a" },
						{ label: "B", href: "#b" },
						{ label: "UI", href: "#ui" },
						{ label: "I", href: "#i" },
					]}
				/>
			) : null}
			{scenario === "nan" ? <IBreadcrumb items={items.value} maxItems={Number.NaN} /> : null}
			{scenario === "rtl" ? (
				<div dir="rtl">
					<IBreadcrumb items={items.value} />
					<div dir="ltr" lang="ar">
						<IBreadcrumb label="Left to right" items={items.value} />
						<div dir="rtl" lang="en">
							<IBreadcrumb label="Right to left again" items={items.value} />
						</div>
					</div>
				</div>
			) : null}
		</div>
	);
}
