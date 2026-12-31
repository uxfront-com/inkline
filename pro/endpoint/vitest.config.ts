import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		// Two of the files start the Worker on Cloudflare's local runtime, and upload through wrangler.
		testTimeout: 120_000,
		hookTimeout: 120_000,
	},
});
