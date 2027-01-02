<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

import {
	embedTheme,
	inklineEmbedUrl,
	inklinePreviewOrigin,
	inklineTarget,
	readResizeMessage,
	themeMessage,
	themeOnReady,
} from "~/lib/inkline-embed";
import type { EmbedTheme } from "~/lib/inkline-embed";

/**
 * A live example, embedded from its framework's deployed preview. It shows the
 * example in the page's framework, follows the docs' colour mode and takes the
 * height of its content. The page's markdown inside it, a `::framework-switcher`
 * with the code in every framework, is its default slot, shown under the frame.
 * Nest the switcher with as many colons as the example, since remark-mdc only
 * gives `#react` and the other slots to a nested component written that way:
 *
 * ```md
 * ::inkline-example{example="button/ButtonVariants" title="Button variants"}
 * ::framework-switcher
 * #react
 * ```tsx
 * <IButton label="Solid" variant="solid" />
 * ```
 * ::
 * ::
 * ```
 */
const props = withDefaults(
	defineProps<{
		/**
		 * The example's component folder and name in Inkline, like `button/ButtonVariants`, with `pro/`
		 * before an Inkline Pro one, like `pro/data-table/DataTablePlayground`.
		 */
		example: string;
		/** What the example shows, which names the frame for screen readers, like "Button variants". */
		title: string;
		/** Shows the example's controls beside it, as a playground. */
		controls?: boolean;
		/** Shows React on Astro's page, for a component that has no working controls on Astro. */
		interactive?: boolean;
		/** The height the frame keeps until the example reports its own, in pixels, so the page jumps less. */
		height?: number;
		/**
		 * The height the frame keeps while it's narrower than 640px, until the
		 * example reports its own, in pixels. A playground's controls stack under
		 * the example there, so it's taller. It defaults to `height`.
		 */
		heightNarrow?: number;
	}>(),
	{ controls: false, interactive: false, height: 72 },
);

const { current, frameworks } = useFramework();
const colorMode = useColorMode();

const target = computed(() =>
	inklineTarget(current.value?.value, { controls: props.controls, interactive: props.interactive }),
);
// The framework the frame shows, which isn't the page's for a playground or an interactive example on Astro.
const label = computed(
	() => frameworks.value.find((option) => option.value === target.value)?.label ?? target.value,
);
// Under the frame when it shows another framework than the page's. The page's
// framework comes from its URL, so the note is in the prerendered HTML.
const note = computed(() => {
	if (target.value === current.value?.value) {
		return undefined;
	}
	return props.interactive
		? `This demo runs in ${label.value}, since the component has no working controls on Astro.`
		: `This playground shows ${label.value}, since Astro's static build renders an example with its first props only.`;
});
const theme = computed(() => embedTheme(colorMode.value));

const frame = ref<HTMLIFrameElement>();
// The framework and the colour mode are only known once mounted, so the frame
// waits for them, rather than loading the default twice.
const mounted = ref(false);
const reported = ref<number>();
// The mode in the frame's URL, and whether its page has started, which its
// first height report proves. Both start again whenever the URL changes.
const urlTheme = ref<EmbedTheme>("light");
const ready = ref(false);
const src = ref<string>();

function post(value: EmbedTheme) {
	frame.value?.contentWindow?.postMessage(themeMessage(value), inklinePreviewOrigin(target.value));
}

// A new framework loads a new page, in the mode the docs have then. A new mode
// doesn't: it goes to the page as a message, so the controls keep their values.
watch(
	[target, mounted],
	() => {
		if (!mounted.value) {
			return;
		}
		urlTheme.value = theme.value;
		ready.value = false;
		src.value = inklineEmbedUrl({
			example: props.example,
			target: target.value,
			theme: urlTheme.value,
			controls: props.controls,
		});
	},
	{ immediate: true },
);

watch(theme, (value) => {
	if (ready.value) {
		post(value);
	}
});

function onMessage(event: MessageEvent) {
	const height = readResizeMessage(event, frame.value?.contentWindow, target.value);
	if (height === undefined) {
		return;
	}
	reported.value = height;
	if (ready.value) {
		return;
	}
	ready.value = true;
	// A lazy frame that loaded after the mode changed missed the message.
	const missed = themeOnReady(urlTheme.value, theme.value);
	if (missed) {
		post(missed);
	}
}

onMounted(() => {
	window.addEventListener("message", onMessage);
	mounted.value = true;
});
onBeforeUnmount(() => window.removeEventListener("message", onMessage));

const frameHeight = computed(() => `${reported.value ?? props.height}px`);
const frameHeightNarrow = computed(
	() => `${reported.value ?? props.heightNarrow ?? props.height}px`,
);
</script>

<template>
	<div class="my-5">
		<div
			class="inkline-example not-prose overflow-hidden rounded-md border border-muted"
			:class="{ 'rounded-b-none border-b-0': $slots.default }"
		>
			<iframe
				v-if="src"
				ref="frame"
				:src="src"
				:title="`${title}, in ${label}`"
				loading="lazy"
				class="block w-full border-0"
			/>
			<div v-else class="inkline-example-frame" aria-hidden="true" />
		</div>

		<div
			v-if="$slots.default"
			class="[&>div>pre]:rounded-t-none [&>div]:my-0 [&>p]:my-0 [&>p]:border-x [&>p]:border-muted [&>p]:px-4 [&>p]:py-2"
		>
			<slot />
		</div>

		<p v-if="note" class="inkline-example-note mt-2 mb-0 text-sm text-muted">{{ note }}</p>
	</div>
</template>

<style scoped>
/* The frame's own width, not the window's, decides the example's layout. */
.inkline-example {
	container-type: inline-size;
}

/* The frame's height comes from the example's own reports, which a class can't hold. */
iframe,
.inkline-example-frame {
	height: v-bind(frameHeight);
}

/* Unframework's preview stacks a playground's controls under the example in a
   frame narrower than 640px (SIDE_BY_SIDE in its packages/visual/src/preview/frame.ts). */
@container (width < 640px) {
	iframe,
	.inkline-example-frame {
		height: v-bind(frameHeightNarrow);
	}
}
</style>
