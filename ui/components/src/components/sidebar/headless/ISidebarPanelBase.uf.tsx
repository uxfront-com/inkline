import { defineEmits, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import ITooltipBase from "../../tooltip/headless/ITooltipBase.uf.tsx";
import type { SidebarBlock } from "../state.ts";
import type { SidebarClasses, SidebarGroup, SidebarLink } from "../types.ts";

export interface SidebarPanelBaseProps {
	id: string;
	blocks: Array<SidebarBlock>;
	current?: string;
	/** The group that holds the current page. */
	holder?: string;
	/** The ids of the open groups. */
	opened: Array<string>;
	collapsible: boolean;
	collapsed: boolean;
	/** Whether each item shows its name in a Tooltip, since the rail hides it. */
	tooltips: boolean;
	toggleLabel: string;
	classes: SidebarClasses;
}

// What's in the panel: the header, the lists and the footer. `ISidebarBase` renders it in the page or in the
// Drawer, and it isn't for using on its own.
export default function ISidebarPanelBase({
	id,
	blocks,
	current,
	holder,
	opened,
	collapsible,
	collapsed,
	tooltips,
	toggleLabel,
	classes,
}: SidebarPanelBaseProps) {
	const emit = defineEmits<{ fold: []; group: [id: string, open: boolean] }>();
	const slots = defineSlots<{
		header?(): Element;
		footer?(): Element;
		icon?(props: { item: SidebarLink | SidebarGroup }): Element;
		action?(props: { item: SidebarLink }): Element;
	}>();

	function toggled(event: Event, key: string, was: boolean) {
		const el = event.currentTarget as HTMLDetailsElement;
		// It fires for our own changes too, which change nothing here. On the rail a press never opens a group,
		// but the browser can, as find in page does.
		if (collapsed ? !el.open : el.open === was) return;
		emit("group", key, el.open);
	}

	return (
		<div data-slot="panel">
			<div data-slot="header" class={classes.header}>
				{/* First, so it's where people left it after a fold. */}
				{collapsible ? (
					<button
						type="button"
						id={`${id}-toggle`}
						data-slot="toggle"
						aria-label={toggleLabel}
						aria-expanded={collapsed ? "false" : "true"}
						onClick={() => emit("fold")}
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
							<path d="M2.5 3.5h11v9h-11zM6.5 3.5v9" />
						</svg>
					</button>
				) : null}
				{slots.header?.()}
			</div>
			<div data-slot="content" class={classes.content}>
				{blocks.map((block) => (
					<div key={block.key} data-slot="section" class={classes.section}>
						{block.heading ? (
							<p id={`${id}-${block.key}`} data-slot="heading" class={classes.heading}>
								{block.heading}
							</p>
						) : null}
						<ul
							role="list"
							data-slot="list"
							class={classes.list}
							aria-labelledby={block.heading ? `${id}-${block.key}` : undefined}
						>
							{block.rows.map((row) => (
								<li key={row.key} data-slot="item">
									{row.link ? (
										<a
											id={`${id}-${row.key}`}
											href={row.link.href}
											data-slot="link"
											class={row.key === current ? classes.itemCurrent : classes.item}
											aria-current={row.key === current ? "page" : undefined}
										>
											<span data-slot="icon" aria-hidden="true">
												{slots.icon?.({ item: row.item })}
											</span>
											<span data-slot="label">{row.label}</span>
											{row.link.badge ? (
												<span data-slot="badge" class={classes.badge}>
													<span aria-hidden={row.link.badgeLabel ? "true" : undefined}>
														{` ${row.link.badge}`}
													</span>
													{row.link.badgeLabel ? (
														<span data-slot="badge-label">{` ${row.link.badgeLabel}`}</span>
													) : null}
												</span>
											) : null}
										</a>
									) : (
										<details
											data-slot="group"
											open={opened.includes(row.key) && !collapsed}
											onToggle={(event: Event) => toggled(event, row.key, opened.includes(row.key))}
										>
											<summary
												id={`${id}-${row.key}`}
												data-slot="trigger"
												data-group={row.key}
												class={
													row.key === holder && (collapsed || !opened.includes(row.key))
														? classes.itemCurrent
														: classes.item
												}
												aria-current={row.key === holder ? "true" : undefined}
											>
												<span data-slot="icon" aria-hidden="true">
													{slots.icon?.({ item: row.item })}
												</span>
												<span data-slot="label">{row.label}</span>
												<svg
													data-slot="chevron"
													viewBox="0 0 16 16"
													width="16"
													height="16"
													fill="none"
													stroke="currentColor"
													stroke-width="1.5"
													aria-hidden="true"
												>
													<path d="m4 6 4 4 4-4" />
												</svg>
											</summary>
											<ul role="list" data-slot="sublist" class={classes.sublist}>
												{row.children.map((child) => (
													<li key={child.key} data-slot="item">
														<a
															id={`${id}-${child.key}`}
															href={child.link.href}
															data-slot="link"
															class={
																child.key === current ? classes.subitemCurrent : classes.subitem
															}
															aria-current={child.key === current ? "page" : undefined}
														>
															<span data-slot="label">{child.link.label}</span>
															{child.link.badge ? (
																<span data-slot="badge" class={classes.badge}>
																	<span aria-hidden={child.link.badgeLabel ? "true" : undefined}>
																		{` ${child.link.badge}`}
																	</span>
																	{child.link.badgeLabel ? (
																		<span data-slot="badge-label">{` ${child.link.badgeLabel}`}</span>
																	) : null}
																</span>
															) : null}
														</a>
													</li>
												))}
											</ul>
										</details>
									)}
									{row.link ? (
										<span data-slot="action" class={classes.action}>
											{slots.action?.({ item: row.link })}
										</span>
									) : null}
									{tooltips ? (
										<ITooltipBase
											class={classes.tooltip}
											trigger={`${id}-${row.key}`}
											label={row.name}
											type="label"
											placement="end"
											arrow={false}
										/>
									) : null}
								</li>
							))}
						</ul>
					</div>
				))}
			</div>
			<div data-slot="footer" class={classes.footer}>
				{slots.footer?.()}
			</div>
		</div>
	);
}
