import { ref, watch } from "@uxfront/unframework";

import "virtual:styleframe.css";
import ISwitch from "../styled/ISwitch.uf.tsx";

/** How long the stand-in request takes, in milliseconds. */
const SAVE_DELAY = 600;

/** Stands in for the request that saves the setting. */
const save = (_darkMode: boolean) =>
	new Promise<void>((resolve) => {
		setTimeout(resolve, SAVE_DELAY);
	});

/**
 * A setting that applies as soon as it's flipped: a status says "Saving…", then "Dark mode is on".
 * If the save fails, the switch goes back, and an error message says what happened.
 *
 * @category Components/Forms/Switch
 */
export default function SwitchSaving() {
	const on = ref(false);
	const reverting = ref(false);
	const status = ref("");
	const error = ref("");

	watch(
		() => on.value,
		async (value) => {
			// Going back after a failed save is no change to save.
			if (reverting.value) {
				reverting.value = false;
				return;
			}
			error.value = "";
			status.value = "Saving…";
			try {
				await save(value);
				// A later flip has a save of its own, which reports itself.
				if (on.value === value) status.value = value ? "Dark mode is on" : "Dark mode is off";
			} catch {
				status.value = "";
				error.value = "Couldn't change dark mode. Try again.";
				reverting.value = true;
				on.value = !value;
			}
		},
	);

	return (
		<div style="display: flex; flex-direction: column; gap: var(--spacing--2xs); max-width: 20rem">
			<ISwitch
				label="Dark mode"
				ariaInvalid={error.value !== ""}
				ariaDescribedby={error.value ? "saving-dark-mode-error" : undefined}
				v-model:checked={on.value}
			/>
			{error.value && (
				<p
					id="saving-dark-mode-error"
					style="margin: 0; font-size: var(--font-size--sm); color: var(--color--error)"
				>
					{error.value}
				</p>
			)}
			<p
				role="status"
				style="margin: 0; min-height: 1.25rem; font-size: var(--font-size--sm); color: var(--color--text-weak)"
			>
				{status.value}
			</p>
		</div>
	);
}
