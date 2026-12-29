import "virtual:styleframe.css";
import "./AvatarGroupLooks.css";
import IAvatarGroup from "../styled/IAvatarGroup.uf.tsx";
import type { AvatarGroupPerson } from "../types.ts";
import { initialed, team } from "./people";

const colors = ["neutral", "primary", "light", "dark"] as const;
const variants = ["soft", "solid"] as const;
const looks = variants.flatMap((variant) => colors.map((color) => ({ variant, color })));

const statuses = ["online", "away", "busy", "offline"] as const;
const onCall: Array<AvatarGroupPerson> = team
	.slice(0, statuses.length)
	.map((person, index) => ({ ...person, status: statuses[index] }));

/**
 * The four colors, soft then solid, teams in squares, statuses that no face covers, and a card whose
 * color the ring takes.
 *
 * @category Components/Data Display/Avatar Group
 * @requires interactivity
 */
export default function AvatarGroupLooks() {
	return (
		<div class="_display:flex _flex-direction:column _align-items:center _gap:lg">
			<div class="_display:flex _flex-wrap:wrap _justify-content:center _column-gap:[1.5rem] _row-gap:[1rem] _max-width:[36rem]">
				{looks.map((look) => (
					<IAvatarGroup
						key={`${look.variant} ${look.color}`}
						label={`Team, ${look.variant} ${look.color}`}
						people={initialed.slice(0, 3)}
						variant={look.variant}
						color={look.color}
					/>
				))}
			</div>
			<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _column-gap:[1.5rem] _row-gap:[1rem]">
				<IAvatarGroup label="Teams" people={initialed} max={3} shape="square" />
				<IAvatarGroup label="On call" people={onCall} size="lg" />
				<div class="avatar-group-card _padding:md _border-radius:lg">
					<IAvatarGroup label="On this card" people={onCall} max={3} size="lg" />
				</div>
			</div>
		</div>
	);
}
