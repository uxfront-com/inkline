<script setup lang="ts">
/**
 * Replaces Nuxt UI's UContentSurround, the links to the previous and next pages at
 * the foot of @uxfront/layer-docs's docs page, to find those pages in the sidebar's
 * order (app/lib/navigation.ts), rather than in the order of the `surround` the
 * layer passes it, which follows the folders' numbers. It renders Nuxt UI's own with
 * them: keep it in step with how the layer uses it.
 */
import ContentSurround from "#ui/components/content/ContentSurround.vue";
import { findSurround, sortNavigation } from "~/lib/navigation";

// The layer's surround, which this replaces. Any other attribute goes on to Nuxt UI's.
defineProps<{ surround?: unknown }>();

const DOCS = "/docs";

const route = useRoute();
// The page without its framework, as the navigation lists it: `/docs/components/button`
// for `/docs/react/components/button`.
const path = [DOCS, ...[route.params.slug ?? []].flat()].join("/");

// The tree the layer builds its surround from, with each page's description, which the
// links show under their titles. Only the two pages stay in the page's data.
const { data: pages } = await useAsyncData(
	`docs-surround-${route.path}`,
	async () =>
		findSurround(sortNavigation(await queryCollectionNavigation("docs", ["description"])), path),
	{
		// The layer hydrates the links after the rest of the page, when Nuxt no longer looks in
		// the page's own data. Without this, they'd be found again from the content database in
		// the browser, and go away when it doesn't load.
		getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key] ?? nuxtApp.static.data[key],
	},
);
// A null where there's no page, which Nuxt UI's leaves a gap for, as the layer's has.
const links = computed(() =>
	pages.value?.map((page) => page && { ...page, path: docsPath(page.path.slice(DOCS.length)) }),
);
</script>

<template>
	<ContentSurround :surround="links" />
</template>
