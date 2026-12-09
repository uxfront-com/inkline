import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IInput from "../styled/IInput.uf.tsx";

/**
 * A right-to-left form: an Arabic name with `dir="auto"`, which follows the direction of what people
 * type, and an email address with `dir="ltr"`, since it always runs left to right.
 *
 * @category Components/Forms/Input
 */
export default function InputLanguages() {
	const name = ref("ليلى");
	const email = ref("layla@example.com");
	return (
		<div
			dir="rtl"
			lang="ar"
			class="_display:flex _flex-direction:column _gap:sm _max-width:[24rem]"
		>
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="languages-name" class="_font-size:sm _font-weight:medium">
					الاسم
				</label>
				<IInput id="languages-name" dir="auto" autocomplete="name" v-model:value={name.value} />
			</div>
			<div class="_display:flex _flex-direction:column _gap:2xs">
				<label for="languages-email" class="_font-size:sm _font-weight:medium">
					البريد الإلكتروني
				</label>
				<IInput
					id="languages-email"
					type="email"
					dir="ltr"
					autocomplete="email"
					v-model:value={email.value}
				>
					{{
						leading: () => (
							<svg
								viewBox="0 0 24 24"
								width="1em"
								height="1em"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<rect x="2" y="4" width="20" height="16" rx="2" />
								<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
							</svg>
						),
					}}
				</IInput>
			</div>
		</div>
	);
}
