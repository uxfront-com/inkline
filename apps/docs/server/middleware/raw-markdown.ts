import { LANDING_FRAMEWORKS } from "~/data/frameworks";

import { readDocsPage } from "../lib/docs";
import { rawPage } from "../lib/raw";

/**
 * Serves `/raw/<path>.md`, the markdown copy of a docs page, from the page's own
 * source file. Nuxt Content's route rebuilds the markdown from the parsed page
 * and writes every table as HTML, unescaped: a `<button>` in a table cell comes
 * out as a tag, and the file doubles in length. Agents read these files (so does
 * "Copy page"), so they get the markdown as written: the title and description,
 * then the page without its frontmatter (see rawPage in server/lib/raw.ts).
 *
 * `/raw/docs/<framework>/<path>.md` is the same page with only that framework's
 * examples. The frameworks, their labels and their order are `docsTheme.frameworks`
 * (app/app.config.ts), read from app/data/frameworks.ts, which a test holds to it:
 * Nuxt's server `useAppConfig()` has no types. The docs layer's own handler for
 * those paths serves the whole page, so this one answers them first.
 *
 * Runs before Nuxt Content's route, which still answers for anything that isn't
 * a docs page.
 */
export default defineEventHandler(async (event) => {
	const match = event.path.match(/^\/raw(\/.+?)(?:\/index)?\.md$/);
	if (!match?.[1]) {
		return;
	}

	const [, root, first, ...rest] = match[1].split("/");
	const framework =
		root === "docs" ? LANDING_FRAMEWORKS.find(({ value }) => value === first) : undefined;
	const path = framework ? ["", root, ...rest].join("/") : match[1];

	const docs = await readDocsPage(event, path);
	if (!docs) {
		return;
	}

	setHeader(event, "Content-Type", "text/markdown; charset=utf-8");
	return rawPage(
		docs.page,
		docs.source,
		framework && { framework, frameworks: LANDING_FRAMEWORKS },
	);
});
