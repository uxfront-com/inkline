// A harness parent: it binds the control's `checked` model to its own state, shows that state, and
// emits `change` whenever that state changes, so a spec can tell a write from no write. With
// `attributes`, it renders an unlabelled control named and described by the declared props. With
// `parent`, it renders a "Select all" button, the parent's own change of the state. With `invalid`,
// it renders an invalid switch described by its error message, beside a valid one. With `form`, it
// renders a form with a bound switch that has a `value`, and an unbound one that has none. With
// `sizes`, it renders a switch at each size.
import { defineEmits, ref, watch } from "@uxfront/unframework";

import ISwitch from "../../../src/components/switch/styled/ISwitch.uf.tsx";

export default function SwitchCase({
	initial = false,
	disabled = false,
	readonly = false,
	attributes = false,
	parent = false,
	invalid = false,
	form = false,
	sizes = false,
}: {
	initial?: boolean;
	disabled?: boolean;
	readonly?: boolean;
	attributes?: boolean;
	parent?: boolean;
	invalid?: boolean;
	form?: boolean;
	sizes?: boolean;
}) {
	const emit = defineEmits<{ change: [checked: boolean] }>();
	const checked = ref(initial);
	watch(
		() => checked.value,
		(value) => emit("change", value),
	);

	return (
		<>
			{invalid ? (
				<div>
					<ISwitch label="Price alerts" ariaInvalid={true} ariaDescribedby="alerts-error" />
					<p id="alerts-error">Couldn't turn on price alerts. Try again.</p>
					<ISwitch label="Sync" ariaInvalid={false} />
				</div>
			) : form ? (
				<form aria-label="Settings">
					<ISwitch
						label="Newsletter"
						name="newsletter"
						value="weekly"
						v-model:checked={checked.value}
					/>
					<ISwitch label="Offers" name="offers" />
				</form>
			) : sizes ? (
				<div>
					<ISwitch label="Extra small" size="xs" />
					<ISwitch label="Small" size="sm" />
					<ISwitch label="Medium" />
					<ISwitch label="Large" size="lg" />
					<ISwitch label="Extra large" size="xl" />
				</div>
			) : attributes ? (
				<div>
					<ISwitch ariaLabel="Wi-Fi" ariaDescribedby="wifi-hint" v-model:checked={checked.value} />
					<p id="wifi-hint">Joins known networks.</p>
				</div>
			) : (
				<div>
					<ISwitch
						label="Accept"
						name="wifi"
						color="dark"
						size="lg"
						disabled={disabled}
						readonly={readonly}
						v-model:checked={checked.value}
					/>
					<ISwitch label="Overridden">From the slot</ISwitch>
					<output>{checked.value ? "on" : "off"}</output>
					{parent && (
						<button type="button" onClick={() => (checked.value = !checked.value)}>
							Select all
						</button>
					)}
				</div>
			)}
		</>
	);
}
