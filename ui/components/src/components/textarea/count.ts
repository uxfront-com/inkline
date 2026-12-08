/**
 * How many characters a textarea's text has left before its limit, negative over it. It counts code
 * points rather than UTF-16 code units, which is how many databases count a length limit, like
 * PostgreSQL's `varchar(n)`, so an emoji made of several, like a family, counts as several.
 */
export function remaining(value: string, limit: number): number {
	return limit - [...value].length;
}

/** The count's text, for a number of characters left, which is negative over the limit. */
export function countText(left: number): string {
	const count = Math.abs(left);
	const characters = count === 1 ? "character" : "characters";
	return left < 0 ? `${count} ${characters} too many` : `${count} ${characters} left`;
}
