import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IInput from "../styled/IInput.uf.tsx";

/**
 * A password with a Show password toggle in its `actions`, which switches its `type`, so the input
 * keeps its value, and `aria-pressed`, while its label stays the same.
 *
 * @category Components/Forms/Input
 */
export default function InputPassword() {
	const password = ref("");
	const shown = ref(false);
	return (
		<div class="_display:flex _flex-direction:column _gap:2xs _max-width:[24rem]">
			<label for="password-example" class="_font-size:sm _font-weight:medium">
				Password
			</label>
			<IInput
				id="password-example"
				type={shown.value ? "text" : "password"}
				autocomplete="current-password"
				v-model:value={password.value}
			>
				{{
					actions: () => (
						<IButton
							label="Show password"
							variant="ghost"
							size="xs"
							iconOnly={true}
							ariaControls="password-example"
							ariaPressed={shown.value}
							onClick={() => (shown.value = !shown.value)}
						>
							{{
								leading: () =>
									shown.value ? (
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
											<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
											<path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
											<path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
											<path d="m2 2 20 20" />
										</svg>
									) : (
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
											<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
											<circle cx="12" cy="12" r="3" />
										</svg>
									),
							}}
						</IButton>
					),
				}}
			</IInput>
		</div>
	);
}
