import { lineNumbers } from "../lines";
import type { SkeletonBaseProps } from "../types.ts";

// A `<span>`, so it can go inside a paragraph, where the text will be. It's hidden from assistive
// technologies and keeps no state: the page shows it or the content, and says what's loading.
export default function ISkeletonBase({ shape = "text", lines = 1 }: SkeletonBaseProps) {
	return (
		<span aria-hidden="true" data-shape={shape}>
			{shape === "text"
				? lineNumbers(lines).map((line) => <span key={line} data-slot="line" />)
				: null}
		</span>
	);
}
