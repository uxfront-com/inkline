import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { FieldGroupBaseProps } from "../types.ts";

// No screen reader says anything for a group with no name, so it only gets the role with one.
export default function IFieldGroupBase({
	id,
	label,
	ariaLabelledby,
	ariaDescribedby,
}: FieldGroupBaseProps) {
	const slots = defineSlots<{ default?(): Element }>();

	return (
		<div
			id={id}
			role={label || ariaLabelledby ? "group" : undefined}
			aria-label={ariaLabelledby ? undefined : label || undefined}
			aria-labelledby={ariaLabelledby || undefined}
			aria-describedby={ariaDescribedby || undefined}
		>
			{slots.default?.()}
		</div>
	);
}
