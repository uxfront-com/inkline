import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IToggleGroup from "../styled/IToggleGroup.uf.tsx";

const ranges = [
	{ value: "day", label: "Day" },
	{ value: "week", label: "Week" },
	{ value: "month", label: "Month" },
];
const comparisons = [
	{ value: "previous", label: "Previous period" },
	{ value: "year", label: "Last year" },
];

/**
 * Two groups in a form, which sends what's on under each one's `name`. One starts on Week and one with
 * nothing on, and Reset puts both back. The line under them shows the values the app holds.
 *
 * @category Components/Forms/Toggle Group
 */
export default function ToggleGroupForm() {
	const range = ref("week");
	const comparison = ref("");
	const sent = ref("");
	return (
		<form
			class="_display:flex _flex-direction:column _align-items:[flex-start] _gap:md"
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				const data = new FormData(event.currentTarget as HTMLFormElement);
				sent.value = [...data.entries()]
					.map(([name, value]) => `${name}=${value as string}`)
					.join(", ");
			}}
			onReset={() => {
				sent.value = "";
			}}
		>
			<IToggleGroup label="Range" name="range" options={ranges} v-model:value={range.value} />
			<IToggleGroup
				label="Compare with"
				name="compare"
				options={comparisons}
				v-model:value={comparison.value}
			/>
			<output class="_font-size:sm">
				Range: {range.value}. Compare with: {comparison.value || "nothing"}.
			</output>
			<div class="_display:flex _gap:xs">
				<IButton type="submit" color="primary" label="Show report" />
				<IButton type="reset" variant="outline" label="Reset" />
			</div>
			<p class="_margin:0 _font-size:sm" role="status">
				{sent.value ? `Sent: ${sent.value}` : ""}
			</p>
		</form>
	);
}
