// A harness parent, with one headless Pagination for each scenario: `buttons`, `links`, and `own`,
// which draws items of its own, one for each year.
import { ref } from "@uxfront/unframework";

import IPaginationBase from "../../../src/components/pagination/headless/IPaginationBase.uf.tsx";
import IPaginationButtonBase from "../../../src/components/pagination/headless/IPaginationButtonBase.uf.tsx";

const years = [2024, 2025, 2026];

export default function PaginationBaseCase({
	scenario = "buttons",
}: {
	scenario?: "buttons" | "links" | "own";
}) {
	const page = ref(1);
	return (
		<div>
			{scenario === "buttons" ? <IPaginationBase pages={10} v-model:page={page.value} /> : null}
			{scenario === "links" ? (
				<IPaginationBase pages={10} href="#p{page}" class="mine" v-model:page={page.value} />
			) : null}
			{scenario === "own" ? (
				<IPaginationBase label="Invoices" v-model:page={page.value}>
					{years.map((year, index) => (
						<li key={year} data-slot="item">
							<IPaginationButtonBase
								kind="page"
								page={index + 1}
								label={String(year)}
								ariaLabel={`Invoices from ${year}`}
								current={page.value === index + 1}
							/>
						</li>
					))}
				</IPaginationBase>
			) : null}
			<output>{page.value}</output>
		</div>
	);
}
