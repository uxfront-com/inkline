import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ISkeleton from "../styled/ISkeleton.uf.tsx";

// Astro runs no client code, so there it keeps loading. The text takes two lines on a phone and on a
// desktop, as many as the skeleton.
/**
 * Two lines of a skeleton that give way to two lines of text. The button below the region doesn't
 * move, and keeps its focus. One status message, outside the region, says how it's going.
 *
 * @category Components/Feedback/Skeleton
 */
export default function SkeletonSwap() {
	const loading = ref(true);

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm">
			<section
				aria-label="Your next trip"
				aria-busy={loading.value ? "true" : "false"}
				class="_display:flex _flex-direction:column _gap:2xs"
			>
				<p class="_margin:0 _font-weight:semibold">Your next trip</p>
				<p class="_margin:0">
					{loading.value ? (
						<ISkeleton lines={2} />
					) : (
						"Your train to Lisbon leaves on Friday at 9:40, from platform 4."
					)}
				</p>
			</section>
			<p role="status" class="_margin:0">
				{loading.value ? "Loading your trip" : "Trip loaded"}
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
