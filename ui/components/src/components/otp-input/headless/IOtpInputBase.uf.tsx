import {
	defineEmits,
	defineSlots,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { COMPLETE_EVENT, connectCode, disconnectCode } from "../code";
import type { OtpInputBaseProps } from "../types.ts";

// The root of an OTP Input: a `<div>` around the cells, which are only drawn, and the one control that
// holds the whole code. It cleans what people put in the control, through `code.ts`, and fires
// `complete` once for each code, after the control's value is updated. It never submits a form and never
// moves focus.
export default function IOtpInputBase({ length = 6 }: OtpInputBaseProps) {
	// People put in the code's last character. It never fires for a code the app sets, or for one that's
	// there as the script starts.
	const emit = defineEmits<{ complete: [code: string] }>();
	const slots = defineSlots<{ default?(): Element }>();
	const root = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let stopListening: AbortController | undefined;
	/** The last complete code, in an object, so the same code twice is two of them. */
	const completed = ref<{ code: string } | undefined>(undefined);

	watch(
		() => completed.value,
		(next) => {
			if (next) emit("complete", next.code);
		},
	);

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		stopListening = new AbortController();
		el.addEventListener(
			COMPLETE_EVENT,
			(event) => {
				completed.value = { code: (event as CustomEvent<string>).detail };
			},
			{ signal: stopListening.signal },
		);
		connectCode(el);
	});

	onUnmounted(() => {
		stopListening?.abort();
		if (element) disconnectCode(element);
		element = undefined;
	});

	return (
		<div ref={root} data-length={length}>
			{slots.default?.()}
		</div>
	);
}
