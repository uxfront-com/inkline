/**
 * `pnpm --filter @inkline-pro/endpoint release:upload` writes the built items of each framework to the
 * local bucket or, with `--live`, the live one, under the version of that framework's package:
 *
 *     r/<framework>/<version>/<name>.json    each item
 *     r/<framework>/releases.json            each version, its upload date and its items
 *
 * Everything is read and checked before the first write, and the items go in before the list that
 * names them. A version that's in the list never changes: the same files are left as they are, so an
 * upload can run again, and a different one stops the command.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

import type { Store, Upload } from "./upload.ts";
import { upload } from "./upload.ts";
import type { Place } from "./wrangler.ts";
import { Failure, main, PLACE_OPTIONS, placeOf, tryWrangler, wrangler } from "./wrangler.ts";

const BUCKET = "inkline-pro";
/** The folder of Inkline Pro, which holds the built items and each framework's package. */
const PRO = resolve(import.meta.dirname, "../..");
/** What wrangler prints for a path that has no file. Any other error stops the upload. */
const NO_FILE = "The specified key does not exist";

/** The bucket, with a folder for the files on their way in and out. */
class Bucket implements Store {
	private readonly place: Place;
	private readonly work: string;

	get name(): string {
		return this.place.name;
	}

	constructor(place: Place, work: string) {
		this.place = place;
		this.work = work;
	}

	read(key: string): Buffer | undefined {
		const file = join(this.work, "read");
		const { status, output } = tryWrangler(
			["r2", "object", "get", `${BUCKET}/${key}`, "--file", file].concat(this.place.args),
		);
		if (status === 0) {
			return readFileSync(file);
		}
		if (output.includes(NO_FILE)) {
			return undefined;
		}
		throw new Failure(`Can't read ${key} from the ${this.place.name} bucket:\n${output.trim()}`);
	}

	write(uploads: Array<Upload>): void {
		if (uploads.length > 0) {
			const list = join(this.work, "uploads.json");
			writeFileSync(list, JSON.stringify(uploads.map(({ key, file }) => ({ key, file }))));
			wrangler(["r2", "bulk", "put", BUCKET, "--filename", list, "--force", ...this.place.args]);
		}
	}
}

await main(() => {
	const { values } = parseArgs({
		options: { ...PLACE_OPTIONS, from: { type: "string", default: PRO } },
	});
	const work = mkdtempSync(join(tmpdir(), "inkline-pro-release-"));
	try {
		// wrangler runs in another folder, so it needs full paths.
		upload(resolve(values.from), new Bucket(placeOf(values), work), work);
	} finally {
		rmSync(work, { recursive: true, force: true });
	}
});
