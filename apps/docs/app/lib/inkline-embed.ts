// How the docs embed an example from Inkline's deployed previews, one for each
// of Inkline's frameworks. The embed's URL and its two messages are
// Unframework's contract (its preview docs, "Embed an example"). The previews'
// address is only here, so moving them to another domain changes this one line.
const PREVIEW_HOST = "preview.inkline.io";

// The `type` both of the embed's messages carry.
const MESSAGE_TYPE = "unframework:embed";

/** The colour modes the embed takes. It shows an error for any other value. */
export type EmbedTheme = "light" | "dark";

// The docs' frameworks, each with a preview target of the same name: the seven
// of docsTheme.frameworks in app/app.config.ts.
const TARGETS = new Set(["react", "vue", "svelte", "solid", "angular", "qwik", "astro"]);

// The docs' default framework, the first in docsTheme.frameworks, which stands
// in for a framework the preview doesn't render in.
const DEFAULT_TARGET = "react";

// What an Inkline Pro example starts with, like `pro/data-table/DataTablePlayground`.
// Each target's preview holds Pro's examples in a folder of the same name.
const PRO_PREFIX = "pro/";

/** Whether an example is one of Inkline Pro's, whose source is in `pro/components`. */
export function isProExample(example: string): boolean {
	return example.startsWith(PRO_PREFIX);
}

/**
 * An example's id in Inkline's preview, from its component folder and its name,
 * as `button/ButtonVariants` gives `src/components/button/examples/ButtonVariants`.
 * A Pro one has the same id without its `pro/`, in a preview of its own.
 */
export function inklineExampleId(example: string): string {
	const path = isProExample(example) ? example.slice(PRO_PREFIX.length) : example;
	const [component, name, ...rest] = path.split("/");
	if (!component || !name || rest.length) {
		throw new Error(
			`An Inkline example is "<component>/<Name>", like "button/ButtonVariants", with "pro/" before a Pro one, not ${JSON.stringify(example)}.`,
		);
	}
	return `src/components/${component}/examples/${name}`;
}

/**
 * The target an embed shows for the reader's framework, so the example renders
 * in the framework of the page it's on. A framework the preview doesn't render
 * in takes the default. An example with controls never takes Astro, since Astro's
 * static build renders only an example's first props, so a changed control
 * would show a message in place of the component. Neither does an interactive
 * one, whose component has no working controls there.
 */
export function inklineTarget(
	framework: string | undefined,
	{ controls = false, interactive = false } = {},
): string {
	if (!framework || !TARGETS.has(framework)) {
		return DEFAULT_TARGET;
	}
	if ((controls || interactive) && framework === "astro") {
		return DEFAULT_TARGET;
	}
	return framework;
}

/** The origin of a target's own preview, which its embeds load from and message with. */
export function inklinePreviewOrigin(target: string): string {
	return `https://${target}.${PREVIEW_HOST}`;
}

/** The embed's mode for the site's colour mode: `dark` stays dark, and anything else is light. */
export function embedTheme(mode: string | undefined): EmbedTheme {
	return mode === "dark" ? "dark" : "light";
}

/**
 * The embed's URL. It always carries the mode, since an embed without one
 * ignores the messages that change it, and always asks for its height.
 */
export function inklineEmbedUrl({
	example,
	target,
	theme,
	controls = false,
}: {
	example: string;
	target: string;
	theme: EmbedTheme;
	controls?: boolean;
}): string {
	const page = isProExample(example) ? `/${PRO_PREFIX}embed.html` : "/embed.html";
	const url = new URL(page, inklinePreviewOrigin(target));
	url.searchParams.set("example", inklineExampleId(example));
	url.searchParams.set("target", target);
	if (controls) {
		url.searchParams.set("controls", "true");
	}
	url.searchParams.set("theme", theme);
	url.searchParams.set("resize", "true");
	return url.href;
}

/** The message that changes an embed's mode in place, with no reload. */
export function themeMessage(theme: EmbedTheme) {
	return { type: MESSAGE_TYPE, kind: "theme", theme } as const;
}

/**
 * The height an embed reports, or `undefined` for any other message. Only a
 * message from the origin of the embed's own target and from its own window
 * counts, so another frame, or the page a new target replaces, can't resize it.
 */
export function readResizeMessage(
	event: { origin: string; source: unknown; data: unknown },
	frame: unknown,
	target: string,
): number | undefined {
	if (event.origin !== inklinePreviewOrigin(target) || !frame || event.source !== frame) {
		return undefined;
	}
	const data = event.data as { type?: unknown; kind?: unknown; height?: unknown } | null;
	if (typeof data !== "object" || data === null) {
		return undefined;
	}
	if (data.type !== MESSAGE_TYPE || data.kind !== "resize") {
		return undefined;
	}
	const { height } = data;
	return typeof height === "number" && Number.isFinite(height) && height > 0 ? height : undefined;
}

/**
 * The mode to send an embed when it becomes ready, meaning its first height
 * report after each load, or `undefined` when its URL already has it. A lazy
 * embed below the fold has no page yet when the mode changes, so the message
 * is lost, and it loads in the mode its URL had.
 */
export function themeOnReady(urlTheme: EmbedTheme, current: EmbedTheme): EmbedTheme | undefined {
	return urlTheme === current ? undefined : current;
}
