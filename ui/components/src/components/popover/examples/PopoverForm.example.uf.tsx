import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import IPopover from "../styled/IPopover.uf.tsx";

// Room below the button, so its popover opens on its own side in a small frame too.
/**
 * A short form in a popover, which closes it through `open` once it's sent. Focus goes back to the
 * button, and the new label shows beside it.
 *
 * @category Components/Overlays/Popover
 */
export default function PopoverForm() {
	const open = ref(false);
	const name = ref("");
	const labels = ref<Array<string>>([]);

	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:sm _padding-bottom:[16rem]">
			<IButton
				popovertarget="new-label"
				ariaHaspopup="dialog"
				variant="outline"
				label="New label"
			/>
			<IPopover id="new-label" title="New label" v-model:open={open.value}>
				<form
					class="_display:flex _flex-direction:column _gap:sm"
					onSubmit={(event: SubmitEvent) => {
						event.preventDefault();
						const label = name.value.trim();
						if (label) labels.value = [...labels.value, label];
						name.value = "";
						open.value = false;
					}}
				>
					<IField id="label-name" label="Name">
						{{
							default: (control) => (
								<IInput
									id={control.id}
									ariaDescribedby={control.ariaDescribedby}
									ariaInvalid={control.ariaInvalid}
									required={control.required}
									disabled={control.disabled}
									size={control.size}
									v-model:value={name.value}
								/>
							),
						}}
					</IField>
					<IButton type="submit" color="primary" label="Create label" />
				</form>
			</IPopover>
			{labels.value.map((label) => (
				<span key={label} class="_font-size:sm _color:text-weak">
					{label}
				</span>
			))}
		</div>
	);
}
