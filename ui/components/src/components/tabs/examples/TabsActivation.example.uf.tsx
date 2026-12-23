import { onUnmounted, ref, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISpinner from "../../spinner/styled/ISpinner.uf.tsx";
import ITabs from "../styled/ITabs.uf.tsx";

const LOAD_TIME = 1000;
const tabs = [
	{ value: "day", label: "Today" },
	{ value: "week", label: "This week" },
	{ value: "month", label: "This month" },
];
const visits: Record<string, string> = {
	day: "128 visits",
	week: "1,024 visits",
	month: "4,096 visits",
};

/**
 * `manual`, for panels that take time to load. The arrow keys move past a tab without opening it, and
 * `Enter`, `Space` or a press opens it. Each panel loads for a second the first time it's open.
 *
 * @category Components/Navigation/Tabs
 */
export default function TabsActivation() {
	const period = ref("day");
	// Every panel has its content in the server's markup, since nothing could load one with no script.
	const loading = ref<Array<string>>([]);
	let asked = ["day"];
	let timers: Array<ReturnType<typeof setTimeout>> = [];

	watch(
		() => period.value,
		(value) => {
			if (asked.includes(value)) return;
			asked = [...asked, value];
			loading.value = [...loading.value, value];
			timers.push(
				setTimeout(() => {
					loading.value = loading.value.filter((other) => other !== value);
				}, LOAD_TIME),
			);
		},
	);
	onUnmounted(() => {
		for (const timer of timers) clearTimeout(timer);
		timers = [];
	});

	return (
		<div>
			<ITabs
				id="visits"
				label="Visits"
				tabs={tabs}
				activation="manual"
				v-model:value={period.value}
			>
				{{
					panel: (scope) =>
						loading.value.some((value) => value === scope.tab.value) ? (
							<p class="_display:flex _align-items:center _gap:xs _margin:[0]">
								<ISpinner /> Loading visits
							</p>
						) : (
							<p class="_margin:[0]">{visits[scope.tab.value]}</p>
						),
				}}
			</ITabs>
		</div>
	);
}
