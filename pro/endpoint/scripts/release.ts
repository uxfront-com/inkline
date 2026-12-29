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
import { globSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { parseArgs } from "node:util";

import type { Release } from "../src/releases.ts";
import { isVersion } from "../src/releases.ts";
import { isServed, itemPath, releasesPath } from "../src/routes.ts";
import type { Place } from "./wrangler.ts";
import { Failure, main, PLACE_OPTIONS, placeOf, tryWrangler, wrangler } from "./wrangler.ts";

const BUCKET = "inkline-pro";
/** The folder of Inkline Pro, which holds the built items and each framework's package. */
const PRO = resolve(import.meta.dirname, "../..");
/** Where the items are built, in the folder of Inkline Pro. */
const ITEMS = "components/dist/registry";
/** The list of a framework's items, which shadcn reads from a registry and the endpoint doesn't serve. */
const INDEX = "index.json";
/** What wrangler prints for a path that has no file. Any other error stops the upload. */
const NO_FILE = "The specified key does not exist";

/** A file to write, and its path in the bucket. */
interface Upload {
	key: string;
	file: string;
}

/** One framework's items, as built, for the version of its package. */
interface Built {
	framework: string;
	version: string;
	items: Array<Upload & { name: string }>;
}

/** The bucket, with a folder for the files on their way in and out. */
class Bucket {
	readonly place: Place;
	private readonly work: string;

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

/** The fields this reads from a manifest or an item, none of them checked. */
interface Fields {
	name?: unknown;
	version?: unknown;
}

function readFields(file: string): Fields {
	try {
		return (JSON.parse(readFileSync(file, "utf8")) ?? {}) as Fields;
	} catch (error) {
		throw new Failure(`${file} isn't JSON: ${(error as Error).message}`);
	}
}

/** The items of one framework in `pro`, and the version of its package. */
function readBuilt(pro: string, framework: string): Built {
	const manifest = join(pro, framework, "package.json");
	const { version } = readFields(manifest);
	if (typeof version !== "string" || !isVersion(version)) {
		throw new Failure(
			`${manifest} has no version like 1.2.0 or 2.0.0-beta.1, which is all \`inkline\` asks for`,
		);
	}
	const folder = join(pro, ITEMS, framework);
	const items = globSync("*.json", { cwd: folder, exclude: [INDEX] })
		.sort()
		.map((path) => {
			const file = join(folder, path);
			const name = basename(path, ".json");
			if (readFields(file).name !== name) {
				throw new Failure(`${file} isn't the item "${name}"`);
			}
			if (!isServed(framework, name)) {
				throw new Failure(`The endpoint serves no item named like ${file}`);
			}
			return { name, file, key: itemPath(framework, version, name) };
		});
	if (items.length === 0) {
		throw new Failure(`${folder} has no items`);
	}
	return { framework, version, items };
}

/**
 * The framework's list of versions with this one at its end, or nothing when the version is there
 * with the same files. It fails when the version is there with other files.
 */
function listWith(
	bucket: Bucket,
	{ framework, version, items }: Built,
	now: Date,
): Array<Release> | undefined {
	const existing = bucket.read(releasesPath(framework));
	const releases = existing ? (JSON.parse(existing.toString()) as Array<Release>) : [];
	const uploaded = releases.find((release) => release.version === version);
	if (!uploaded) {
		const names = items.map(({ name }) => name);
		return [...releases, { version, uploadedAt: now.toISOString(), items: names }];
	}
	const changed = [
		...uploaded.items.filter((name) => !items.some((item) => item.name === name)),
		...items
			.filter(({ key: path, file }) => !bucket.read(path)?.equals(readFileSync(file)))
			.map(({ name }) => name),
	];
	if (changed.length > 0) {
		throw new Failure(
			`The ${bucket.place.name} bucket already has ${framework} ${version}, with a different ${[...new Set(changed)].join(", ")}. An uploaded version never changes, so release a new one.`,
		);
	}
	return undefined;
}

function upload(pro: string, place: Place, work: string): void {
	const frameworks = globSync("*/", { cwd: join(pro, ITEMS) }).map((folder) => basename(folder));
	if (frameworks.length === 0) {
		throw new Failure(
			`${join(pro, ITEMS)} has no items. Build them first: pnpm --filter @inkline-pro/components build`,
		);
	}
	const bucket = new Bucket(place, work);
	const now = new Date();
	const built = frameworks.sort().map((framework) => readBuilt(pro, framework));
	const added = built.flatMap((framework, index) => {
		const releases = listWith(bucket, framework, now);
		if (!releases) {
			console.log(`${framework.framework} ${framework.version} is already there.`);
			return [];
		}
		const file = join(work, `releases-${index}.json`);
		writeFileSync(file, JSON.stringify(releases));
		return [{ ...framework, list: { key: releasesPath(framework.framework), file } }];
	});
	// In this order, so no list names a file that isn't there yet.
	bucket.write(added.flatMap(({ items }) => items));
	bucket.write(added.map(({ list }) => list));
	for (const { framework, version, items } of added) {
		console.log(`Uploaded ${framework} ${version}. Items: ${items.length}.`);
	}
	console.log(`The ${place.name} bucket has them all.`);
}

await main(() => {
	const { values } = parseArgs({
		options: { ...PLACE_OPTIONS, from: { type: "string", default: PRO } },
	});
	const work = mkdtempSync(join(tmpdir(), "inkline-pro-release-"));
	try {
		// wrangler runs in another folder, so it needs full paths.
		upload(resolve(values.from), placeOf(values), work);
	} finally {
		rmSync(work, { recursive: true, force: true });
	}
});
