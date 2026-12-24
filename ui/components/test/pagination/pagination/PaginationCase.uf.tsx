// A harness parent, with one Pagination for each scenario, its page in an `<output>` and buttons that
// change the page from outside, as a filter does. `buttons` changes in place and carries attributes of
// the page's own, `middle` starts on page 5, and `links` and `links-last` have addresses. `router`
// answers a click on a link after `delay` milliseconds, `unknown` has 6 pages and doesn't say so,
// `unbound` keeps its own page, and `words` has every word replaced. `steady` has 20 pages in one
// `size`, `narrow` sits in a 320px page, `looks` shows each color and variant, and `bad` takes numbers
// that make no sense.
import { defineEmits, onMounted, ref, useTemplateRef } from "@uxfront/unframework";

import IPagination from "../../../src/components/pagination/styled/IPagination.uf.tsx";

const variants = ["solid", "outline", "soft", "subtle", "ghost", "link"] as const;

export default function PaginationCase({
	scenario = "buttons",
	delay = 0,
	size = "md",
	start = 1,
}: {
	scenario?:
		| "buttons"
		| "middle"
		| "links"
		| "links-last"
		| "router"
		| "unknown"
		| "unbound"
		| "words"
		| "silent"
		| "steady"
		| "narrow"
		| "looks"
		| "bad";
	delay?: number;
	size?: "sm" | "md" | "lg";
	start?: number;
}) {
	const emit = defineEmits<{
		heard: [page: string];
		routed: [href: string];
		focused: [id: string];
	}>();
	const page = ref(start);
	const five = ref(5);
	const ten = ref(10);
	const two = ref(2);
	const pages = ref(10);
	const nav = useTemplateRef<HTMLElement>();
	const routed = useTemplateRef<HTMLElement>();
	const past = ref(12);
	const before = ref(-3);
	const part = ref(2.9);
	const loading = ref(1);
	const endless = ref(4);
	const none = ref(Number.NaN);

	onMounted(() => {
		const el = nav.value;
		el?.addEventListener("click", (event) => {
			const control = (event.target as Element).closest("[data-page]");
			emit("heard", control?.getAttribute("data-kind") ?? "");
		});
		el?.addEventListener("focusin", () => emit("focused", el.id));

		routed.value?.addEventListener("click", (event) => {
			const link = (event.target as Element).closest("a[href]");
			// A router leaves a click with a modifier key to the browser.
			if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
				return;
			}
			event.preventDefault();
			emit("routed", link.getAttribute("href") ?? "");
			const target = Number(link.getAttribute("data-page"));
			if (delay === 0) {
				page.value = target;
			} else {
				setTimeout(() => {
					page.value = target;
				}, delay);
			}
		});
	});

	return (
		<div>
			<button type="button" id="before">
				Before
			</button>
			{scenario === "buttons" ? (
				<IPagination
					ref={nav}
					pages={pages.value}
					label="Orders"
					id="orders"
					class="mine"
					data-list="orders"
					v-model:page={page.value}
				/>
			) : null}
			{scenario === "middle" ? <IPagination pages={10} v-model:page={five.value} /> : null}
			{scenario === "links" ? (
				<IPagination pages={10} href="#orders-{page}" v-model:page={page.value} />
			) : null}
			{scenario === "links-last" ? (
				<IPagination pages={10} href="#orders-{page}" v-model:page={ten.value} />
			) : null}
			{scenario === "router" ? (
				<IPagination ref={routed} pages={10} href="#orders-{page}" v-model:page={page.value} />
			) : null}
			{scenario === "unknown" ? (
				<IPagination hasNext={page.value < 6} v-model:page={page.value} />
			) : null}
			{scenario === "unbound" ? <IPagination pages={3} /> : null}
			{scenario === "words" ? (
				<div dir="rtl" lang="ar">
					<IPagination
						pages={10}
						label="صفحات الطلبات"
						previousLabel="السابق"
						nextLabel="التالي"
						pageLabel="الصفحة {page}"
						changedLabel="الصفحة {page} من {pages}، {page}"
						v-model:page={two.value}
					/>
				</div>
			) : null}
			{scenario === "silent" ? (
				<IPagination pages={10} changedLabel="" v-model:page={page.value} />
			) : null}
			{scenario === "steady" ? (
				<IPagination pages={20} size={size} v-model:page={page.value} />
			) : null}
			{scenario === "narrow" ? (
				<div style="width: 320px">
					<IPagination pages={100} v-model:page={five.value} />
				</div>
			) : null}
			{scenario === "looks" ? (
				<>
					{variants.map((variant) => (
						<div key={variant}>
							<IPagination
								v-model:page={two.value}
								pages={3}
								variant={variant}
								label={`Neutral ${variant}`}
							/>
							<div style="background: white">
								<IPagination
									v-model:page={two.value}
									pages={3}
									color="light"
									variant={variant}
									label={`Light ${variant}`}
								/>
							</div>
							<div style="background: #18181b">
								<IPagination
									v-model:page={two.value}
									pages={3}
									color="dark"
									variant={variant}
									label={`Dark ${variant}`}
								/>
							</div>
						</div>
					))}
				</>
			) : null}
			{scenario === "bad" ? (
				<>
					<IPagination v-model:page={past.value} pages={10} label="Past the end" />
					<IPagination v-model:page={before.value} pages={10} label="Before the start" />
					<IPagination v-model:page={part.value} pages={3.9} label="Not whole" />
					<IPagination v-model:page={loading.value} pages={0} label="Still loading" />
					<IPagination
						v-model:page={endless.value}
						pages={Number.POSITIVE_INFINITY}
						label="Divided by 0"
					/>
					<IPagination v-model:page={none.value} pages={3} label="Not a number" />
					<IPagination v-model:page={five.value} pages={9} siblings={-2} label="No siblings" />
					<IPagination
						v-model:page={five.value}
						pages={9}
						siblings={0.8}
						label="Part of a sibling"
					/>
				</>
			) : null}
			<button
				type="button"
				id="reset"
				onClick={() => {
					page.value = 1;
				}}
			>
				Reset
			</button>
			<button
				type="button"
				id="filter"
				onClick={() => {
					page.value = 3;
				}}
			>
				Filter
			</button>
			<button
				type="button"
				id="shorter"
				onClick={() => {
					pages.value = 3;
				}}
			>
				Shorter
			</button>
			<output>{page.value}</output>
		</div>
	);
}
