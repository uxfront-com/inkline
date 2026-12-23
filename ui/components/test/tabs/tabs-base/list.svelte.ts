// The types of `$state`.
import type {} from "svelte";

import type { TabItem } from "../../../src/components/tabs/types.ts";

/** A list an app keeps in Svelte's `$state`, which follows a change made in place. */
export function svelteList(tabs: Array<TabItem>): Array<TabItem> {
	const list = $state(tabs);
	return list;
}
