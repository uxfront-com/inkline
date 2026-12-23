import { computed, defineSlots, provide } from "@uxfront/unframework";
import type { Element, InjectionKey, Ref } from "@uxfront/unframework";
import { accordionRecipe } from "virtual:styleframe";

import IAccordionBase from "../headless/IAccordionBase.uf.tsx";
import type { AccordionProps } from "../types.ts";

/**
 * The look the Accordion gives its sections: `AccordionLook`, written out, since Angular's output
 * keeps no type this file imports for a declaration outside the component.
 */
export const AccordionLookKey: InjectionKey<
	Ref<{
		color: "light" | "dark" | "neutral";
		variant: "solid" | "ghost";
		size: "sm" | "md" | "lg";
	}>
> = Symbol("accordion.look");

/**
 * The styled Accordion: a stack of sections that people open and close, each under a heading that's
 * always in view. Put an `IAccordionItem` in it for each section, which follows its `color`, `variant`
 * and `size`. People can open several at once, unless you give it a `name`.
 */
export default function IAccordion({
	headingLevel = 3,
	name,
	color = "neutral",
	variant = "solid",
	size = "md",
}: AccordionProps) {
	const slots = defineSlots<{ default?(): Element }>();
	const look = computed(() => ({ color, variant, size }));
	provide(AccordionLookKey, look);

	return (
		<IAccordionBase
			class={accordionRecipe({ color, variant, size })}
			data-color={color}
			data-size={size}
			headingLevel={headingLevel}
			name={name}
		>
			{{ default: () => slots.default?.() }}
		</IAccordionBase>
	);
}
