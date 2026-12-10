// A harness parent: it binds the group's `value` model to its own state, shows that state, and
// emits `change` whenever that state changes, so a spec can tell a write from no write. Its buttons
// are the parent's own changes of the state. With `form`, it renders the group in a form. With
// `invalid`, it renders an invalid group described by its hint and its error message. With
// `unbound`, the group keeps its own value. With `rest`, it passes the group attributes, a class, a
// style, an `input` listener and a ref, and emits `native` for each input the listener hears. React's
// target can't pass a `change` listener through to a component yet (UF1002), so `ui/react` tests a
// consumer's `onChange` on its build. With `slotted`, the default slot fills the legend. With
// `contract`, it renders the Open Components contract's own example, an unbound "emails" group with
// a select-all box and two options, described by its hint and named by its slot, and nothing around
// it.
import { defineEmits, ref, useTemplateRef, watch } from "@uxfront/unframework";

import ICheckboxGroup from "../../../src/components/checkbox/styled/ICheckboxGroup.uf.tsx";

export default function CheckboxGroupCase({
	initial = [],
	selectAll,
	disabled = false,
	size,
	color,
	orientation,
	form = false,
	invalid = false,
	unbound = false,
	rest = false,
	slotted = false,
	contract = false,
}: {
	initial?: Array<string>;
	selectAll?: string;
	disabled?: boolean;
	size?: "xs" | "sm" | "md" | "lg" | "xl";
	color?: "light" | "dark" | "neutral";
	orientation?: "vertical" | "horizontal";
	form?: boolean;
	invalid?: boolean;
	unbound?: boolean;
	rest?: boolean;
	slotted?: boolean;
	contract?: boolean;
}) {
	const emit = defineEmits<{ change: [value: string]; native: [event: string] }>();
	const picked = ref<Array<string>>(initial);
	const read = ref("");
	const group = useTemplateRef<HTMLFieldSetElement>();
	const emails = [
		{ value: "news", label: "Product news" },
		{ value: "tips", label: "Tips and guides" },
		{ value: "events", label: "Events near you" },
	];
	watch(
		() => picked.value,
		(value) => emit("change", value.join(",")),
	);

	return (
		<>
			{contract ? (
				<ICheckboxGroup
					name="emails"
					selectAll="All emails"
					ariaDescribedby="emails-hint"
					options={[
						{ value: "news", label: "Product news" },
						{ value: "tips", label: "Tips and guides" },
					]}
				>
					Which emails would you like?
				</ICheckboxGroup>
			) : form ? (
				<form aria-label="Sign up">
					<ICheckboxGroup
						name="emails"
						legend="Which emails would you like?"
						selectAll="All emails"
						options={emails}
						v-model:value={picked.value}
					/>
				</form>
			) : invalid ? (
				<div>
					<ICheckboxGroup
						name="emails"
						legend="Which emails would you like?"
						selectAll="All emails"
						ariaInvalid={true}
						ariaDescribedby="emails-hint emails-error"
						options={emails}
						v-model:value={picked.value}
					/>
					<p id="emails-hint">Pick at least one.</p>
					<p id="emails-error">Pick at least one email to sign up for</p>
				</div>
			) : unbound ? (
				<ICheckboxGroup name="contact" legend="How can we reach you?" options={emails} />
			) : rest ? (
				<div>
					<ICheckboxGroup
						ref={group}
						name="emails"
						legend="Which emails would you like?"
						data-test="emails"
						title="Your emails"
						class="wide"
						style="margin-top: 4px"
						onInput={(event: Event) =>
							emit("native", `input on ${(event.currentTarget as Element).localName}`)
						}
						options={emails}
						v-model:value={picked.value}
					/>
					<button type="button" onClick={() => (read.value = group.value?.localName ?? "none")}>
						Read the ref
					</button>
					<p>Ref: {read.value}</p>
				</div>
			) : slotted ? (
				<ICheckboxGroup name="emails" legend="Overridden" options={emails}>
					From the slot
				</ICheckboxGroup>
			) : (
				<div>
					<ICheckboxGroup
						name="emails"
						legend="Which emails would you like?"
						selectAll={selectAll}
						disabled={disabled}
						size={size}
						color={color}
						orientation={orientation}
						options={emails}
						v-model:value={picked.value}
					/>
					<output>{picked.value.join(",") || "none"}</output>
					<button type="button" onClick={() => (picked.value = ["events", "news"])}>
						Pick events and news
					</button>
					<button type="button" onClick={() => (picked.value = [])}>
						Pick none
					</button>
				</div>
			)}
		</>
	);
}
