import { posix, win32 } from "node:path";

import { describe, expect, it } from "vitest";

import { destinationOf } from "./files.ts";

const PATH = "components/button/types.ts";

function file(target: string, path = PATH) {
	return { target, path };
}

describe("destinationOf", () => {
	it("puts a file at its target, from the project's folder", () => {
		const place = { project: "/app", path: undefined };
		expect(destinationOf(file(`src/inkline/${PATH}`), place, posix)).toBe(
			`/app/src/inkline/${PATH}`,
		);
	});

	it("keeps the tree under --path", () => {
		const place = { project: "/app", path: "/app/lib/ui" };
		expect(destinationOf(file(`src/inkline/${PATH}`), place, posix)).toBe(`/app/lib/ui/${PATH}`);
	});

	it("writes Windows paths on Windows", () => {
		const project = String.raw`C:\work\app`;
		expect(destinationOf(file(`src/inkline/${PATH}`), { project, path: undefined }, win32)).toBe(
			String.raw`C:\work\app\src\inkline\components\button\types.ts`,
		);
		expect(
			destinationOf(
				file(`src/inkline/${PATH}`),
				{ project, path: String.raw`C:\work\app\ui` },
				win32,
			),
		).toBe(String.raw`C:\work\app\ui\components\button\types.ts`);
	});

	it("takes a file whose name starts with two dots", () => {
		const place = { project: "/app", path: undefined };
		expect(destinationOf(file("..button/types.ts"), place, posix)).toBe("/app/..button/types.ts");
	});

	it.each(["../x", "/etc/x", "src/../../x", "..", ".", "", "/app-two/x"])(
		"refuses the target %j",
		(target) => {
			const place = { project: "/app", path: undefined };
			expect(() => destinationOf(file(target), place, posix)).toThrow(
				"is outside the project, /app",
			);
		},
	);

	it.each([
		String.raw`C:\x`,
		String.raw`D:\x`,
		String.raw`src\..\..\x`,
		String.raw`..\x`,
		"/etc/x",
		String.raw`\\server\share\x`,
		"D:x",
	])("refuses the target %j on Windows", (target) => {
		const place = { project: String.raw`C:\work\app`, path: undefined };
		expect(() => destinationOf(file(target), place, win32)).toThrow("is outside the project");
	});

	it("refuses a --path outside the project, and a path that climbs out of it", () => {
		expect(() =>
			destinationOf(file("src/x"), { project: "/app", path: "/elsewhere" }, posix),
		).toThrow("is outside the project");
		expect(() =>
			destinationOf(file("src/x", "../../x"), { project: "/app", path: "/app/ui" }, posix),
		).toThrow("is outside the project");
	});
});
