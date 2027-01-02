// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
	embedTheme,
	inklineEmbedUrl,
	inklineExampleId,
	inklinePreviewOrigin,
	inklineTarget,
	isProExample,
	readResizeMessage,
	themeMessage,
	themeOnReady,
} from "../app/lib/inkline-embed.ts";

describe("inklinePreviewOrigin", () => {
	it("is the target's own preview, for each of the docs' seven", () => {
		for (const target of ["react", "vue", "svelte", "solid", "angular", "qwik", "astro"]) {
			expect(inklinePreviewOrigin(target)).toBe(`https://${target}.preview.inkline.io`);
		}
	});
});

describe("inklineExampleId", () => {
	it("finds an example in its component's examples folder", () => {
		expect(inklineExampleId("button/ButtonVariants")).toBe(
			"src/components/button/examples/ButtonVariants",
		);
	});

	it("refuses an example without its component, or with more than one folder", () => {
		expect(() => inklineExampleId("ButtonVariants")).toThrow(/<component>\/<Name>/);
		expect(() => inklineExampleId("button/examples/ButtonVariants")).toThrow(/<component>\/<Name>/);
	});
});

describe("an Inkline Pro example", () => {
	it("is one that starts with pro/", () => {
		expect(isProExample("pro/data-table/DataTablePlayground")).toBe(true);
		expect(isProExample("button/ButtonVariants")).toBe(false);
		expect(isProExample("progress/ProgressSizes")).toBe(false);
	});

	it("has the id its own preview gives it, without pro/", () => {
		expect(inklineExampleId("pro/data-table/DataTablePlayground")).toBe(
			"src/components/data-table/examples/DataTablePlayground",
		);
	});

	it("still needs its component and its name, and nothing more", () => {
		for (const example of ["pro/", "pro/DataTablePlayground", "pro/data-table/a/b", "pro//A"]) {
			expect(() => inklineExampleId(example)).toThrow(/<component>\/<Name>/);
		}
	});

	it("loads from the pro/ folder of its target's preview", () => {
		const url = new URL(
			inklineEmbedUrl({
				example: "pro/data-table/DataTablePlayground",
				target: "vue",
				theme: "dark",
				controls: true,
			}),
		);
		expect(url.origin).toBe("https://vue.preview.inkline.io");
		expect(url.pathname).toBe("/pro/embed.html");
		expect(Object.fromEntries(url.searchParams)).toEqual({
			example: "src/components/data-table/examples/DataTablePlayground",
			target: "vue",
			controls: "true",
			theme: "dark",
			resize: "true",
		});
	});
});

describe("inklineTarget", () => {
	it("shows the reader's framework, for each of the docs' seven", () => {
		for (const framework of ["react", "vue", "svelte", "solid", "angular", "qwik", "astro"]) {
			expect(inklineTarget(framework)).toBe(framework);
		}
	});

	it("falls back to React for an unknown framework or none", () => {
		expect(inklineTarget("vanilla")).toBe("react");
		expect(inklineTarget(undefined)).toBe("react");
	});

	it("shows an example with controls in React rather than Astro, which can't re-render", () => {
		expect(inklineTarget("astro", { controls: true })).toBe("react");
		expect(inklineTarget("vue", { controls: true })).toBe("vue");
		expect(inklineTarget("qwik", { controls: true })).toBe("qwik");
	});

	it("shows an interactive example in React rather than Astro, which has no working controls", () => {
		expect(inklineTarget("astro", { interactive: true })).toBe("react");
		expect(inklineTarget("astro", { controls: true, interactive: true })).toBe("react");
		expect(inklineTarget("vue", { interactive: true })).toBe("vue");
	});
});

describe("embedTheme", () => {
	it("keeps dark and turns anything else into light", () => {
		expect(embedTheme("dark")).toBe("dark");
		expect(embedTheme("light")).toBe("light");
		expect(embedTheme("sepia")).toBe("light");
		expect(embedTheme(undefined)).toBe("light");
	});
});

describe("inklineEmbedUrl", () => {
	it("asks for the example in one target, in one mode, with its height", () => {
		const url = new URL(
			inklineEmbedUrl({ example: "button/ButtonVariants", target: "vue", theme: "dark" }),
		);
		expect(url.origin).toBe("https://vue.preview.inkline.io");
		expect(url.pathname).toBe("/embed.html");
		expect(Object.fromEntries(url.searchParams)).toEqual({
			example: "src/components/button/examples/ButtonVariants",
			target: "vue",
			theme: "dark",
			resize: "true",
		});
	});

	it("adds the controls only when asked", () => {
		const url = new URL(
			inklineEmbedUrl({
				example: "button/ButtonPlayground",
				target: "react",
				theme: "light",
				controls: true,
			}),
		);
		expect(url.origin).toBe("https://react.preview.inkline.io");
		expect(url.searchParams.get("controls")).toBe("true");
		expect(url.searchParams.get("theme")).toBe("light");
		expect(url.searchParams.get("resize")).toBe("true");
	});
});

describe("themeMessage", () => {
	it("is the message that changes the embed's mode, with exactly the keys it accepts", () => {
		expect(themeMessage("dark")).toEqual({
			type: "unframework:embed",
			kind: "theme",
			theme: "dark",
		});
	});
});

describe("readResizeMessage", () => {
	const frame = { name: "this embed's window" };
	const resize = (height: unknown) => ({ type: "unframework:embed", kind: "resize", height });
	const event = (overrides: Partial<{ origin: string; source: unknown; data: unknown }> = {}) => ({
		origin: "https://vue.preview.inkline.io",
		source: frame,
		data: resize(240),
		...overrides,
	});

	it("reads the height the embed reports", () => {
		expect(readResizeMessage(event(), frame, "vue")).toBe(240);
	});

	it("ignores a message from another origin", () => {
		expect(
			readResizeMessage(event({ origin: "https://example.com" }), frame, "vue"),
		).toBeUndefined();
	});

	it("ignores a message from another framework's preview, or from the one with every framework", () => {
		for (const origin of ["https://react.preview.inkline.io", "https://preview.inkline.io"]) {
			expect(readResizeMessage(event({ origin }), frame, "vue")).toBeUndefined();
		}
		expect(readResizeMessage(event(), frame, "react")).toBeUndefined();
	});

	it("ignores a message from another window, like a second embed on the page", () => {
		expect(
			readResizeMessage(event({ source: { name: "another embed" } }), frame, "vue"),
		).toBeUndefined();
		expect(readResizeMessage(event({ source: null }), null, "vue")).toBeUndefined();
	});

	it("ignores a height that isn't a finite positive number", () => {
		for (const height of [0, -1, Number.NaN, Number.POSITIVE_INFINITY, "240", undefined]) {
			expect(readResizeMessage(event({ data: resize(height) }), frame, "vue")).toBeUndefined();
		}
	});

	it("ignores any other message", () => {
		expect(
			readResizeMessage(
				event({ data: { type: "unframework:embed", kind: "theme", theme: "dark" } }),
				frame,
				"vue",
			),
		).toBeUndefined();
		expect(
			readResizeMessage(
				event({ data: { type: "other", kind: "resize", height: 240 } }),
				frame,
				"vue",
			),
		).toBeUndefined();
		expect(readResizeMessage(event({ data: "resize" }), frame, "vue")).toBeUndefined();
		expect(readResizeMessage(event({ data: null }), frame, "vue")).toBeUndefined();
	});
});

describe("themeOnReady", () => {
	it("sends the current mode to an embed that loaded after the mode changed", () => {
		expect(themeOnReady("light", "dark")).toBe("dark");
		expect(themeOnReady("dark", "light")).toBe("light");
	});

	it("sends nothing to an embed whose URL already has the current mode", () => {
		expect(themeOnReady("light", "light")).toBeUndefined();
		expect(themeOnReady("dark", "dark")).toBeUndefined();
	});
});
