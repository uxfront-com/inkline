import { onUnmounted, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ISkeleton from "../styled/ISkeleton.uf.tsx";

/** How long trying again takes, in milliseconds. */
const RETRY_TIME = 1500;

const LABELS = {
	waiting: "Let it fail",
	failed: "Try again",
	retrying: "Try again",
	loaded: "Start again",
};
const MESSAGES = {
	waiting: "Loading your messages",
	failed: "Couldn't load your messages. Check your connection, then try again.",
	retrying: "Loading your messages",
	loaded: "Messages loaded",
};

// Astro runs no client code, so there it keeps loading.
/**
 * A load that fails, then works when it's tried again. The message takes the skeleton's place, and
 * the button sits outside the region, so it keeps its focus through all of it.
 *
 * @category Components/Feedback/Skeleton
 */
export default function SkeletonFailure() {
	const state = ref<"waiting" | "failed" | "retrying" | "loaded">("waiting");
	let timer: ReturnType<typeof setTimeout> | undefined;

	function press() {
		if (state.value === "failed") {
			state.value = "retrying";
			timer = setTimeout(() => {
				state.value = "loaded";
			}, RETRY_TIME);
			return;
		}
		state.value = state.value === "waiting" ? "failed" : "waiting";
	}

	onUnmounted(() => clearTimeout(timer));

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm">
			<div class="_display:flex _align-items:center _justify-content:[space-between] _gap:sm">
				<p class="_margin:0 _font-weight:semibold">Messages</p>
				<IButton
					size="sm"
					variant="outline"
					label={LABELS[state.value]}
					disabled={state.value === "retrying"}
					focusableWhenDisabled={true}
					onClick={press}
				/>
			</div>
			{/* As tall as the message and the region together, so the page below stays put. */}
			<div class="_display:flex _flex-direction:column _gap:sm _min-height:[6em]">
				<p role="status" class="_margin:0">
					{MESSAGES[state.value]}
				</p>
				{state.value === "failed" ? null : (
					<section aria-label="Messages" aria-busy={state.value === "loaded" ? "false" : "true"}>
						{state.value === "loaded" ? (
							<>
								<p class="_margin:0">Grace: The build is green again.</p>
								<p class="_margin:0">Ada: Lunch at noon?</p>
							</>
						) : (
							<ISkeleton lines={2} />
						)}
					</section>
				)}
			</div>
		</div>
	);
}
