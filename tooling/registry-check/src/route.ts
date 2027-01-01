/**
 * The route a buyer's key takes: Inkline Pro's real endpoint on Cloudflare's local runtime, with a
 * stand-in for Polar and the items `pro/components` built, uploaded as a release is. `inkline` reaches
 * it through `INKLINE_PRO_URL`, and shadcn's command through the registry in `components.json`.
 */
import { randomUUID } from "node:crypto";
import { rmSync } from "node:fs";
import { join } from "node:path";

import { ENV, readJson, ROOT } from "@inkline/package-check/project";

import {
	startEndpoint,
	startPolar,
	temporaryFolder,
	writeFiles,
} from "../../../pro/endpoint/scripts/local.ts";
import type { RegistryItem } from "./command.ts";

/** Inkline Pro's folder, laid out as `release:upload` reads it. */
const PRO = join(ROOT, "pro");
/** Where it builds a framework's items. */
const ITEMS = "components/dist/registry";
/** The Pro item every app adds. */
export const ITEM = "data-table";
/** The name shadcn's command knows the endpoint by, and adds the item under. */
export const NAMESPACE = "@inkline-pro";
export const KEY_VARIABLE = "INKLINE_PRO_KEY";

export interface Route {
	/** The environment of a command that reaches the endpoint, with this key or with none. */
	env(key?: string): NodeJS.ProcessEnv;
	/** A license key whose subscription runs. */
	key(): string;
	/** A license key whose subscription ended, paid for once at a time and used while it was good. */
	endedKey(paidAt: Date): Promise<string>;
	/** The item, as the endpoint has it for the version of the framework's package. */
	item(framework: string): RegistryItem;
	/** What a project's `components.json` holds for shadcn's command to add a Pro item. */
	componentsJson(framework: string): string;
	/**
	 * Uploads one more version of a framework's item, which differs from the first in a file, and
	 * returns it.
	 */
	uploadLater(framework: string, version: string): RegistryItem;
	stop(): Promise<void>;
}

function item(framework: string): RegistryItem {
	return readJson<RegistryItem>(join(PRO, ITEMS, framework, `${ITEM}.json`));
}

function newKey(): string {
	return `INKPRO-${randomUUID()}`;
}

/** Starts the endpoint and its Polar, and uploads what `pro/components` built. */
export async function startRoute(): Promise<Route> {
	const polar = await startPolar();
	const endpoint = await startEndpoint(polar.url).catch(async (error: unknown) => {
		await polar.stop();
		throw error;
	});
	const upload = (from: string) => {
		const { status, output } = endpoint.upload(from);
		if (status !== 0) {
			throw new Error(`the upload of ${from} exited with ${status}:\n${output}`);
		}
	};
	const route: Route = {
		env: (key) => ({ ...ENV, INKLINE_PRO_URL: endpoint.url, [KEY_VARIABLE]: key }),
		key() {
			const key = newKey();
			polar.grant(key);
			return key;
		},
		async endedKey(paidAt) {
			const key = newKey();
			// Used while it was good, its answer would be kept for an hour. So only its id is kept.
			await endpoint.remember(key, polar.end(key, paidAt).id);
			return key;
		},
		item,
		componentsJson: (framework) =>
			JSON.stringify({
				// shadcn's command takes no file without these, and none of them reaches an Inkline project.
				style: "new-york",
				tailwind: { css: "", baseColor: "neutral" },
				aliases: { components: "src", utils: "src" },
				registries: {
					[NAMESPACE]: {
						url: `${endpoint.url}/r/${framework}/{name}.json`,
						headers: { Authorization: `Bearer \${${KEY_VARIABLE}}` },
					},
				},
			}),
		uploadLater(framework, version) {
			const library = `${NAMESPACE}/${framework}`;
			const first = item(framework);
			const [look, ...others] = first.files;
			if (!look) {
				throw new Error(`the item "${ITEM}" of ${framework} has no files`);
			}
			const later = {
				...first,
				dependencies: first.dependencies.map((dependency) =>
					dependency.startsWith(`${library}@`) ? `${library}@${version}` : dependency,
				),
				files: [{ ...look, content: `${look.content}\n// ${version}\n` }, ...others],
			};
			const folder = temporaryFolder();
			writeFiles(folder, {
				[`${framework}/package.json`]: JSON.stringify({ name: library, version }),
				[`${ITEMS}/${framework}/${ITEM}.json`]: JSON.stringify(later),
			});
			try {
				upload(folder);
			} finally {
				rmSync(folder, { recursive: true, force: true });
			}
			return later;
		},
		async stop() {
			await endpoint.stop();
			await polar.stop();
		},
	};
	try {
		upload(PRO);
	} catch (error) {
		await route.stop();
		throw error;
	}
	return route;
}
