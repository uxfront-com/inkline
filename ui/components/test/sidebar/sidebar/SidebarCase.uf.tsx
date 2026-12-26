// A harness parent: an app that stores what the sidebar tells it, and shows it in `#state`. Its buttons
// do what an app does without a press in the sidebar: fold it, take a route and take the Drawer away.
import { ref, watch } from "@uxfront/unframework";

import ISidebar from "../../../src/components/sidebar/styled/ISidebar.uf.tsx";
import type { SidebarProps } from "../../../src/components/sidebar/types.ts";
import { TWICE, itemsWith } from "../items";

export interface SidebarCaseProps extends Partial<
	Pick<SidebarProps, "label" | "color" | "variant" | "size" | "collapsible">
> {
	folded?: boolean;
	start?: string;
	drawer?: boolean;
	/** Links before the rest, enough to scroll. */
	extra?: number;
	/** Starts with the Drawer open. */
	opened?: boolean;
	/** Keeps the sidebar folded, whatever it asks. */
	refuses?: boolean;
	/** Gives two items one id. */
	twice?: boolean;
	/** Leaves every icon out. */
	bare?: boolean;
}

export default function SidebarCase({
	label = "Workspace",
	color = "neutral",
	variant = "solid",
	size = "md",
	collapsible = true,
	folded = false,
	start = "#sales",
	drawer = true,
	extra = 0,
	opened = false,
	refuses = false,
	twice = false,
	bare = false,
}: SidebarCaseProps) {
	const collapsed = ref(folded);
	const expanded = ref<Array<string>>([]);
	const open = ref(opened);
	const current = ref(start);
	const hasDrawer = ref(drawer);

	watch(
		() => collapsed.value,
		(value) => {
			if (refuses && !value) {
				collapsed.value = true;
			}
		},
	);

	return (
		<div class="app">
			<button
				type="button"
				id="fold"
				onClick={() => {
					collapsed.value = true;
				}}
			>
				Fold
			</button>
			<button
				type="button"
				id="go"
				onClick={() => {
					current.value = current.value === "#billing" ? "#sales" : "#billing";
				}}
			>
				Go to Billing
			</button>
			<button
				type="button"
				id="swap"
				onClick={() => {
					hasDrawer.value = !hasDrawer.value;
				}}
			>
				Swap the Drawer
			</button>
			<output id="state">{`${collapsed.value ? "folded" : "unfolded"}, groups: ${expanded.value.join(" ")}, ${open.value ? "open" : "closed"}`}</output>
			<ISidebar
				id="app"
				class="mine"
				label={label}
				items={twice ? TWICE : itemsWith(extra)}
				current={current.value}
				color={color}
				variant={variant}
				size={size}
				collapsible={collapsible}
				drawer={hasDrawer.value}
				v-model:collapsed={collapsed.value}
				v-model:expanded={expanded.value}
				v-model:open={open.value}
			>
				{{
					header: () => <b data-slot="label">Acme</b>,
					footer: () => (
						<a href="#account" id="account">
							Account
						</a>
					),
					icon: (scope) => <>{bare ? null : <i data-icon={scope.item.id}>*</i>}</>,
					action: (scope) => (
						<button type="button" aria-label={`More for ${scope.item.label}`}>
							…
						</button>
					),
					bar: () => <strong>Acme</strong>,
				}}
			</ISidebar>
		</div>
	);
}
