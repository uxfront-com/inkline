// Which commands match what people typed, and in what order, with no framework and no page in it.
import { fold } from "../combobox/match";
import type { Command } from "./types.ts";

/** A short word with a typo is close to half the words there are, so it has to be typed right. */
const TYPO_MIN_LENGTH = 4;

/** Typed text without the spaces around it, or more than one between its words. */
export function tidy(text: string): string {
	return text.trim().replaceAll(/\s+/g, " ");
}

/** The words in `text`. Letters, their marks and digits make a word, in any script. */
const wordsOf = (text: string) => text.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);

/**
 * Whether a word starts with what people typed, give or take one letter: two swapped, one wrong, one
 * too many or one left out.
 */
function nearlyStarts(word: string, typed: string): boolean {
	if (typed.length < TYPO_MIN_LENGTH) {
		return false;
	}
	let at = 0;
	while (at < typed.length && typed[at] === word[at]) {
		at++;
	}
	const swapped =
		typed[at] === word[at + 1] &&
		typed[at + 1] === word[at] &&
		word.startsWith(typed.slice(at + 2), at + 2);
	const wrong = word.startsWith(typed.slice(at + 1), at + 1);
	const extra = word.startsWith(typed.slice(at + 1), at);
	const missing = word.startsWith(typed.slice(at), at + 1);
	return swapped || wrong || extra || missing;
}

/**
 * How well a command matches, the best first: `0` for its whole name, then its start, the start of
 * each word, anywhere in it, its keywords and, for `5`, a typo. `undefined` when it doesn't.
 */
export function rank(command: Command, text: string): number | undefined {
	const typed = fold(tidy(text));
	const name = fold(tidy(command.label));
	const keywords = (command.keywords ?? []).map((keyword) => fold(tidy(keyword)));
	const typedWords = wordsOf(typed);
	const nameWords = wordsOf(name);
	const allWords = [...nameWords, ...keywords.flatMap(wordsOf)];
	// Each typed word starts one of these, in any order, so "proj new" finds "New project".
	const startWords = (words: Array<string>) =>
		typedWords.length > 0 &&
		typedWords.every((part) => words.some((word) => word.startsWith(part)));

	const tests = [
		() => name === typed,
		() => name.startsWith(typed),
		() => startWords(nameWords),
		() => name.includes(typed),
		() => keywords.some((keyword) => keyword.includes(typed)) || startWords(allWords),
		() =>
			typedWords.length > 0 &&
			typedWords.every((part) =>
				allWords.some((word) => word.startsWith(part) || nearlyStarts(word, part)),
			),
	];
	const place = tests.findIndex((test) => test());
	return place === -1 ? undefined : place;
}

/** What `search` needs of a section: its rows, each with its command. */
interface Searchable {
	rows: Array<{ option: Command }>;
}

/**
 * The sections with a command that matches, the best first, each with only those, the best first too.
 * Matches as good as each other keep the order they came in. A command in two groups shows once, in
 * the group that comes first.
 */
export function search<Section extends Searchable>(
	sections: Array<Section>,
	text: string,
): Array<Section> {
	const seen = new Set<string>();
	const found: Array<{ section: Section; best: number }> = [];
	for (const section of sections) {
		const matches: Array<{ row: Section["rows"][number]; place: number }> = [];
		for (const row of section.rows) {
			const place = rank(row.option, text);
			if (place !== undefined && !seen.has(row.option.value)) {
				seen.add(row.option.value);
				matches.push({ row, place });
			}
		}
		if (matches.length === 0) {
			continue;
		}
		matches.sort((a, b) => a.place - b.place);
		// A group goes by its best command that can run, so the first of those in the list is the best of
		// them all, and it's the one `Enter` runs.
		const best = matches.find(({ row }) => !row.option.disabled)?.place ?? Infinity;
		found.push({ section: { ...section, rows: matches.map(({ row }) => row) }, best });
	}
	// Infinity less Infinity isn't a number, so groups are compared rather than subtracted.
	found.sort((a, b) => (a.best === b.best ? 0 : a.best < b.best ? -1 : 1));
	return found.map(({ section }) => section);
}
