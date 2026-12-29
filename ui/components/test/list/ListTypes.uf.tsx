// What the type checker takes and refuses, for `list/typed`. No test mounts it: `pnpm run check-types`
// reads it, and fails when a line with `@ts-expect-error` has no error, or when any other line has one.
// What a slot is given is in `list-base.test.ts`, since a fill's argument is untyped here.
import IListBase from "../../src/components/list/headless/IListBase.uf.tsx";
import IList from "../../src/components/list/styled/IList.uf.tsx";
import { PEOPLE, SHOPPING } from "./people";

export default function ListTypes() {
	return (
		<div>
			{/* A row can have fields of the app's own. */}
			<IList items={PEOPLE} label="Members" size="lg" divided={true} element="ol" current="ada" />
			<IListBase items={PEOPLE} ariaLabelledby="members" />
			{/* @ts-expect-error -- It has no `items`. */}
			<IList label="Members" />
			{/* @ts-expect-error -- It has no `items`. */}
			<IListBase label="Members" />
			{/* @ts-expect-error -- A row needs a label. */}
			<IList items={[{ id: "ada" }]} />
			{/* @ts-expect-error -- There's no such size. */}
			<IList items={SHOPPING} size="xl" />
			{/* @ts-expect-error -- A list is a `ul` or an `ol`. */}
			<IList items={SHOPPING} element="div" />
		</div>
	);
}
