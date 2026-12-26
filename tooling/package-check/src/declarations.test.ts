import { describe, expect, it } from "vitest";

import { lostPropsProblems } from "./declarations.ts";

const ENTRIES = ["dist/index.d.mts", "dist/styled.d.mts"];
const LOST = 'Component<Props & Omit<any, "class">>';
const REAL = 'Component<Props & Omit<PropsOf<"div">, "class">>';

/** The problems in a package with these declaration files. */
function problems(files: Record<string, string>): Array<string> {
	return lostPropsProblems(new Map(Object.entries(files)), ENTRIES);
}

describe("lostPropsProblems", () => {
	it("passes when every component's props have a real type", () => {
		expect(
			problems({
				"dist/index.d.mts": `declare const _default: ${REAL};\nexport { _default as ICardBase };`,
				"dist/styled.d.mts": `declare const _default: ${REAL};\nexport { _default as ICard };`,
			}),
		).toEqual([]);
	});

	it("names a component an entry declares as people import it", () => {
		expect(
			problems({
				"dist/index.d.mts": [
					`declare const _default: ${REAL};`,
					`declare const _default$1: ${LOST};`,
					"export { type Props, _default as ICardBase, _default$1 as IDrawerBase };",
				].join("\n"),
			}),
		).toEqual([expect.stringMatching(/^dist\/index\.d\.mts: IDrawerBase's type holds Omit<any/)]);
	});

	it("follows an entry's import to a component in a shared chunk", () => {
		expect(
			problems({
				"dist/index.d.mts": [
					'import { $t as _default$2, n as Props } from "./shared-1a.mjs";',
					"export { type Props, _default$2 as IDrawerBase };",
				].join("\n"),
				"dist/styled.d.mts": 'import { $t as t } from "./shared-1a.mjs";\nexport { t as IDrawer };',
				"dist/shared-1a.d.mts": [
					"interface Props {}",
					`declare const _default$9: ${LOST};`,
					"export { _default$9 as $t, Props as n };",
				].join("\n"),
			}),
		).toEqual([
			expect.stringMatching(/^dist\/shared-1a\.d\.mts: IDrawerBase, IDrawer's type holds Omit<any/),
		]);
	});

	it("gives the local name when no entry exports the declaration", () => {
		expect(
			problems({
				"dist/index.d.mts": "export {};",
				"dist/shared-1a.d.mts": `declare const _default$9: ${LOST};\nexport { _default$9 as t };`,
			}),
		).toEqual([
			expect.stringMatching(/^dist\/shared-1a\.d\.mts: _default\$9's type holds Omit<any/),
		]);
	});

	it("follows a shared chunk's import to a component in another chunk", () => {
		expect(
			problems({
				"dist/index.d.mts":
					'import { t as _default } from "./outer-1a.mjs";\nexport { _default as IDrawerBase };',
				"dist/outer-1a.d.mts":
					'import { n as _default$2 } from "./inner-2b.mjs";\nexport { _default$2 as t };',
				"dist/inner-2b.d.mts": `declare const _default$9: ${LOST};\nexport { _default$9 as n };`,
			}),
		).toEqual([
			expect.stringMatching(/^dist\/inner-2b\.d\.mts: IDrawerBase's type holds Omit<any/),
		]);
	});

	it("names a type an entry exports with `type`", () => {
		expect(
			problems({
				"dist/index.d.mts": 'type Rest = Omit<any, "id">;\nexport { type Rest as DrawerRest };',
			}),
		).toEqual([expect.stringMatching(/^dist\/index\.d\.mts: DrawerRest's type holds Omit<any/)]);
	});

	it("finds the type across line breaks", () => {
		expect(
			problems({
				"dist/index.d.mts":
					"export declare const IDrawerBase: Component<Omit<\n\tany,\n\t'class'\n>>;",
			}),
		).toEqual([expect.stringMatching(/IDrawerBase's type/)]);
	});

	it("reports a declaration that holds the type twice once", () => {
		expect(
			problems({
				"dist/index.d.mts":
					"export declare const IDrawerBase: Component<Omit<any, 'class'> & Omit<any, 'id'>>;",
			}),
		).toEqual([expect.stringMatching(/IDrawerBase's type/)]);
	});

	it("leaves a type whose name starts with any alone", () => {
		expect(problems({ "dist/index.d.mts": 'export type Rest = Omit<anyProps, "class">;' })).toEqual(
			[],
		);
	});
});
