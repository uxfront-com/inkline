import {
	computed,
	defineModel,
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import IButtonBase from "../../button/headless/IButtonBase.uf.tsx";
import IDrawerBase from "../../drawer/headless/IDrawerBase.uf.tsx";
import {
	FOLLOW,
	SCREEN,
	UNFOLD,
	changedGroups,
	closeOnRail,
	connectSidebar,
	disconnectSidebar,
	focusCurrent,
	keepFocus,
	screenOf,
	showCurrent,
	sidebarProblems,
} from "../layer";
import type { SidebarScreen } from "../layer";
import { blocksOf, currentOf, holderOf, openOf } from "../state";
import type { SidebarBaseProps, SidebarGroup, SidebarLink } from "../types.ts";
import ISidebarPanelBase from "./ISidebarPanelBase.uf.tsx";

// One `<nav>` around everything, the "Menu" button too, since that's where people look for it. The panel is
// in the page, or in the Drawer once people have opened it on a small screen: one set of links, in one place
// at a time. The stylesheet decides which shows, so the server's markup is right at every width.
export default function ISidebarBase({
	id,
	label,
	items,
	current = "",
	collapsible = false,
	drawer = true,
	toggleLabel = "Sidebar",
	openLabel = "Menu",
	closeLabel = "Close",
	size = "md",
	classes = {},
}: SidebarBaseProps) {
	const collapsed = defineModel<boolean>("collapsed", { default: false });
	const expanded = defineModel<Array<string>>("expanded", { default: [] });
	const open = defineModel<boolean>("open", { default: false });
	const slots = defineSlots<{
		header?(): Element;
		footer?(): Element;
		icon?(props: { item: SidebarLink | SidebarGroup }): Element;
		action?(props: { item: SidebarLink }): Element;
		bar?(): Element;
		close?(): Element;
	}>();
	const root = useTemplateRef<HTMLElement>();
	let element: HTMLElement | undefined;
	/** The groups people closed while they held the current page. */
	const closed = ref<Array<string>>([]);
	/**
	 * Whether the panel is in the Drawer. It moves there the first time people open it on a small screen, and
	 * back once the screen is wide, so there's only ever one set of links.
	 */
	const inDrawer = ref(false);
	/** Whether the screen has room for the rail. Only the page knows, so the server says it has. */
	const wide = ref(true);
	const folded = computed(() => collapsible && collapsed.value && !inDrawer.value);
	const blocks = computed(() => blocksOf(items));
	const here = computed(() => currentOf(blocks.value, current));
	const holder = computed(() => holderOf(blocks.value, here.value));
	const opened = computed(() => openOf(holder.value, expanded.value, closed.value));

	// In one go, since a framework that batches would write each change over the one before it.
	function setGroups(changes: Array<[group: string, show: boolean]>) {
		const changed = changes.map(([group]) => group);
		const shows = changes.flatMap(([group, show]) => (show ? [group] : []));
		// On the rail there's no room for a group's links, so the sidebar opens with it.
		if (folded.value && shows.length > 0) {
			collapsed.value = false;
			if (element) closeOnRail(element);
		}
		closed.value = [
			...closed.value.filter((group) => !changed.includes(group)),
			...changed.filter((group) => !shows.includes(group)),
		];
		expanded.value = [...expanded.value.filter((group) => !changed.includes(group)), ...shows];
	}

	function setGroup(group: string, show: boolean) {
		setGroups([[group, show]]);
	}

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		const signal = connectSidebar(el);
		const screen = screenOf(el);
		wide.value = screen.wide;
		// Groups work before the script does, so the page is right and the state follows it.
		const changes = changedGroups(el, folded.value ? [] : opened.value);
		if (changes.length > 0) setGroups(changes);
		showCurrent(el);
		if (open.value) {
			if (screen.small) inDrawer.value = true;
			else open.value = false;
		}
		if (isDev) {
			for (const problem of sidebarProblems(el, label, blocks.value, collapsible)) {
				console.warn(`[ISidebar] ${problem}`, el);
			}
		}
		el.addEventListener(
			SCREEN,
			(event) => {
				const now = (event as CustomEvent<SidebarScreen>).detail;
				wide.value = now.wide;
				if (now.small || !inDrawer.value) return;
				const wasOpen = open.value;
				inDrawer.value = false;
				open.value = false;
				if (wasOpen) focusCurrent(el);
			},
			{ signal },
		);
		el.addEventListener(
			FOLLOW,
			() => {
				open.value = false;
			},
			{ signal },
		);
		el.addEventListener(UNFOLD, (event) => setGroup((event as CustomEvent<string>).detail, true), {
			signal,
		});
	});

	watch(
		() => open.value,
		(value) => {
			if (!value || !element) return;
			// There's no Drawer on a wide screen, so nothing opens.
			if (screenOf(element).small) inDrawer.value = true;
			else open.value = false;
		},
	);
	// Without a Drawer, the panel goes back to the page.
	watch(
		() => drawer,
		() => {
			inDrawer.value = false;
			open.value = false;
		},
	);
	watch(
		() => folded.value,
		(value) => {
			if (value && element) keepFocus(element);
		},
		{ flush: "post" },
	);
	// After a route only the mark moves. The group people come from stays open, unless they closed it.
	watch(
		() => current,
		(_, previous) => {
			const from = holderOf(blocks.value, currentOf(blocks.value, previous ?? ""));
			if (from && !closed.value.includes(from) && !expanded.value.includes(from)) {
				expanded.value = [...expanded.value, from];
			}
			closed.value = [];
		},
	);
	onUnmounted(() => {
		if (element) disconnectSidebar(element);
	});

	return (
		<nav
			ref={root}
			id={id}
			aria-label={label}
			data-size={size}
			data-collapsed={folded.value ? "" : undefined}
			data-drawer={drawer ? "" : undefined}
		>
			{drawer ? (
				<div data-slot="bar">
					<button
						type="button"
						data-slot="open"
						aria-label={openLabel}
						aria-haspopup="dialog"
						aria-expanded={open.value && inDrawer.value ? "true" : "false"}
						onClick={() => {
							open.value = true;
						}}
					>
						<svg
							viewBox="0 0 16 16"
							width="16"
							height="16"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
							aria-hidden="true"
						>
							<path d="M2 4h12M2 8h12M2 12h12" />
						</svg>
					</button>
					{slots.bar?.()}
				</div>
			) : null}
			{inDrawer.value ? null : (
				<ISidebarPanelBase
					id={id}
					blocks={blocks.value}
					current={here.value}
					holder={holder.value}
					opened={opened.value}
					collapsible={collapsible}
					collapsed={folded.value}
					tooltips={folded.value && wide.value}
					toggleLabel={toggleLabel}
					classes={classes}
					onFold={() => {
						collapsed.value = !collapsed.value;
					}}
					onGroup={setGroup}
				>
					{{
						header: () => <>{slots.header?.()}</>,
						footer: () => <>{slots.footer?.()}</>,
						icon: (scope) => <>{slots.icon?.({ item: scope.item })}</>,
						action: (scope) => <>{slots.action?.({ item: scope.item })}</>,
					}}
				</ISidebarPanelBase>
			)}
			{drawer ? (
				<IDrawerBase
					id={`${id}-drawer`}
					class={classes.drawer}
					title={label}
					side="start"
					size="sm"
					closeLabel={closeLabel}
					open={open.value && inDrawer.value}
					onClose={() => {
						open.value = false;
					}}
				>
					{{
						default: () => (
							<>
								{inDrawer.value ? (
									<ISidebarPanelBase
										id={id}
										blocks={blocks.value}
										current={here.value}
										holder={holder.value}
										opened={opened.value}
										collapsible={false}
										collapsed={false}
										tooltips={false}
										toggleLabel={toggleLabel}
										classes={classes}
										onGroup={setGroup}
									>
										{{
											header: () => <>{slots.header?.()}</>,
											footer: () => <>{slots.footer?.()}</>,
											icon: (scope) => <>{slots.icon?.({ item: scope.item })}</>,
											action: (scope) => <>{slots.action?.({ item: scope.item })}</>,
										}}
									</ISidebarPanelBase>
								) : null}
							</>
						),
						// The Dialog's own close button, since a slot that's filled with nothing would leave it out.
						close: () => (
							<>
								{slots.close?.() ?? (
									<IButtonBase
										data-slot="close"
										label={closeLabel}
										iconOnly={true}
										onClick={() => {
											open.value = false;
										}}
									>
										{{
											leading: () => (
												<svg
													viewBox="0 0 24 24"
													width="1em"
													height="1em"
													fill="none"
													stroke="currentColor"
													stroke-width="2"
													stroke-linecap="round"
													stroke-linejoin="round"
												>
													<path d="M18 6 6 18" />
													<path d="m6 6 12 12" />
												</svg>
											),
										}}
									</IButtonBase>
								)}
							</>
						),
					}}
				</IDrawerBase>
			) : null}
		</nav>
	);
}
