import { skeletonRecipe } from "virtual:styleframe";

import ISkeletonBase from "../headless/ISkeletonBase.uf.tsx";
import type { SkeletonProps } from "../types.ts";

/**
 * The styled Skeleton: the headless one with the theme's skeleton recipe. It holds the place of
 * content while it loads. A line of text is as tall as the text around it. A class sets the size of a
 * circle or a block, and a block fills its container, so it needs a height from one or the other.
 */
export default function ISkeleton({ shape = "text", lines = 1 }: SkeletonProps) {
	return (
		<ISkeletonBase
			class={skeletonRecipe({ size: "auto", rounded: shape === "circle" ? "true" : "false" })}
			shape={shape}
			lines={lines}
		/>
	);
}
