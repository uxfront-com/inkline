<script setup lang="ts">
// `::component-pieces`, the diagram on a component's overview page: the headless
// component plus the recipe makes the styled component. Each slot holds one
// sentence on what its piece brings.
defineProps<{
	/** The headless component's name, like `IButtonBase`. */
	headless: string;
	/** The recipe's composable, like `useButtonRecipe()`. */
	recipe: string;
	/** The styled component's name, like `IButton`. */
	styled: string;
}>();
</script>

<template>
	<div
		class="component-pieces not-prose my-5 flex flex-col items-stretch gap-3 md:flex-row"
		role="group"
		aria-label="How the pieces fit together"
	>
		<div class="flex-1 rounded-md border border-muted p-4">
			<p class="text-xs tracking-wide text-muted uppercase">Headless · the behavior</p>
			<p class="my-1.5 font-mono text-sm font-semibold text-highlighted">{{ headless }}</p>
			<div class="text-sm text-muted [&>p]:m-0"><slot name="headless" /></div>
		</div>
		<p class="self-center text-2xl leading-none text-dimmed">
			<span aria-hidden="true">+</span><span class="sr-only">plus</span>
		</p>
		<div class="flex-1 rounded-md border border-muted p-4">
			<p class="text-xs tracking-wide text-muted uppercase">Recipe · the look</p>
			<p class="my-1.5 font-mono text-sm font-semibold text-highlighted">{{ recipe }}</p>
			<div class="text-sm text-muted [&>p]:m-0"><slot name="recipe" /></div>
		</div>
		<p class="self-center text-2xl leading-none text-dimmed">
			<span aria-hidden="true">=</span><span class="sr-only">makes</span>
		</p>
		<div class="flex-1 rounded-md border-2 border-primary p-4">
			<p class="text-xs tracking-wide text-muted uppercase">Styled · both</p>
			<p class="my-1.5 font-mono text-sm font-semibold text-highlighted">{{ styled }}</p>
			<div class="text-sm text-muted [&>p]:m-0"><slot name="styled" /></div>
		</div>
	</div>
</template>
