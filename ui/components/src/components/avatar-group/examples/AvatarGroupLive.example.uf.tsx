import { onUnmounted, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IAvatarGroup from "../styled/IAvatarGroup.uf.tsx";
import { linked } from "./people";

/** Long enough to move focus to the first face, in milliseconds. */
const LEAVE_DELAY = 3000;

// A button with nothing left to do stays in the tab order, so it doesn't lose people's focus. Astro
// runs no client code, so there nobody joins or leaves.
/**
 * People who join and leave a call. Press the last button, then move focus to the first face with
 * `Shift+Tab`: when they leave, focus goes to the face now in their place.
 *
 * @category Components/Data Display/Avatar Group
 * @requires interactivity
 */
export default function AvatarGroupLive() {
	const people = ref(linked.slice(0, 6));
	const waiting = ref(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	function join() {
		const here = new Set(people.value.map((person) => person.value));
		people.value = [
			...people.value,
			...linked.filter((person) => !here.has(person.value)).slice(0, 1),
		];
	}

	function leave() {
		people.value = people.value.slice(1);
	}

	function leaveSoon() {
		waiting.value = true;
		timer = setTimeout(() => {
			waiting.value = false;
			people.value = people.value.slice(1);
		}, LEAVE_DELAY);
	}

	onUnmounted(() => clearTimeout(timer));

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:md _padding-bottom:[9rem]">
			<div class="_display:flex _align-items:center _min-height:[2.5rem]">
				<IAvatarGroup label="In this call" people={people.value} max={4} />
			</div>
			<div class="_display:flex _flex-wrap:wrap _justify-content:center _gap:xs">
				<IButton
					label="Someone joins"
					size="sm"
					variant="outline"
					disabled={people.value.length === linked.length}
					focusableWhenDisabled={true}
					onClick={() => join()}
				/>
				<IButton
					label="The first leaves"
					size="sm"
					variant="outline"
					disabled={people.value.length === 0}
					focusableWhenDisabled={true}
					onClick={() => leave()}
				/>
				<IButton
					label="The first leaves in 3 seconds"
					size="sm"
					variant="outline"
					disabled={people.value.length === 0 || waiting.value}
					focusableWhenDisabled={true}
					onClick={() => leaveSoon()}
				/>
			</div>
		</div>
	);
}
