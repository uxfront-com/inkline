<script setup lang="ts">
import { computed } from "vue";

import { addCommands } from "~/lib/add-component";

/**
 * The two commands that copy a styled component into the reader's project, in
 * tabs, with Inkline's first. shadcn's takes the page's framework in its path.
 * The tabs remember the reader's pick on every page:
 *
 * ```md
 * ::add-component{name="button"}
 * ::
 * ```
 */
const props = defineProps<{
	/** The component's name in the registry, or several with a space between, like `field input`. */
	name: string;
}>();

const { current } = useFramework();

// Every docs page has a framework in its URL. Without one, the reader fills it in.
const commands = computed(() => addCommands(props.name, current.value?.value ?? "<framework>"));
</script>

<template>
	<ProseCodeGroup sync="add-component">
		<ProsePre
			v-for="{ label, code } in commands"
			:key="label"
			:filename="label"
			:code="code"
			icon="i-lucide-terminal"
			language="bash"
			><code>{{ code }}</code></ProsePre
		>
	</ProseCodeGroup>
</template>
