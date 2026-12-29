import { defineTestConfig } from "@unframework.dev/testing/config";
import type { Plugin } from "vitest/config";
import { defineConfig } from "vitest/config";
import type { TestModule } from "vitest/node";

// `pnpm test:firefox`: the tests of what Firefox does differently, in a real Firefox. The other
// tests compare a render with Chromium's, so they'd fail here. For another family, add its files and
// the names of its tests.
const FILES = ["test/toggle-group/**/*.test.ts"];
const NAMES = /toggle-group\/form-reset/;

const BROWSER = "browser:";

/** Fails a target on which no test ran, since Vitest passes one whose names match nothing. */
function failOnNoTest(): Plugin {
	return {
		name: "inkline:fail-on-no-test",
		configureVitest({ vitest, project }) {
			// Added here and not in `reporters`, which `--reporter` replaces.
			vitest.config.reporters.push({
				onTestRunEnd(modules: ReadonlyArray<TestModule>) {
					const ran = modules
						.filter((module) => module.project === project)
						.flatMap((module) => [...module.children.allTests()])
						.some((test) => test.result().state !== "skipped");
					if (ran) {
						return;
					}
					vitest.logger.error(`No test ran on ${project.name}: no name matches the filter.`);
					process.exitCode = 1;
				},
			});
		},
	};
}

/** `unframework test`'s browser projects, in Firefox. Astro runs no script, so it has nothing to test. */
async function firefoxProjects() {
	const { test } = await defineTestConfig({ include: FILES });
	return (test?.projects ?? []).flatMap((project) => {
		if (typeof project !== "object" || !("test" in project)) {
			return [];
		}
		const name = project.test?.name;
		if (typeof name !== "string" || !name.startsWith(BROWSER) || name === `${BROWSER}astro`) {
			return [];
		}
		const firefox = `firefox:${name.slice(BROWSER.length)}`;
		return {
			...project,
			plugins: [...(project.plugins ?? []), failOnNoTest()],
			test: {
				...project.test,
				name: firefox,
				browser: {
					...project.test?.browser,
					instances: [{ browser: "firefox" as const, name: firefox }],
				},
			},
		};
	});
}

export default defineConfig({
	test: { projects: await firefoxProjects(), testNamePattern: NAMES },
});
