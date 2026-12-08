import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IRadioGroup from "../styled/IRadioGroup.uf.tsx";

/**
 * At rest with one checked, one radio disabled, the whole group disabled, and invalid, with its
 * error message, each captioned.
 *
 * @category Components/Forms/RadioGroup
 */
export default function RadioStates() {
	const delivery = ref<string | undefined>("standard");
	const shipping = ref<string | undefined>("standard");
	const plan = ref<string | undefined>("team");
	const contact = ref<string | undefined>(undefined);
	return (
		<div class="_display:flex _flex-direction:column _gap:sm">
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<IRadioGroup
					name="states-delivery"
					legend="Delivery"
					v-model:value={delivery.value}
					options={[
						{ value: "standard", label: "Standard" },
						{ value: "express", label: "Express" },
					]}
				/>
				<figcaption class="_font-size:xs _color:text-weak">
					At rest, with one checked (try hovering, clicking or tabbing to it)
				</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<IRadioGroup
					name="states-shipping"
					legend="Shipping"
					v-model:value={shipping.value}
					options={[
						{ value: "standard", label: "Standard" },
						{ value: "pickup", label: "Collect from a store", disabled: true },
					]}
				/>
				<figcaption class="_font-size:xs _color:text-weak">One radio disabled</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<IRadioGroup
					name="states-plan"
					legend="Plan"
					disabled={true}
					v-model:value={plan.value}
					options={[
						{ value: "personal", label: "Personal" },
						{ value: "team", label: "Team" },
					]}
				/>
				<figcaption class="_font-size:xs _color:text-weak">Group disabled</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<IRadioGroup
					name="states-contact"
					legend="How should we contact you?"
					error="Choose how we should contact you"
					v-model:value={contact.value}
					options={[
						{ value: "email", label: "Email" },
						{ value: "phone", label: "Phone" },
					]}
				/>
				<figcaption class="_font-size:xs _color:text-weak">Invalid</figcaption>
			</figure>
		</div>
	);
}
