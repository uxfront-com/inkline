import { readFileSync } from "node:fs";

import ajvFormats from "ajv-formats";
import { Ajv2020 } from "ajv/dist/2020.js";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

/**
 * Holds the Button's contract, the YAML agents read at
 * /raw/docs/components/button.yaml, to the standard's schema and to the code.
 * It's written by hand, since the API report holds names only.
 */
const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const source = read("../public/raw/docs/components/button.yaml");
const contract = parse(source) as {
	props: Record<string, { type: string | Array<string> }>;
	events: Record<string, string>;
};

// A copy of the standard's public/schemas/contract.json, from uxfront-com/open-components
// at 5b14e242a1a316ba0ebc9ede78147efabd551c23, so the check needs no network.
const schema = JSON.parse(read("./contract.json")) as { $id: string };

// The React package's API report.
const api = JSON.parse(read("../../../ui/react/test/api.json")) as {
	components: Record<string, { props: Array<string>; events: Array<string> }>;
};
const button = api.components.IButton!;

// The props the API report lists that a contract holds elsewhere: the label's
// and the icons' slots, and the ref every framework gives in its own way.
const NOT_PROPS = ["children", "leading", "trailing", "ref"];

/** A union's members in ui/components/src/recipes.ts, like `ButtonRecipeProps`' `size`. */
function recipeUnion(axis: string): Array<string> {
	const recipes = read("../../../ui/components/src/recipes.ts");
	const props = recipes.match(/export type ButtonRecipeProps = \{([^}]*)\}/)?.[1];
	const union = props?.match(new RegExp(`\\b${axis}\\?: ([^;]+)`))?.[1];
	if (!union) {
		throw new Error(`ui/components/src/recipes.ts has no ButtonRecipeProps.${axis}`);
	}
	return [...union.matchAll(/"([^"]+)"/g)].map((match) => match[1]!);
}

describe("the Button's contract", () => {
	it("names the standard's schema on its first line", () => {
		expect(source.split("\n")[0]).toBe(`# yaml-language-server: $schema=${schema.$id}`);
	});

	it("is valid against the standard's schema", () => {
		const ajv = new Ajv2020({ allErrors: true });
		ajvFormats.default(ajv);
		const validate = ajv.compile(schema);
		validate(contract);
		expect(validate.errors ?? []).toEqual([]);
	});

	it("lists the API report's props", () => {
		expect(new Set([...Object.keys(contract.props), ...NOT_PROPS])).toEqual(new Set(button.props));
	});

	it("lists the API report's events", () => {
		const events = Object.keys(contract.events).map(
			(name) => `on${name[0]!.toUpperCase()}${name.slice(1)}`,
		);
		expect(new Set(events)).toEqual(new Set(button.events));
	});

	it.each(["variant", "color", "size"])("gives %s the recipe's values", (axis) => {
		expect(new Set([contract.props[axis]?.type].flat())).toEqual(new Set(recipeUnion(axis)));
	});
});
