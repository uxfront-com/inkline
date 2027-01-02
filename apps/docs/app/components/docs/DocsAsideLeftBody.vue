<script setup lang="ts">
// Replaces @uxfront/layer-docs's to list the components by category
// (app/lib/navigation.ts). The header's menu (AppHeaderBody.vue) passes the same list.
import { sortNavigation } from "~/lib/navigation";

const { sidebarNavigation } = useSubNavigation();
const navigation = computed(() => sortNavigation(sidebarNavigation.value));
</script>

<template>
	<DocsSidebarNavigation :navigation />
</template>
