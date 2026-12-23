import { computed, nextTick, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IField from "../../field/styled/IField.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import ITabs from "../styled/ITabs.uf.tsx";

const tabs = [
	{ value: "contact", label: "Contact" },
	{ value: "delivery", label: "Delivery" },
];

/**
 * One form over two panels, which keeps what people typed in both. When a field in a closed panel is
 * empty on submit, its tab opens and the field takes focus.
 *
 * @category Components/Navigation/Tabs
 */
export default function TabsForm() {
	const open = ref("contact");
	const name = ref("");
	const street = ref("");
	const checked = ref(false);
	const sent = ref("");
	const errors = computed(() => ({
		name: checked.value && !name.value ? "Enter your name" : "",
		street: checked.value && !street.value ? "Enter a street" : "",
	}));

	async function submit() {
		checked.value = true;
		sent.value = name.value && street.value ? `Sending to ${name.value}, ${street.value}.` : "";
		if (sent.value) return;
		const missing = name.value ? "order-street" : "order-name";
		open.value = name.value ? "delivery" : "contact";
		await nextTick();
		document.getElementById(missing)?.focus();
	}

	return (
		<form
			class="_display:grid _gap:md"
			novalidate
			onSubmit={(event: SubmitEvent) => {
				event.preventDefault();
				void submit();
			}}
		>
			<ITabs id="order" label="Order" tabs={tabs} v-model:value={open.value}>
				{{
					panel: (scope) =>
						scope.tab.value === "contact" ? (
							<IField id="order-name" label="Name" error={errors.value.name} required={true}>
								{{
									default: (control) => (
										<IInput
											id={control.id}
											name="name"
											autocomplete="off"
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
						) : (
							<IField id="order-street" label="Street" error={errors.value.street} required={true}>
								{{
									default: (control) => (
										<IInput
											id={control.id}
											name="street"
											autocomplete="off"
											ariaDescribedby={control.ariaDescribedby}
											ariaInvalid={control.ariaInvalid}
											required={control.required}
											disabled={control.disabled}
											size={control.size}
											v-model:value={street.value}
										/>
									),
								}}
							</IField>
						),
				}}
			</ITabs>
			<div class="_display:flex _flex-wrap:wrap _align-items:center _gap:sm">
				<IButton type="submit" color="primary" label="Place order" />
				<p class="_margin:[0]" role="status">
					{sent.value}
				</p>
			</div>
		</form>
	);
}
