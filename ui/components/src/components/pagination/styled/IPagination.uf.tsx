import { computed, defineModel } from "@uxfront/unframework";
import {
	paginationEllipsisRecipe,
	paginationItemRecipe,
	paginationRecipe,
} from "virtual:styleframe";

import IPaginationBase from "../headless/IPaginationBase.uf.tsx";
import IPaginationButtonBase from "../headless/IPaginationButtonBase.uf.tsx";
import IPaginationLinkBase from "../headless/IPaginationLinkBase.uf.tsx";
import { fillPage, paginationRow } from "../range";
import type { PaginationProps } from "../types.ts";

/**
 * The styled Pagination: moves people through a long list a page at a time. Bind `page`, and say how
 * many `pages` there are, or whether there's a next one with `hasNext` when nobody knows.
 *
 * With an `href` like `"/orders?page={page}"`, every page is a link. Without one, it's a button that
 * changes `page` in place, and screen readers hear the new page.
 *
 * The links fill `String(href)`, since Solid's `<Show>` doesn't tell TypeScript that `href` is set
 * inside it, and the copied file has to pass a strict project's type check.
 */
export default function IPagination({
	pages,
	hasNext = false,
	href,
	siblings = 1,
	label = "Pagination",
	previousLabel = "Previous",
	nextLabel = "Next",
	pageLabel = "Page {page}",
	changedLabel = "Page {page}",
	color = "neutral",
	variant = "ghost",
	size = "md",
}: PaginationProps) {
	const page = defineModel<number>("page", { default: 1 });
	const row = computed(() => paginationRow(page.value, pages, hasNext, siblings));

	// It draws the base's items itself, each with its recipe's class. Through a slot with props for each
	// item, Solid would draw a control again on every change, and it would lose its focus.
	return (
		<IPaginationBase
			class={paginationRecipe({ size })}
			pages={pages}
			hasNext={hasNext}
			label={label}
			changedLabel={changedLabel}
			data-color={color}
			data-variant={variant}
			data-size={size}
			v-model:page={page.value}
		>
			<>
				<li data-slot="item">
					{href === undefined ? (
						<IPaginationButtonBase
							class={paginationItemRecipe({
								color,
								variant,
								size,
								disabled: row.value.atStart ? "true" : "false",
							})}
							kind="previous"
							page={row.value.page - 1}
							label={previousLabel}
							disabled={row.value.atStart}
						/>
					) : (
						<IPaginationLinkBase
							class={paginationItemRecipe({
								color,
								variant,
								size,
								disabled: row.value.atStart ? "true" : "false",
							})}
							kind="previous"
							page={row.value.page - 1}
							label={previousLabel}
							disabled={row.value.atStart}
							href={fillPage(String(href), row.value.page - 1, row.value.pages)}
						/>
					)}
				</li>
				{row.value.entries.map((entry) => (
					<li
						key={entry.key}
						data-slot="item"
						aria-hidden={entry.kind === "gap" ? "true" : undefined}
					>
						{entry.kind === "gap" ? (
							<span data-slot="ellipsis" class={paginationEllipsisRecipe({ color, size })}>
								…
							</span>
						) : (
							<>
								{href === undefined ? (
									<IPaginationButtonBase
										class={paginationItemRecipe({
											color,
											variant,
											size,
											active: entry.page === row.value.page ? "true" : "false",
										})}
										kind="page"
										page={entry.page}
										label={String(entry.page)}
										ariaLabel={fillPage(pageLabel, entry.page, row.value.pages)}
										current={entry.page === row.value.page}
									/>
								) : (
									<IPaginationLinkBase
										class={paginationItemRecipe({
											color,
											variant,
											size,
											active: entry.page === row.value.page ? "true" : "false",
										})}
										kind="page"
										page={entry.page}
										label={String(entry.page)}
										ariaLabel={fillPage(pageLabel, entry.page, row.value.pages)}
										current={entry.page === row.value.page}
										href={fillPage(String(href), entry.page, row.value.pages)}
									/>
								)}
							</>
						)}
					</li>
				))}
				<li data-slot="item">
					{href === undefined ? (
						<IPaginationButtonBase
							class={paginationItemRecipe({
								color,
								variant,
								size,
								disabled: row.value.atEnd ? "true" : "false",
							})}
							kind="next"
							page={row.value.page + 1}
							label={nextLabel}
							disabled={row.value.atEnd}
						/>
					) : (
						<IPaginationLinkBase
							class={paginationItemRecipe({
								color,
								variant,
								size,
								disabled: row.value.atEnd ? "true" : "false",
							})}
							kind="next"
							page={row.value.page + 1}
							label={nextLabel}
							disabled={row.value.atEnd}
							href={fillPage(String(href), row.value.page + 1, row.value.pages)}
						/>
					)}
				</li>
			</>
		</IPaginationBase>
	);
}
