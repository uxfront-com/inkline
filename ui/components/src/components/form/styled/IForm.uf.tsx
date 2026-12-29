import { defineEmits, defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { formRecipe } from "virtual:styleframe";

import IFormBase from "../headless/IFormBase.uf.tsx";
import type { FormError, FormProps } from "../types.ts";
import { summaryClass } from "./summaryClass";

/**
 * The styled Form: the headless Form with the theme's form recipe, and the Alert's on its summary. Your
 * fields and Buttons go in the default slot. After a submit, put what's wrong in `errors`, and the Form
 * lists it at the top, links each error to its control and moves focus there. `check` says when to
 * check a control again. It holds no values and no rules, so any form library works with it.
 */
export default function IForm({
	loading = false,
	status,
	summary = true,
	heading = "There's a problem",
	headingLevel = 2,
	errorLabel = "Error",
	size = "md",
}: FormProps) {
	const errors = defineModel<Array<FormError>>("errors", { default: [] });
	const emit = defineEmits<{ check: [name: string] }>();
	const slots = defineSlots<{ default?(): Element }>();

	return (
		<IFormBase
			class={formRecipe({ size })}
			data-size={size}
			v-model:errors={errors.value}
			loading={loading}
			status={status}
			summary={summary}
			heading={heading}
			headingLevel={headingLevel}
			errorLabel={errorLabel}
			classes={{ summary: summaryClass() }}
			onCheck={(name: string) => emit("check", name)}
		>
			{slots.default?.()}
		</IFormBase>
	);
}
