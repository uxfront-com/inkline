/**
 * What `release:upload` does with a bucket: it reads and checks everything before the first write,
 * and writes the items before the list that names them. Nothing here runs wrangler, so the tests give
 * it a bucket of their own.
 */
import { globSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

import type { Release } from "../src/releases.ts";
import { isVersion } from "../src/releases.ts";
import { isServed, itemPath, releasesPath } from "../src/routes.ts";
import { Failure } from "./wrangler.ts";

/** Where the items are built, in the folder of Inkline Pro. */
const ITEMS = "components/dist/registry";
/** The list of a framework's items, which shadcn reads from a registry and the endpoint doesn't serve. */
const INDEX = "index.json";

/** A file to write, and its path in the bucket. */
export interface Upload {
	key: string;
	file: string;
}

/** One framework's items, as built, for the version of its package. */
interface Built {
	framework: string;
	version: string;
	items: Array<Upload & { name: string }>;
}

/** A bucket to upload to. */
export interface Store {
	/** `live` or `local`, for the messages. */
	readonly name: string;
	/** The file at a path, or nothing when there's none. */
	read(key: string): Buffer | undefined;
	/** Writes every file, or throws. */
	write(uploads: Array<Upload>): void;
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
	bucket: Store,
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
			`The ${bucket.name} bucket already has ${framework} ${version}, with a different ${[...new Set(changed)].join(", ")}. An uploaded version never changes, so release a new one.`,
		);
	}
	return undefined;
}

/** Uploads what `pro` has built. `work` is a folder for the lists on their way in. */
export function upload(pro: string, bucket: Store, work: string): void {
	const frameworks = globSync("*/", { cwd: join(pro, ITEMS) }).map((folder) => basename(folder));
	if (frameworks.length === 0) {
		throw new Failure(
			`${join(pro, ITEMS)} has no items. Build them first: pnpm --filter @inkline-pro/components build`,
		);
	}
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
	console.log(`The ${bucket.name} bucket has them all.`);
}
