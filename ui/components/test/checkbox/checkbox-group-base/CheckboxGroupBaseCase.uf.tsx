// A harness parent: `mount` takes props but no slots, so this fills the fieldset's `options` slot
// with native boxes, and with `slotted` its default slot with the legend. With `disabled`, it
// disables the fieldset, and with `invalid`, it marks it invalid and describes it by its error.
import ICheckboxGroupBase from "../../../src/components/checkbox/headless/ICheckboxGroupBase.uf.tsx";

export default function CheckboxGroupBaseCase({
	disabled = false,
	invalid = false,
	slotted = false,
}: {
	disabled?: boolean;
	invalid?: boolean;
	slotted?: boolean;
}) {
	return (
		<div>
			<ICheckboxGroupBase
				legend="Which emails would you like?"
				disabled={disabled}
				ariaInvalid={invalid}
				ariaDescribedby={invalid ? "emails-error" : undefined}
			>
				{{
					default: () => <>{slotted ? "Pick your emails" : "Which emails would you like?"}</>,
					options: () => (
						<>
							<label>
								<input type="checkbox" name="emails" value="news" />
								Product news
							</label>
							<label>
								<input type="checkbox" name="emails" value="tips" />
								Tips and guides
							</label>
						</>
					),
				}}
			</ICheckboxGroupBase>
			{invalid && <p id="emails-error">Pick at least one email to sign up for</p>}
		</div>
	);
}
