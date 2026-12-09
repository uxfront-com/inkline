import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IInput from "../styled/IInput.uf.tsx";

/**
 * At rest, disabled, read-only, and invalid, its error message linked through `ariaDescribedby`,
 * each labelled and captioned.
 *
 * @category Components/Forms/Input
 */
export default function InputStates() {
	const name = ref("Ada Lovelace");
	const username = ref("ada");
	const account = ref("ACME-4821");
	const email = ref("ada@");
	return (
		<div class="_display:flex _flex-direction:column _gap:sm _max-width:[24rem]">
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<label for="states-name" class="_font-size:sm _font-weight:medium">
					Full name
				</label>
				<IInput id="states-name" autocomplete="off" v-model:value={name.value} />
				<figcaption class="_font-size:xs _color:text-weak">
					At rest (try hovering, clicking or tabbing to it)
				</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<label for="states-username" class="_font-size:sm _font-weight:medium">
					Username
				</label>
				<IInput id="states-username" disabled={true} v-model:value={username.value} />
				<figcaption class="_font-size:xs _color:text-weak">Disabled</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<label for="states-account" class="_font-size:sm _font-weight:medium">
					Account ID
				</label>
				<IInput id="states-account" readonly={true} v-model:value={account.value} />
				<figcaption class="_font-size:xs _color:text-weak">Read-only</figcaption>
			</figure>
			<figure class="_margin:0 _display:flex _flex-direction:column _gap:2xs">
				<label for="states-email" class="_font-size:sm _font-weight:medium">
					Email address
				</label>
				<IInput
					id="states-email"
					type="email"
					autocomplete="off"
					ariaInvalid={true}
					ariaDescribedby="states-email-error"
					v-model:value={email.value}
				/>
				<p
					id="states-email-error"
					class="_margin:0 _font-size:sm _color:error _dark:color:error-300"
				>
					Enter an email address in the correct format, like name@example.com
				</p>
				<figcaption class="_font-size:xs _color:text-weak">Invalid</figcaption>
			</figure>
		</div>
	);
}
