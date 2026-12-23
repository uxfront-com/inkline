import { onUnmounted, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IProgress from "../styled/IProgress.uf.tsx";

const TOTAL = 10;
/** The photo the second button's upload fails after. */
const FAILS_AFTER = 6;
/** How long each pretend photo takes, in milliseconds. */
const PHOTO_TIME = 600;

// Astro runs no client code, so there the upload stays at 0.
/**
 * An upload that finishes or fails. One status message, in the page from the start, says that it
 * started, that it's halfway and how it ended. The count beside the bar changes with every photo and
 * isn't announced. Trying again carries on where it stopped, so the bar never goes backwards.
 *
 * @category Components/Feedback/Progress
 */
export default function ProgressUpload() {
	const done = ref(0);
	const state = ref<"idle" | "uploading" | "failed" | "done">("idle");
	const status = ref("");
	let timer: ReturnType<typeof setInterval> | undefined;

	function upload(fails: boolean) {
		if (state.value !== "failed") done.value = 0;
		state.value = "uploading";
		status.value = `Uploading ${TOTAL - done.value} photos`;
		timer = setInterval(() => {
			if (fails && done.value === FAILS_AFTER) {
				clearInterval(timer);
				state.value = "failed";
				status.value = `Couldn't upload ${TOTAL - done.value} photos. Check your connection, then try again.`;
				return;
			}
			done.value++;
			if (done.value === TOTAL) {
				clearInterval(timer);
				state.value = "done";
				status.value = `${TOTAL} photos uploaded`;
			} else if (done.value === TOTAL / 2) {
				status.value = `${done.value} of ${TOTAL} photos uploaded`;
			}
		}, PHOTO_TIME);
	}

	onUnmounted(() => clearInterval(timer));

	return (
		<div class="_display:flex _flex-direction:column _gap:md _width:[24rem] _max-width:[100%] _font-size:sm">
			<div class="_display:flex _flex-direction:column _gap:xs">
				<div class="_display:flex _justify-content:[space-between] _gap:sm">
					<span id="upload-photos">Holiday photos</span>
					<span class="_font-variant-numeric:tabular-nums">
						{done.value} of {TOTAL} photos
					</span>
				</div>
				<IProgress
					ariaLabelledby="upload-photos"
					value={done.value}
					max={TOTAL}
					valueText={`${done.value} of ${TOTAL} photos`}
					color={state.value === "failed" ? "error" : "primary"}
				/>
				{/* Always in the page, and tall enough for the longest message, so nothing moves. */}
				<p role="status" class="_margin:0 _min-height:[3em]">
					{status.value}
				</p>
			</div>
			<div class="_display:flex _flex-wrap:wrap _gap:xs">
				<IButton
					size="sm"
					label={state.value === "failed" ? "Try again" : "Upload"}
					disabled={state.value === "uploading"}
					focusableWhenDisabled={true}
					onClick={() => upload(false)}
				/>
				<IButton
					size="sm"
					variant="outline"
					label="Upload and fail"
					disabled={state.value === "uploading" || state.value === "failed"}
					focusableWhenDisabled={true}
					onClick={() => upload(true)}
				/>
			</div>
		</div>
	);
}
