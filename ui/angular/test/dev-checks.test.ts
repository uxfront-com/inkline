// @vitest-environment jsdom
import "@angular/compiler";
import { execFileSync } from "node:child_process";

import { Component, provideZonelessChangeDetection } from "@angular/core";
import type { Type } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { afterEach, expect, it, vi } from "vitest";

// The built package leaves Angular's `ngDevMode` checks for the app's build to answer, so an app's
// development build runs the warnings inside them, and its production build drops them.

// The bundle ships no declarations of its own, so it's typed here.
const { ISwitch }: { ISwitch: Type<unknown> } = await import("../dist/fesm2022/styled.mjs");

afterEach(() => {
	vi.restoreAllMocks();
});

async function warningsFrom(template: string): Promise<Array<string>> {
	const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
	document.body.innerHTML = "<test-host></test-host>";
	// A decorator call, not `@Component`, as in `render.test.ts`.
	const Host = Component({ selector: "test-host", imports: [ISwitch], template })(class {});

	const app = await bootstrapApplication(Host, { providers: [provideZonelessChangeDetection()] });
	await app.whenStable();
	expect(document.querySelector("input[role=switch]")).not.toBeNull();
	app.destroy();

	return warn.mock.calls.map(([message]) => String(message));
}

it("warns about a switch with no accessible name", async () => {
	expect(await warningsFrom("<uf-i-switch></uf-i-switch>")).toEqual([
		expect.stringContaining("[ISwitch] has no accessible name"),
	]);
});

it("doesn't warn about a switch with a label", async () => {
	expect(await warningsFrom('<uf-i-switch label="Wi-Fi"></uf-i-switch>')).toEqual([]);
});

/** Room for the whole styled bundle, which is over Node's default of 1 MB. */
const BUNDLE_BUFFER = 16 * 1024 * 1024;

function bundleAsApp(...args: Array<string>): string {
	return execFileSync(process.execPath, ["test/bundle-as-app.ts", ...args], {
		encoding: "utf8",
		maxBuffer: BUNDLE_BUFFER,
	});
}

// The names left in a bundle, not the bundle, so a failure doesn't print all of it.
function devCodeIn(bundle: string): Array<string> {
	return [...new Set(bundle.match(/console\.warn|ngDevMode/g))].sort();
}

it.each(["index", "styled"])("leaves the warnings of %s for an app's build to drop", (entry) => {
	expect(devCodeIn(bundleAsApp(entry))).toEqual(["console.warn", "ngDevMode"]);

	const production = bundleAsApp(entry, "false");
	expect(production.includes("uf-i-switch")).toBe(true);
	expect(devCodeIn(production)).toEqual([]);
});
