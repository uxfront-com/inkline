import type { KeyCache, KeptAnswer } from "./cached-keys.ts";
import { cachedKeys } from "./cached-keys.ts";
import type { Bucket } from "./known-keys.ts";
import { knownKeys } from "./known-keys.ts";
import type { PolarSettings } from "./polar-keys.ts";
import { polarKeys } from "./polar-keys.ts";
import { answer, logFailure } from "./routes.ts";

interface Env extends PolarSettings {
	FILES: Bucket;
}

/** The part of the Workers cache this uses. It holds answers one data center at a time. */
declare const caches: {
	default: {
		match(url: string): Promise<Response | undefined>;
		put(url: string, response: Response): Promise<void>;
	};
};

/** An address no request has, so only this Worker reads what's kept under it. */
const KEPT_KEYS = "https://keys.inkline-pro.invalid/";

const keptKeys: KeyCache = {
	async get(hash) {
		const kept = await caches.default.match(KEPT_KEYS + hash);
		return kept ? ((await kept.json()) as KeptAnswer) : undefined;
	},
	async put(hash, kept, seconds) {
		const headers = { "cache-control": `max-age=${seconds}` };
		await caches.default.put(KEPT_KEYS + hash, Response.json(kept, { headers }));
	},
};

export default {
	fetch(request: Request, env: Env) {
		const keys = polarKeys(env, knownKeys(env.FILES), (error) => {
			logFailure("Can't remember a key:", error);
		});
		return answer(request, env.FILES, cachedKeys(keys, keptKeys, Date.now));
	},
};
