// A harness parent. `plain` is a shop's navigation, with links beside a group, a description and the
// current page inside a section, and a button before and after it. `wide` has eight sections that never
// fold, so its row wraps. `router` takes links that change the page with no load, and `looks` every prop
// of the look. In `nested` it's inside something that takes focus, in a Dialog. `model` binds `open`, and
// `opened` starts with it. In `later`, Less takes a section out and puts it back, and Fold changes the
// width the list folds at.
import { ref } from "@uxfront/unframework";

import IDialog from "../../../src/components/dialog/styled/IDialog.uf.tsx";
import INavigationMenu from "../../../src/components/navigation-menu/styled/INavigationMenu.uf.tsx";
import type { NavigationMenuItem } from "../../../src/components/navigation-menu/types.ts";

const products: NavigationMenuItem = {
	label: "Products",
	items: [
		{ label: "All products", href: "#products" },
		{
			label: "Sound",
			items: [
				{ label: "Headphones", href: "#headphones", description: "Over and in ear" },
				{ label: "Speakers", href: "#speakers" },
			],
		},
	],
};
const support: NavigationMenuItem = {
	label: "Support",
	items: [
		{ label: "Help center", href: "#help" },
		{ label: "Contact us", href: "#contact" },
	],
};
const pricing: NavigationMenuItem = { label: "Pricing", href: "#pricing" };
const items: Array<NavigationMenuItem> = [products, support, pricing];
const fewer: Array<NavigationMenuItem> = [products, pricing];

const wide: Array<NavigationMenuItem> = [
	"Products",
	"Solutions",
	"Resources",
	"Company",
	"Partners",
	"Developers",
	"Community",
	"Support",
].map((label) => ({
	label,
	items: [1, 2, 3, 4, 5, 6].map((n) => ({ label: `${label} ${n}`, href: `#${label}-${n}` })),
}));

export default function NavigationMenuCase({
	scenario = "plain",
}: {
	scenario?: "plain" | "wide" | "router" | "looks" | "nested" | "model" | "opened" | "later";
}) {
	const path = ref("#headphones");
	const open = ref(false);
	const opened = ref(true);
	const less = ref(false);
	const early = ref(false);
	function go(event: MouseEvent) {
		event.preventDefault();
		path.value = (event.currentTarget as HTMLAnchorElement).hash;
	}
	return (
		<div>
			<button type="button" id="before">
				Before
			</button>
			{scenario === "plain" ? <INavigationMenu items={items} current="#headphones" /> : null}
			{scenario === "wide" ? <INavigationMenu items={wide} collapse="never" /> : null}
			{scenario === "router" ? (
				<INavigationMenu items={items} current={path.value}>
					{{
						item: ({ item, current }) => (
							<a
								class="routed"
								href={item.href}
								aria-current={current ? "page" : undefined}
								onClick={go}
							>
								{item.label}
							</a>
						),
					}}
				</INavigationMenu>
			) : null}
			{scenario === "looks" ? (
				<INavigationMenu
					items={items}
					label="Shop"
					menuLabel="Sections"
					current="#pricing"
					collapse="never"
					color="light"
					variant="link"
					size="lg"
				/>
			) : null}
			{scenario === "nested" ? (
				<IDialog id="around" open={true} title="Browse">
					<div tabindex="-1">
						<INavigationMenu items={items} />
					</div>
				</IDialog>
			) : null}
			{scenario === "model" ? (
				<>
					<button type="button" id="flip" onClick={() => (open.value = !open.value)}>
						Flip
					</button>
					<INavigationMenu items={items} v-model:open={open.value} />
					<output id="state">{open.value ? "open" : "closed"}</output>
				</>
			) : null}
			{scenario === "opened" ? <INavigationMenu items={items} v-model:open={opened.value} /> : null}
			{scenario === "later" ? (
				<>
					<button type="button" id="less" onClick={() => (less.value = !less.value)}>
						Less
					</button>
					<button type="button" id="fold" onClick={() => (early.value = !early.value)}>
						Fold
					</button>
					<INavigationMenu
						items={less.value ? fewer : items}
						collapse={early.value ? "lg" : "md"}
					/>
				</>
			) : null}
			<button type="button" id="after">
				After
			</button>
		</div>
	);
}
