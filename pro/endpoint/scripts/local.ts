/**
 * The endpoint on Cloudflare's local runtime, with a bucket of its own in a temporary folder and a
 * stand-in for Polar. The tests use it as Alex and a command do: through `release:upload` and HTTP.
 */
import { spawn, spawnSync } from "node:child_process";
import { globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import type { IncomingMessage } from "node:http";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const ENDPOINT = resolve(import.meta.dirname, "..");
const WRANGLER = join(ENDPOINT, "node_modules/wrangler/bin/wrangler.js");
const START_TIMEOUT = 60_000;

/** The settings the endpoint and the stand-in share. None is a real id. */
const TOKEN = "polar_oat_stand_in";
const ORGANIZATION = "00000000-0000-4000-8000-000000000001";
/** The benefit whose keys open Inkline Pro at the stand-in. */
export const BENEFIT = "00000000-0000-4000-8000-000000000002";
/** A renewal's benefit, which opens it too. */
export const RENEWAL_BENEFIT = "00000000-0000-4000-8000-000000000003";

export interface Result {
	status: number | null;
	/** What it printed, to both streams. */
	output: string;
}

/** What the stand-in knows of a key that's good. */
export interface PolarKey {
	benefit_id: string;
	created_at: string;
	expires_at: string | null;
}

/** Polar's answer: a key that's good, or an error. */
type PolarAnswer =
	| (PolarKey & { key: string; status: "granted" })
	| { error: string; detail: string };

export interface Polar {
	url: string;
	/** The keys that are good. Polar answers 404 for any other, and for one past its end date. */
	keys: Map<string, PolarKey>;
	/** A status to answer every request with, for an outage. */
	fails: number | undefined;
	/** Each key it was asked about, in order. */
	asked: Array<string>;
	stop(): Promise<void>;
}

export interface Endpoint {
	url: string;
	/** The folder that holds the local bucket and the Worker's cache. */
	state: string;
	/** Uploads the items of a folder laid out as `pro/` is. */
	upload(from: string): Result;
	/** All the endpoint logged so far, in its console and in wrangler's log file. */
	log(): string;
	stop(): Promise<void>;
}

/** Writes files into a folder, each at its path. */
export function writeFiles(folder: string, files: Record<string, string>): void {
	for (const [path, content] of Object.entries(files)) {
		mkdirSync(dirname(join(folder, path)), { recursive: true });
		writeFileSync(join(folder, path), content);
	}
}

export function temporaryFolder(): string {
	return mkdtempSync(join(tmpdir(), "inkline-pro-endpoint-"));
}

async function bodyOf(request: IncomingMessage): Promise<string> {
	let body = "";
	for await (const chunk of request) {
		body += String(chunk);
	}
	return body;
}

/** A stand-in for Polar's `POST /v1/license-keys/validate`, with answers in Polar's shape. */
export async function startPolar(): Promise<Polar> {
	const polar: Omit<Polar, "url" | "stop"> = { keys: new Map(), fails: undefined, asked: [] };
	const answerTo = (request: IncomingMessage, body: string): [number, PolarAnswer] => {
		if (request.method !== "POST" || request.url !== "/v1/license-keys/validate") {
			return [405, { error: "MethodNotAllowed", detail: "No such operation" }];
		}
		if (request.headers.authorization !== `Bearer ${TOKEN}`) {
			return [401, { error: "Unauthorized", detail: "No such token" }];
		}
		const asked = JSON.parse(body) as { key: string; organization_id: string };
		polar.asked.push(asked.key);
		if (polar.fails !== undefined) {
			return [polar.fails, { error: "Unavailable", detail: "Try again" }];
		}
		const known = asked.organization_id === ORGANIZATION ? polar.keys.get(asked.key) : undefined;
		if (!known || (known.expires_at !== null && Date.parse(known.expires_at) <= Date.now())) {
			return [404, { error: "ResourceNotFound", detail: "Not found" }];
		}
		return [200, { ...known, key: asked.key, status: "granted" }];
	};
	const server = createServer((request, response) => {
		void bodyOf(request).then((body) => {
			const [status, answer] = answerTo(request, body);
			response.writeHead(status, { "content-type": "application/json" });
			response.end(JSON.stringify(answer));
		});
	});
	await new Promise<void>((done) => {
		server.listen(0, "127.0.0.1", done);
	});
	return Object.assign(polar, {
		url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
		stop: () =>
			new Promise<void>((done) => {
				server.close(() => done());
				server.closeAllConnections();
			}),
	});
}

/** Starts the endpoint, which asks the Polar at `polarUrl` about each key. */
export async function startEndpoint(polarUrl: string): Promise<Endpoint> {
	const work = temporaryFolder();
	const state = join(work, "state");
	const env = {
		...process.env,
		CI: "1",
		NO_COLOR: "1",
		WRANGLER_HIDE_BANNER: "true",
		WRANGLER_LOG: "debug",
		WRANGLER_LOG_PATH: join(work, "logs"),
		WRANGLER_SEND_METRICS: "false",
	};
	const place = ["--persist-to", state];
	const settings = {
		POLAR_TOKEN: TOKEN,
		POLAR_URL: polarUrl,
		POLAR_ORGANIZATION_ID: ORGANIZATION,
		POLAR_BENEFIT_IDS: `${BENEFIT},${RENEWAL_BENEFIT}`,
	};
	const dev = [
		"dev",
		"--port",
		"0",
		"--inspector-port",
		"0",
		"--infer-origin-from-routes=false",
		...Object.entries(settings).flatMap(([name, value]) => ["--var", `${name}:${value}`]),
		...place,
	];
	const server = spawn(process.execPath, [WRANGLER, ...dev], { cwd: ENDPOINT, env });
	let printed = "";
	const url = await new Promise<string>((done, reject) => {
		const timer = setTimeout(() => reject(new Error(`No answer:\n${printed}`)), START_TIMEOUT);
		const read = (chunk: Buffer) => {
			printed += chunk.toString();
			const ready = /Ready on (http:\/\/localhost:\d+)/.exec(printed)?.[1];
			if (ready) {
				clearTimeout(timer);
				done(ready);
			}
		};
		server.stdout.on("data", read);
		server.stderr.on("data", read);
		server.on("exit", () => reject(new Error(`wrangler dev stopped:\n${printed}`)));
	});

	return {
		url,
		state,
		upload(from) {
			const args = [join(ENDPOINT, "scripts/release.ts"), "--from", from, ...place];
			const { status, stdout, stderr } = spawnSync(process.execPath, args, {
				cwd: work,
				encoding: "utf8",
				env: { ...env, WRANGLER_LOG: "log" },
			});
			return { status, output: stdout + stderr };
		},
		log: () =>
			globSync(join(work, "logs/**/*.log")).reduce(
				(all, file) => all + readFileSync(file, "utf8"),
				printed,
			),
		async stop() {
			const stopped = new Promise((done) => {
				server.once("exit", done);
			});
			server.kill();
			await stopped;
			rmSync(work, { recursive: true, force: true });
		},
	};
}
