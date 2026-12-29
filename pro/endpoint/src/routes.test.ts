/** The route, with keys and files held in memory: no bucket, no Polar and no Worker. */
import { afterEach, describe, expect, it, vi } from "vitest";

import type { KeyAnswer, KeySource } from "./keys.ts";
import type { Release } from "./releases.ts";
import type { Files } from "./routes.ts";
import { answer } from "./routes.ts";

const ORIGIN = "https://pro.example";
const ITEM = "/r/react/data-table.json";

const RELEASES: Array<Release> = [
	{ version: "1.0.0", uploadedAt: "2026-01-10T00:00:00.000Z", items: ["data-table"] },
	{ version: "1.1.0", uploadedAt: "2026-06-01T00:00:00.000Z", items: ["data-table", "kanban"] },
	{ version: "2.0.0", uploadedAt: "2027-03-01T00:00:00.000Z", items: ["data-table", "kanban"] },
];
/** What only an item holds, which no refusal may repeat. */
const CONTENT = "PAID-LOOK";
const FILES: Record<string, string> = {
	"r/react/releases.json": JSON.stringify(RELEASES),
	"r/react/1.0.0/data-table.json": `{"name":"data-table","files":["${CONTENT} 1.0.0"]}`,
	"r/react/1.1.0/data-table.json": `{"name":"data-table","files":["${CONTENT} 1.1.0"]}`,
	"r/react/2.0.0/data-table.json": `{"name":"data-table","files":["${CONTENT} 2.0.0"]}`,
	"r/react/1.1.0/kanban.json": `{"name":"kanban","files":["${CONTENT} 1.1.0"]}`,
	"r/react/2.0.0/kanban.json": `{"name":"kanban","files":["${CONTENT} 2.0.0"]}`,
	"r/react/9.9.9/secret.json": `"${CONTENT} in no list"`,
	"private.json": `"${CONTENT} outside r/"`,
};

/** Each key, and what the key source says of it. `PAST` was made 13 months before the last upload. */
const KEYS: Record<string, KeyAnswer> = {
	good: { state: "valid", createdAt: Date.parse("2027-01-01T00:00:00Z"), expiresAt: null },
	trial: {
		state: "valid",
		createdAt: Date.parse("2027-03-10T00:00:00Z"),
		expiresAt: Date.parse("2027-04-09T00:00:00Z"),
	},
	past: { state: "valid", createdAt: Date.parse("2026-02-02T09:30:00Z"), expiresAt: null },
	early: { state: "valid", createdAt: Date.parse("2025-02-01T00:00:00Z"), expiresAt: null },
};

function filesOf(stored: Record<string, string>): Files & { read: Array<string> } {
	const read: Array<string> = [];
	return {
		read,
		async get(path) {
			read.push(path);
			const file = new Response(stored[path]);
			return path in stored && file.body
				? { body: file.body, json: async <T>() => (await file.json()) as T }
				: null;
		},
	};
}

function keySource(): KeySource & { asked: Array<string> } {
	const asked: Array<string> = [];
	return {
		asked,
		async check(key) {
			asked.push(key);
			return KEYS[key] ?? { state: "invalid" };
		},
	};
}

const broken = async () => {
	throw new Error("down");
};

/** What an answer's body can hold: an item's fields, or a refusal's. */
interface Body {
	name?: string;
	files?: Array<string>;
	error?: string;
	message?: string;
	updatesUntil?: string;
	newest?: string;
}

interface Using {
	files?: Files;
	keys?: KeySource;
	method?: string;
}

async function ask(path: string, authorization?: string, using: Using = {}) {
	const response = await answer(
		new Request(ORIGIN + path, {
			method: using.method ?? "GET",
			headers: authorization === undefined ? {} : { authorization },
		}),
		using.files ?? filesOf(FILES),
		using.keys ?? keySource(),
	);
	const text = await response.text();
	return { response, status: response.status, text, body: JSON.parse(text) as Body };
}

afterEach(() => {
	vi.restoreAllMocks();
});

describe("a key in its year", () => {
	it("gets the newest version of an item, which no cache may keep", async () => {
		const { response, status, body } = await ask(ITEM, "Bearer good");
		expect(status).toBe(200);
		expect(body).toEqual({ name: "data-table", files: [`${CONTENT} 2.0.0`] });
		expect(response.headers.get("cache-control")).toBe("private, no-store");
		expect(response.headers.get("content-type")).toBe("application/json");
	});

	it.each(["1.0.0", "1.1.0", "2.0.0"])("gets version %s when it asks for it", async (version) => {
		const { status, body } = await ask(`${ITEM}?version=${version}`, "bearer good");
		expect(status).toBe(200);
		expect(body.files).toEqual([`${CONTENT} ${version}`]);
	});

	it("gets everything as a trial key too", async () => {
		expect((await ask(ITEM, "Bearer trial")).body.files).toEqual([`${CONTENT} 2.0.0`]);
	});

	it("answers a HEAD as a GET", async () => {
		expect((await ask(ITEM, "Bearer good", { method: "HEAD" })).status).toBe(200);
	});
});

describe("a key whose year of updates has ended", () => {
	it("gets the newest version of its year", async () => {
		expect((await ask(ITEM, "Bearer past")).body.files).toEqual([`${CONTENT} 1.1.0`]);
	});

	it.each(["1.0.0", "1.1.0"])("gets %s, from its year or before", async (version) => {
		const { status, body } = await ask(`${ITEM}?version=${version}`, "Bearer past");
		expect(status).toBe(200);
		expect(body.files).toEqual([`${CONTENT} ${version}`]);
	});

	it("is refused a later version, with the day its updates ended and the version to install", async () => {
		const { status, body, text } = await ask(`${ITEM}?version=2.0.0`, "Bearer past");
		expect(status).toBe(403);
		expect(body).toEqual({
			error: "Inkline Pro",
			message:
				"This license key is good, and its year of updates ended on 2027-02-02. The newest version it covers is 1.1.0. Install that version of the package, and ask for it with ?version=1.1.0.",
			updatesUntil: "2027-02-02",
			newest: "1.1.0",
		});
		expect(text).not.toContain(CONTENT);
	});

	it("is refused an item that came out after its year, by name alone too", async () => {
		for (const version of ["", "?version=1.0.0", "?version=1.1.0"]) {
			const path = `/r/react/kanban.json${version}`;
			const { status, body, text } = await ask(path, "Bearer early");
			expect(status).toBe(403);
			// 1.0.0 is in its year and has no kanban, so there's no version to send it to.
			expect(body).toEqual({
				error: "Inkline Pro",
				message:
					"This license key is good, and its year of updates ended on 2026-02-01. It covers no version of this component, which came out later. Renew the license to get it.",
				updatesUntil: "2026-02-01",
			});
			expect(text).not.toContain(CONTENT);
		}
	});

	it("is told plainly when it covers no version at all", async () => {
		const early = { ...KEYS.early, createdAt: Date.parse("2024-01-01T00:00:00Z") } as KeyAnswer;
		const { status, body } = await ask(ITEM, "Bearer x", { keys: { check: async () => early } });
		expect(status).toBe(403);
		expect(body).toEqual({
			error: "Inkline Pro",
			message:
				"This license key is good, and its year of updates ended on 2025-01-01. It covers no version of this component, which came out later. Renew the license to get it.",
			updatesUntil: "2025-01-01",
		});
	});
});

describe("a version the endpoint doesn't have", () => {
	it.each([
		["one that was never uploaded", `${ITEM}?version=1.0.5`, "good", "2.0.0"],
		["one from before the item existed", "/r/react/kanban.json?version=1.0.0", "good", "2.0.0"],
		["one past a key's year", `${ITEM}?version=3.0.0`, "past", "1.1.0"],
		["an empty one", `${ITEM}?version=`, "good", "2.0.0"],
		["a path", `${ITEM}?version=..%2F..%2Fprivate`, "good", "2.0.0"],
		["a folder that's in no list", `${ITEM}?version=9.9.9`, "good", "2.0.0"],
	])(
		"answers 409 for %s, and never that there's no such component",
		async (_n, path, key, newest) => {
			const files = filesOf(FILES);
			const { status, body, text } = await ask(path, `Bearer ${key}`, { files });
			expect(status).toBe(409);
			expect(body).toEqual({
				error: "Inkline Pro",
				message: `Inkline Pro has this component, but not for that version of the package. The newest version your key covers is ${newest}. Install that version of the package, and ask for it with ?version=${newest}.`,
				newest,
			});
			expect(text).not.toContain(CONTENT);
			expect(files.read).toEqual(["r/react/releases.json"]);
		},
	);
});

describe("a key that isn't good", () => {
	it.each([
		["no key", undefined, /needs an Inkline Pro license key\. Set INKLINE_PRO_KEY/],
		["an empty one", "Bearer ", /needs an Inkline Pro license key/],
		["another scheme", "Basic good", /needs an Inkline Pro license key/],
		["two words", "Bearer good good", /needs an Inkline Pro license key/],
		[
			"an unknown, revoked or expired one",
			"Bearer bad",
			/mistyped, expired or revoked\. Check INKLINE_PRO_KEY/,
		],
	])("refuses %s with a 401, and none of the item", async (_name, authorization, message) => {
		for (const path of [ITEM, `${ITEM}?version=1.0.0`, `${ITEM}?version=7.0.0`]) {
			const { response, status, body, text } = await ask(path, authorization);
			expect(status).toBe(401);
			expect(Object.keys(body)).toEqual(["error", "message"]);
			expect(body.message).toMatch(message);
			expect(text).not.toContain(CONTENT);
			// With one, some clients ask for a login and hide the message.
			expect(response.headers.get("www-authenticate")).toBeNull();
			expect(response.headers.get("cache-control")).toBe("private, no-store");
		}
	});

	it("reads no item for it", async () => {
		const files = filesOf(FILES);
		await ask(ITEM, "Bearer bad", { files });
		await ask(ITEM, undefined, { files });
		expect(new Set(files.read)).toEqual(new Set(["r/react/releases.json"]));
	});
});

describe("what isn't there", () => {
	it.each([
		"/",
		"/private.json",
		"/r/react/releases.json",
		"/r/react/tabel.json",
		"/r/vue/data-table.json",
		"/r/react/1.0.0/data-table.json",
		"/r/react/9.9.9/secret.json",
		"/r/react/secret.json",
		"/r/react/..%2f..%2fprivate.json",
		"/r/react/%zz.json",
		"/r/React/data-table.json",
		"/r/react/data-table.json/",
		"//r/react/data-table.json",
		"/npm/@inkline-pro%2freact",
		`/r/react/${"a".repeat(100_000)}.json`,
	])("answers 404 for %s, with or without a key, and asks about no key", async (path) => {
		const keys = keySource();
		for (const authorization of [undefined, "Bearer good", "Bearer bad"]) {
			const { status, body, text } = await ask(path, authorization, { keys });
			expect(status).toBe(404);
			expect(body.message).toBe(
				"Inkline Pro has nothing at this address. Check the name for typos.",
			);
			expect(text).not.toContain(CONTENT);
		}
		expect(keys.asked).toEqual([]);
	});

	it("answers 404 while the bucket is empty", async () => {
		expect((await ask(ITEM, "Bearer good", { files: filesOf({}) })).status).toBe(404);
	});

	it.each(["PUT", "POST", "DELETE", "PATCH", "OPTIONS"])("takes no %s", async (method) => {
		const keys = keySource();
		const { response, status } = await ask(ITEM, "Bearer good", { method, keys });
		expect(status).toBe(405);
		expect(response.headers.get("allow")).toBe("GET, HEAD");
		expect(keys.asked).toEqual([]);
	});
});

describe("an outage", () => {
	it("says keys can't be checked, and never that the key is wrong", async () => {
		const log = vi.spyOn(console, "error").mockImplementation(() => {});
		const { status, body, text } = await ask(`${ITEM}?version=1.0.0`, "Bearer SECRET-KEY", {
			keys: { check: broken },
		});
		expect(status).toBe(503);
		expect(body.message).toBe(
			"Inkline Pro can't check license keys right now, and yours may be fine. Try again in a few minutes.",
		);
		expect(text).not.toMatch(/isn't valid|refused|revoked|mistyped/);
		expect(log.mock.calls).toEqual([["Can't check a key:", "down"]]);
	});

	it("says the files can't be read, for the list and for an item", async () => {
		const log = vi.spyOn(console, "error").mockImplementation(() => {});
		const list = filesOf(FILES);
		const item: Files = {
			get: (path) => (path.endsWith("releases.json") ? list.get(path) : broken()),
		};
		const missing = filesOf({ "r/react/releases.json": FILES["r/react/releases.json"] ?? "" });
		const notJson = filesOf({ "r/react/releases.json": "<html>" });
		const notList = filesOf({ "r/react/releases.json": '{"version":"1.0.0"}' });
		const noItems = filesOf({
			"r/react/releases.json": '[{"version":"1.0.0","uploadedAt":"2026-01-10T00:00:00.000Z"}]',
		});
		for (const files of [{ get: broken }, item, missing, notJson, notList, noItems]) {
			const { status, body } = await ask(ITEM, "Bearer good", { files });
			expect(status).toBe(503);
			expect(body.message).toBe(
				"Inkline Pro can't read its files right now. Try again in a few minutes.",
			);
		}
		expect(log.mock.calls.map((call) => String(call[0]))).toEqual(
			Array.from({ length: 6 }, () => "Can't read the files:"),
		);
	});

	it("logs neither the key nor the address", async () => {
		const log = vi.spyOn(console, "error").mockImplementation(() => {});
		await ask(`${ITEM}?version=SECRET-KEY&key=SECRET-KEY`, "Bearer SECRET-KEY", {
			keys: { check: broken },
		});
		await ask(ITEM, "Bearer SECRET-KEY", { files: { get: broken } });
		expect(log.mock.calls).toHaveLength(2);
		expect(JSON.stringify(log.mock.calls)).not.toMatch(/SECRET-KEY|data-table|pro\.example/);
	});
});
