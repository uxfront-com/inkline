export interface SkeletonBaseProps {
	/** What it stands in for: lines of text, something round like an avatar, or a box like an image. */
	shape?: "text" | "circle" | "block";
	/** How many lines of text it draws, one by default. A circle and a block have none. */
	lines?: number;
}

export type SkeletonProps = SkeletonBaseProps;
