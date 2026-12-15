/** How many equal lines the diff shows around each change. */
const CONTEXT = 2;

interface Line {
	mark: "-" | "+" | " ";
	text: string;
	/** The line's number in the project's copy, or where a new line would go. */
	number: number;
}

/**
 * The lines that differ, with a few equal ones around them: `-` for a line only `yours` has, and `+`
 * for one only `theirs` has. Each group starts with the number of its first line in `yours`.
 */
export function lineDiff(yours: string, theirs: string): Array<string> {
	const lines = compare(yours.split("\n"), theirs.split("\n"));
	const shown = new Set<number>();
	for (const [index, { mark }] of lines.entries()) {
		if (mark !== " ") {
			for (let near = index - CONTEXT; near <= index + CONTEXT; near++) {
				shown.add(near);
			}
		}
	}
	return lines.flatMap(({ mark, text, number }, index) => {
		if (!shown.has(index)) {
			return [];
		}
		// The space at a line's end can be all that differs, so only an empty line loses the one here.
		const line = text === "" ? mark.trim() : `${mark} ${text}`;
		return shown.has(index - 1) && index > 0 ? [line] : [`@@ line ${number} @@`, line];
	});
}

/** Both files' lines in one list, from their longest common subsequence. */
function compare(yours: Array<string>, theirs: Array<string>): Array<Line> {
	// `common[i][j]` is how many lines the two have in common from lines `i` and `j` on.
	const common = Array.from({ length: yours.length + 1 }, () => new Uint32Array(theirs.length + 1));
	const at = (i: number, j: number) => common[i]?.[j] ?? 0;
	for (let i = yours.length - 1; i >= 0; i--) {
		const row = common[i] ?? [];
		for (let j = theirs.length - 1; j >= 0; j--) {
			row[j] = yours[i] === theirs[j] ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1));
		}
	}
	const lines: Array<Line> = [];
	let i = 0;
	let j = 0;
	while (i < yours.length || j < theirs.length) {
		const [mine, other] = [yours[i], theirs[j]];
		const number = i + 1;
		if (mine !== undefined && mine === other) {
			lines.push({ mark: " ", text: mine, number });
			i++;
			j++;
		} else if (mine !== undefined && (other === undefined || at(i + 1, j) >= at(i, j + 1))) {
			lines.push({ mark: "-", text: mine, number });
			i++;
		} else {
			lines.push({ mark: "+", text: other ?? "", number });
			j++;
		}
	}
	return lines;
}
