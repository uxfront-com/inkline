import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IProgress from "../styled/IProgress.uf.tsx";

// Astro runs no client code, so there the region keeps loading.
/**
 * A region that's busy, and described by its bar, until it has loaded. The status message that says
 * so sits outside the region.
 *
 * @category Components/Feedback/Progress
 */
export default function ProgressRegion() {
	const loading = ref(true);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm">
			<section
				aria-label="Sales report"
				aria-busy={loading.value ? "true" : "false"}
				aria-describedby={loading.value ? "region-progress" : undefined}
				class="_display:flex _flex-direction:column _justify-content:center _gap:xs _min-height:[6rem] _padding:md _border-width:[1px] _border-style:solid _border-color:gray-400 _border-radius:md"
			>
				{loading.value ? (
					<IProgress id="region-progress" label="Loading the sales report" value={45} />
				) : (
					<>
						<p class="_margin:0 _font-weight:semibold">128 orders this week</p>
						<p class="_margin:0 _color:text-weak">12 more than last week.</p>
					</>
				)}
			</section>
			<p role="status" class="_margin:0">
				{loading.value ? "Loading the sales report" : "Sales report loaded"}
			</p>
			<div>
				<IButton
					size="sm"
					variant="outline"
					label={loading.value ? "Finish loading" : "Load again"}
					onClick={() => (loading.value = !loading.value)}
				/>
			</div>
		</div>
	);
}
