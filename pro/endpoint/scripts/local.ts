/**
 * The endpoint on Cloudflare's local runtime, with a bucket of its own in a temporary folder and a
 * stand-in for Polar. The tests use it as Alex and a command do: through `release:upload` and HTTP.
 */
import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import type { IncomingMessage } from "node:http";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

import { knownKeys } from "../src/known-keys.ts";
import { BUCKET, wrangler } from "./wrangler.ts";

const ENDPOINT = resolve(import.meta.dirname, "..");
const WRANGLER = join(ENDPOINT, "node_modules/wrangler/bin/wrangler.js");
const START_TIMEOUT = 60_000;

/** The settings the endpoint and the stand-in share. None is a real id. */
const TOKEN = "polar_oat_stand_in";
const ORGANIZATION = "00000000-0000-4000-8000-000000000001";
/** The benefit whose keys open Inkline Pro at the stand-in. */
export const BENEFIT = "00000000-0000-4000-8000-000000000002";
/** A second benefit, which opens it too. */
export const SECOND_BENEFIT = "00000000-0000-4000-8000-000000000003";

export interface Result {
	status: number | null;
	/** What it printed, to both streams. */
	output: string;
}

/** The product that sells Inkline Pro at the stand-in. */
const PRODUCT = "00000000-0000-4000-8000-000000000004";

/** What the stand-in knows of a key. */
export interface PolarKey {
	id: string;
	customer_id: string;
	benefit_id: string;
	status: "granted" | "revoked" | "disabled";
	created_at: string;
	expires_at: string | null;
}

/** A subscription, as each of its orders shows it today. */
interface PolarSubscription {
	status: "trialing" | "active" | "past_due" | "canceled" | "trial_ended";
	trial_end: string | null;
}

interface PolarOrder {
	customer_id: string;
	product_id: string;
	status: "pending" | "paid" | "refunded" | "partially_refunded";
	billing_reason: "subscription_create" | "subscription_cycle" | "subscription_update";
	created_at: string;
	subscription: PolarSubscription;
}

/** Polar's answer: a key, a page of orders, or an error. */
type PolarAnswer =
	| (PolarKey & { key: string })
	| { items: Array<PolarOrder>; pagination: { total_count: number; max_page: number } }
	| { error: string; detail: string };

export interface Polar {
	url: string;
	/** The keys it has. Only one that's granted and not past its end date is good. */
	keys: Map<string, PolarKey>;
	/** Every customer's orders, in any order. */
	orders: Array<PolarOrder>;
	/** A status to answer every request with, for an outage. */
	fails: number | undefined;
	/** Each key it was asked to validate, in order. */
	asked: Array<string>;
	/** Makes a good key, for a customer of its own. */
	grant(key: string, changes?: Partial<PolarKey>): PolarKey;
	/** Makes a key whose subscription was paid for once, at a time, and is canceled by now. */
	end(key: string, paidAt: Date): PolarKey;
	stop(): Promise<void>;
}

export interface Endpoint {
	url: string;
	/** The folder that holds the local bucket and the Worker's cache. */
	state: string;
	/** Uploads the items of a folder laid out as `pro/` is. */
	upload(from: string): Result;
	/** Puts a key's id in the local bucket, as if the endpoint had seen the key while it was good. */
	remember(key: string, id: string): Promise<void>;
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

const VALIDATE = "/v1/license-keys/validate";
const KEY_BY_ID = /^\/v1\/license-keys\/([^/]+)$/;
const ORDERS = "/v1/orders/";
const NOT_FOUND: [number, PolarAnswer] = [404, { error: "ResourceNotFound", detail: "Not found" }];

/** The page of a customer's orders that a query asks for, filtered and sorted as Polar does. */
function pageOf(orders: Array<PolarOrder>, query: URLSearchParams): PolarAnswer {
	const products = query.getAll("product_id");
	const limit = Number(query.get("limit") ?? 10);
	const start = (Number(query.get("page") ?? 1) - 1) * limit;
	const oldestFirst = query.get("sorting") === "created_at";
	const found = orders
		.filter(({ customer_id }) => customer_id === query.get("customer_id"))
		.filter(({ product_id }) => products.length === 0 || products.includes(product_id))
		.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
	return {
		items: (oldestFirst ? found.reverse() : found).slice(start, start + limit),
		pagination: { total_count: found.length, max_page: Math.ceil(found.length / limit) },
	};
}

/** A stand-in for the three operations of Polar the endpoint uses, with answers in Polar's shape. */
export async function startPolar(): Promise<Polar> {
	const grant: Polar["grant"] = (key, changes) => {
		const known: PolarKey = {
			id: randomUUID(),
			customer_id: randomUUID(),
			benefit_id: BENEFIT,
			status: "granted",
			created_at: new Date().toISOString(),
			expires_at: null,
			...changes,
		};
		polar.keys.set(key, known);
		return known;
	};
	const polar: Omit<Polar, "url" | "stop"> = {
		keys: new Map(),
		orders: [],
		fails: undefined,
		asked: [],
		grant,
		end(key, paidAt) {
			const created_at = paidAt.toISOString();
			const known = grant(key, { status: "revoked", created_at });
			polar.orders.push({
				customer_id: known.customer_id,
				product_id: PRODUCT,
				status: "paid",
				billing_reason: "subscription_create",
				created_at,
				subscription: { status: "canceled", trial_end: null },
			});
			return known;
		},
	};
	const answerTo = (request: IncomingMessage, body: string): [number, PolarAnswer] => {
		const { pathname, searchParams } = new URL(request.url ?? "/", "http://127.0.0.1");
		const [, id] = KEY_BY_ID.exec(pathname) ?? [];
		const operation = `${request.method} ${id === undefined || pathname === VALIDATE ? pathname : "key"}`;
		if (![`POST ${VALIDATE}`, "GET key", `GET ${ORDERS}`].includes(operation)) {
			return [405, { error: "MethodNotAllowed", detail: "No such operation" }];
		}
		if (request.headers.authorization !== `Bearer ${TOKEN}`) {
			return [401, { error: "Unauthorized", detail: "No such token" }];
		}
		const asked =
			pathname === VALIDATE
				? (JSON.parse(body) as { key: string; organization_id: string })
				: undefined;
		if (asked) {
			polar.asked.push(asked.key);
		}
		if (polar.fails !== undefined) {
			return [polar.fails, { error: "Unavailable", detail: "Try again" }];
		}
		if (pathname === ORDERS) {
			return [200, pageOf(polar.orders, searchParams)];
		}
		if (!asked) {
			const [key, known] = [...polar.keys].find(([, { id: known }]) => known === id) ?? [];
			return key !== undefined && known ? [200, { ...known, key }] : NOT_FOUND;
		}
		const known = asked.organization_id === ORGANIZATION ? polar.keys.get(asked.key) : undefined;
		if (
			known?.status !== "granted" ||
			(known.expires_at !== null && Date.parse(known.expires_at) <= Date.now())
		) {
			return NOT_FOUND;
		}
		return [200, { ...known, key: asked.key }];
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
		POLAR_BENEFIT_IDS: `${BENEFIT},${SECOND_BENEFIT}`,
		POLAR_PRODUCT_IDS: PRODUCT,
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
		remember: (key, id) =>
			knownKeys({
				get: () => Promise.reject(new Error("nothing reads the bucket this way")),
				async put(path, content) {
					const file = join(work, "remembered.json");
					writeFileSync(file, content);
					wrangler([
						"r2",
						"object",
						"put",
						`${BUCKET}/${path}`,
						"--file",
						file,
						"--local",
						...place,
					]);
				},
			}).remember(key, id),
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
