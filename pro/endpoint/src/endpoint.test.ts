/** The endpoint on Cloudflare's local runtime, with a local bucket and a stand-in for Polar. */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { Endpoint, Polar, PolarKey } from "../scripts/local.ts";
import {
	BENEFIT,
	SECOND_BENEFIT,
	startEndpoint,
	startPolar,
	temporaryFolder,
	writeFiles,
} from "../scripts/local.ts";
import { BUCKET, tryWrangler } from "../scripts/wrangler.ts";
import { hashKey } from "./cached-keys.ts";

const ITEM = "/r/react/data-table.json";
/** What only an item holds, which no refusal may repeat. */
const CONTENT = "PAID-LOOK";
const LOG_WAIT = 100;
const LOG_WAITS = 50;

/** What an answer's body can hold: an item's fields, or a refusal's. */
interface Body {
	name?: string;
	files?: Array<string>;
	error?: string;
	message?: string;
	updatesUntil?: string;
	newest?: string;
}

let polar: Polar;
let endpoint: Endpoint;
/** Every key a test sent, to look for afterwards. */
const used: Array<string> = [];

/** A folder laid out as `pro/` is, with one version of the Data Table for React. */
function release(version: string): string {
	const folder = temporaryFolder();
	writeFiles(folder, {
		"react/package.json": JSON.stringify({ name: "@inkline-pro/react", version }),
		"components/dist/registry/react/data-table.json": JSON.stringify({
			name: "data-table",
			files: [`${CONTENT} ${version}`],
		}),
	});
	return folder;
}

function upload(version: string): void {
	const { status, output } = endpoint.upload(release(version));
	expect(status, output).toBe(0);
}

/** A key, which Polar knows when it's given what Polar holds for it. */
function key(name: string, known?: Partial<PolarKey>): string {
	const value = `INKPRO-${name.toUpperCase()}-${used.length}`;
	used.push(value);
	if (known) {
		polar.grant(value, known);
	}
	return value;
}

function yearBefore(date: Date): Date {
	const before = new Date(date);
	before.setUTCFullYear(before.getUTCFullYear() - 1);
	return before;
}

async function ask(path: string, sent?: string) {
	// An upload between two requests can take longer than the local runtime keeps a connection open.
	const headers = {
		connection: "close",
		...(sent !== undefined && { authorization: `Bearer ${sent}` }),
	};
	const response = await fetch(endpoint.url + path, { headers });
	const text = await response.text();
	return { status: response.status, text, body: JSON.parse(text) as Body };
}

/** The id the local bucket holds for a key, when there's one. */
async function rememberedId(sent: string): Promise<string | undefined> {
	const path = `${BUCKET}/keys/${await hashKey(sent)}.json`;
	const { status, output } = tryWrangler(
		["r2", "object", "get", path, "--pipe", "--local"].concat("--persist-to", endpoint.state),
	);
	return status === 0 ? (JSON.parse(output) as { id: string }).id : undefined;
}

/** Every file under a folder, as one text. */
function contentsOf(folder: string): string {
	return readdirSync(folder, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile())
		.map((entry) => readFileSync(join(entry.parentPath, entry.name), "latin1"))
		.join("\n");
}

beforeAll(async () => {
	polar = await startPolar();
	endpoint = await startEndpoint(polar.url);
	upload("1.0.0");
});

afterAll(async () => {
	await endpoint?.stop();
	await polar?.stop();
});

describe("the endpoint", () => {
	it("serves an item to a valid key, of either benefit", async () => {
		for (const benefit of [BENEFIT, SECOND_BENEFIT]) {
			const { status, body } = await ask(ITEM, key("valid", { benefit_id: benefit }));
			expect(status).toBe(200);
			expect(body).toEqual({ name: "data-table", files: [`${CONTENT} 1.0.0`] });
		}
	});

	it("refuses a missing, an unknown, a revoked and an expired key, with none of the item", async () => {
		const revoked = key("revoked", { status: "revoked" });
		const expired = key("expired", { expires_at: new Date(Date.now() - 1000).toISOString() });
		const other = key("other", { benefit_id: "00000000-0000-4000-8000-00000000ffff" });
		const cases = [
			[undefined, /needs an Inkline Pro license key\. Set INKLINE_PRO_KEY/],
			[key("unknown"), /mistyped, expired or revoked\. Check INKLINE_PRO_KEY/],
			[revoked, /mistyped, expired or revoked\. Check INKLINE_PRO_KEY/],
			[expired, /mistyped, expired or revoked\. Check INKLINE_PRO_KEY/],
			[other, /mistyped, expired or revoked\. Check INKLINE_PRO_KEY/],
		] as const;
		for (const [sent, message] of cases) {
			const { status, text, body } = await ask(ITEM, sent);
			expect(status).toBe(401);
			expect(body.message).toMatch(message);
			expect(text).not.toContain(CONTENT);
		}
	});

	it("asks Polar once for a key that's good, and again for one it refused", async () => {
		const good = key("kept", {});
		const refused = key("refused");
		const before = polar.asked.length;
		for (const sent of [good, good, refused, refused]) {
			await ask(ITEM, sent);
		}
		expect(polar.asked.slice(before)).toEqual([good, refused, refused]);
		// Revoked at Polar, it works until its kept answer runs out.
		polar.keys.delete(good);
		expect((await ask(ITEM, good)).status).toBe(200);
		// The same key, refused first, works as soon as Polar knows it.
		polar.grant(refused);
		expect((await ask(ITEM, refused)).status).toBe(200);
	});

	it("keeps an ended subscription's key on the versions of its paid year, until it's paid again", async () => {
		// Its year ends now, after 1.0.0 was uploaded and before 2.0.0 is.
		const ends = new Date();
		const updatesUntil = ends.toISOString().slice(0, "2027-12-29".length);
		const past = key("past");
		const atPolar = polar.end(past, yearBefore(ends));
		// Used while it was good, its answer would be kept for an hour. So only its id is in the bucket.
		await endpoint.remember(past, atPolar.id);
		const unused = key("unused");
		polar.end(unused, yearBefore(ends));
		await wait(10);
		upload("2.0.0");
		const old = { created_at: yearBefore(yearBefore(ends)).toISOString() };
		const renewed = key("renewed", old);

		expect((await ask(ITEM, renewed)).body.files).toEqual([`${CONTENT} 2.0.0`]);
		for (const version of ["1.0.0", "2.0.0"]) {
			const { body } = await ask(`${ITEM}?version=${version}`, renewed);
			expect(body.files).toEqual([`${CONTENT} ${version}`]);
		}
		expect((await ask(ITEM, past)).body.files).toEqual([`${CONTENT} 1.0.0`]);
		expect((await ask(`${ITEM}?version=1.0.0`, past)).body.files).toEqual([`${CONTENT} 1.0.0`]);

		const later = await ask(`${ITEM}?version=2.0.0`, past);
		expect(later.status).toBe(403);
		expect(later.body).toMatchObject({ error: "Inkline Pro", updatesUntil, newest: "1.0.0" });
		expect(later.text).not.toContain(CONTENT);
		expect((await ask(ITEM, unused)).status).toBe(401);

		polar.grant(past, { ...atPolar, status: "granted" });
		expect((await ask(ITEM, past)).body.files).toEqual([`${CONTENT} 2.0.0`]);
	});

	it("remembers the id of a key that's good, under its hash, and of no other", async () => {
		const good = key("remembered", {});
		const refused = key("forgotten");
		await ask(ITEM, good);
		await ask(ITEM, refused);
		expect(await rememberedId(good)).toBe(polar.keys.get(good)?.id);
		expect(await rememberedId(refused)).toBeUndefined();
	});

	it("answers 409 for a version that was never uploaded, and 404 for a name no version has", async () => {
		const good = key("version", {});
		const unknown = await ask(`${ITEM}?version=1.5.0`, good);
		expect(unknown.status).toBe(409);
		expect(unknown.body.newest).toBe("2.0.0");
		expect(unknown.text).not.toContain(CONTENT);
		expect((await ask("/r/react/kanban.json", good)).status).toBe(404);
		expect((await ask("/r/vue/data-table.json", good)).status).toBe(404);
	});

	it("says keys can't be checked while Polar is down, and serves a key it asked about before", async () => {
		const known = key("known", {});
		await ask(ITEM, known);
		const fresh = key("fresh", {});
		polar.fails = 500;
		try {
			expect((await ask(ITEM, known)).status).toBe(200);
			const { status, body, text } = await ask(ITEM, fresh);
			expect(status).toBe(503);
			expect(body.message).toMatch(/can't check license keys right now, and yours may be fine/);
			expect(text).not.toMatch(/refused|revoked|mistyped|isn't valid/);
		} finally {
			polar.fails = undefined;
		}
		expect((await ask(ITEM, fresh)).status).toBe(200);
	});

	it("holds no key in its log, its cache or its bucket", async () => {
		const logged = /Can't check a key: Polar answered 500/;
		// The log arrives a moment after the answer.
		for (let waits = 0; waits < LOG_WAITS && !logged.test(endpoint.log()); waits++) {
			await wait(LOG_WAIT);
		}
		const log = endpoint.log();
		expect(log).toMatch(logged);
		// The log does hold the requests, so a key in one would show.
		expect(log).toMatch(/GET \/r\/react\/data-table\.json\S* 403/);
		const stored = contentsOf(endpoint.state);
		expect(stored).toContain(CONTENT);
		expect(used.length).toBeGreaterThan(10);
		for (const secret of used) {
			expect(log.includes(secret), "a key is in the log").toBe(false);
			expect(stored.includes(secret), "a key is in the cache or the bucket").toBe(false);
		}
	});
});
