import { computed, ref, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ICheckbox from "../styled/ICheckbox.uf.tsx";

/**
 * A "Select all" box over three options. It works its state out from them: checked when all are,
 * mixed when only some are. Checking or unchecking it checks or unchecks all three.
 *
 * @category Components/Forms/Checkbox
 */
export default function CheckboxIndeterminate() {
	const email = ref(false);
	const sms = ref(false);
	const push = ref(false);
	const all = ref(false);
	const count = computed(() => [email.value, sms.value, push.value].filter(Boolean).length);

	watch(
		() => count.value,
		(value) => {
			all.value = value === 3;
		},
	);

	function selectAll(event: MouseEvent) {
		const checked = (event.currentTarget as HTMLInputElement).checked;
		email.value = checked;
		sms.value = checked;
		push.value = checked;
	}

	return (
		<div class="_display:flex _flex-direction:column _align-items:[flex-start]">
			<ICheckbox
				label="Select all"
				indeterminate={count.value > 0 && count.value < 3}
				onClick={selectAll}
				v-model:checked={all.value}
			/>
			<div class="_display:flex _flex-direction:column _align-items:[flex-start] _padding-inline-start:[1.5rem]">
				<ICheckbox label="Email" v-model:checked={email.value} />
				<ICheckbox label="Text messages" v-model:checked={sms.value} />
				<ICheckbox label="Push notifications" v-model:checked={push.value} />
			</div>
		</div>
	);
}
