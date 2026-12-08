<script setup lang="ts">
// `::component-pieces`, the diagram on a component's overview page: headless
// plus recipe equals styled. Each card leads with the piece and what it brings,
// and ends on the name you import, kept small. The `#headless`, `#recipe` and
// `#styled` slots hold a sentence or two each.
//
// Each card links to its piece's page, which sits beside the overview as
// `<overview>/headless`, `<overview>/recipe` and `<overview>/styled`
// (apps/docs/AGENTS.md, "Component pages").
const props = defineProps<{
	/** The headless component's name, like `IButtonBase`. */
	headless: string;
	/** The recipe's composable, like `useButtonRecipe()`. */
	recipe: string;
	/** The styled component's name, like `IButton`. */
	styled: string;
}>();

interface Piece {
	/** The slot that holds its sentence, and the last segment of its page's path. */
	key: "headless" | "recipe" | "styled";
	title: string;
	/** What the piece brings to the component. */
	brings: string;
	icon: string;
	/** The name you import. */
	name: string;
	/** The sign before the card, with the word a screen reader says for it. */
	operator?: { icon: string; label: string };
	/** The card the other two add up to. */
	result?: boolean;
}

const route = useRoute();
const overview = computed(() => route.path.replace(/\/+$/, ""));

const pieces = computed<Array<Piece>>(() => [
	{
		key: "headless",
		title: "Headless",
		brings: "Behavior",
		icon: "i-lucide-square-dashed-mouse-pointer",
		name: props.headless,
	},
	{
		key: "recipe",
		title: "Recipe",
		brings: "Look",
		icon: "i-lucide-palette",
		name: props.recipe,
		operator: { icon: "i-lucide-plus", label: "plus" },
	},
	{
		key: "styled",
		title: "Styled",
		brings: "Behavior + look",
		icon: "i-lucide-square-mouse-pointer",
		name: props.styled,
		operator: { icon: "i-lucide-equal", label: "equals" },
		result: true,
	},
]);
</script>

<template>
	<div
		class="component-pieces not-prose @container my-5"
		role="group"
		aria-label="How the pieces fit together"
	>
		<div class="flex flex-col gap-2 @2xl:flex-row @2xl:items-stretch">
			<template v-for="piece in pieces" :key="piece.key">
				<p
					v-if="piece.operator"
					class="flex size-7 shrink-0 items-center justify-center self-center rounded-full bg-elevated text-toned"
				>
					<UIcon :name="piece.operator.icon" class="size-4" aria-hidden="true" />
					<span class="sr-only">{{ piece.operator.label }}</span>
				</p>
				<UPageCard
					:to="`${overview}/${piece.key}`"
					:title="piece.title"
					:variant="piece.result ? 'subtle' : 'outline'"
					:highlight="piece.result"
					class="group flex-1 basis-0"
					:ui="{
						container: 'p-4 sm:p-4',
						leading: 'mb-3 gap-2',
						title: 'text-lg',
						description: 'text-sm text-muted',
						footer: 'mt-auto w-full pt-4',
					}"
				>
					<template #leading>
						<UIcon
							:name="piece.icon"
							class="size-5 shrink-0"
							:class="piece.result ? 'text-primary' : 'text-muted'"
						/>
						<span
							class="text-xs font-medium tracking-wide uppercase"
							:class="piece.result ? 'text-primary' : 'text-muted'"
						>
							{{ piece.brings }}
						</span>
					</template>
					<template #description>
						<div class="[&>p]:m-0 [&>p]:leading-normal"><slot :name="piece.key" /></div>
					</template>
					<template #footer>
						<div class="flex items-center justify-between gap-2 border-t border-default pt-3">
							<span class="font-mono text-xs break-all text-muted">{{ piece.name }}</span>
							<UIcon
								name="i-lucide-arrow-right"
								class="size-4 shrink-0 text-dimmed transition-colors group-hover:text-highlighted"
							/>
						</div>
					</template>
				</UPageCard>
			</template>
		</div>
	</div>
</template>
