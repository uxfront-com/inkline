/**
 * An npm registry that serves the packed packages of the workspace, for as long as the check runs.
 * npm holds only placeholders of them until the first release, and an item pins the versions the
 * next one publishes, like `@inkline/vue@0.3.0`. So each app takes the `@inkline` scope from here, and
 * installs those versions as it will from npm. Inkline Pro's packages come from here the same way, and
 * nobody needs an account for them, so it refuses a request with credentials.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Server } from "node:http";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { basename, join } from "node:path";

import { ROOT } from "@inkline/package-check/project";

import { run } from "./run.ts";

/** A package, as `pnpm pack` writes it, and the manifest inside. */
export interface PackedPackage {
	tarball: string;
	manifest: { name: string; version: string };
}

/** Packs a package of the workspace into a folder, as `changeset publish` does. */
export async function pack(path: string, destination: string): Promise<PackedPackage> {
	const args = ["pack", "--json", "--pack-destination", destination];
	const output = await run("pnpm", args, join(ROOT, path));
	const { filename } = JSON.parse(output) as { filename: string };
	const tarball = join(destination, basename(filename));
	const manifest = await run("tar", ["-xzOf", tarball, "package/package.json"], destination);
	return { tarball, manifest: JSON.parse(manifest) as PackedPackage["manifest"] };
}

/** Serves the packages on a free port, and returns the registry's URL and its server. */
export async function startRegistry(
	packages: Array<PackedPackage>,
): Promise<{ url: string; server: Server }> {
	const server = createServer((request, response) => {
		if (request.headers.authorization !== undefined) {
			response.writeHead(400).end("a public package needs no credentials");
			return;
		}
		const path = decodeURIComponent(request.url ?? "/").slice(1);
		const requested = packages.find(
			({ tarball, manifest }) => path === manifest.name || path === basename(tarball),
		);
		if (!requested) {
			response.writeHead(404).end();
			return;
		}
		const { tarball, manifest } = requested;
		const content = readFileSync(tarball);
		if (path === basename(tarball)) {
			response.writeHead(200, { "content-type": "application/octet-stream" }).end(content);
			return;
		}
		const integrity = `sha512-${createHash("sha512").update(content).digest("base64")}`;
		response.writeHead(200, { "content-type": "application/json" }).end(
			JSON.stringify({
				name: manifest.name,
				"dist-tags": { latest: manifest.version },
				versions: {
					[manifest.version]: {
						...manifest,
						dist: { tarball: `http://${request.headers.host}/${basename(tarball)}`, integrity },
					},
				},
			}),
		);
	});
	return { url: await listen(server), server };
}

/** Starts a server on a free local port, and returns its URL. */
export async function listen(server: Server): Promise<string> {
	await new Promise<void>((resolve) => {
		server.listen(0, "127.0.0.1", resolve);
	});
	return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}
