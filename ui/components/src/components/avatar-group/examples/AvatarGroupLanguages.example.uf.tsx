import "virtual:styleframe.css";
import IAvatarGroup from "../styled/IAvatarGroup.uf.tsx";
import { team } from "./people";

const arabic = [
	{ value: "layla", name: "ليلى حداد", initials: "ل" },
	{ value: "yusuf", name: "يوسف منصور", initials: "ي" },
	{ value: "amina", name: "أمينة صالح", initials: "أ" },
	{ value: "karim", name: "كريم نصار", initials: "ك" },
	{ value: "salma", name: "سلمى عزيز", initials: "س" },
	{ value: "omar", name: "عمر خليل", initials: "ع" },
	{ value: "huda", name: "هدى سالم", initials: "ه" },
];
const MAX = 4;
const TOTAL = 19;

// Arabic has six plural forms. This is the one for 11 to 99, which both the 15 people the group
// doesn't show and the 12 the app hasn't loaded take.
const OTHER_PEOPLE = "شخصًا آخر";
const peopleLabel = `+{count} ${OTHER_PEOPLE}`;
const restLabel = `و{count} ${OTHER_PEOPLE}`;

// Room below the groups, so a panel opens under its count in a small frame too.
/**
 * A group in German, and one in Arabic, right to left, where the first face is on the right and still
 * on top. The page passes every word they say, in the form its number needs.
 *
 * @category Components/Data Display/Avatar Group
 * @requires interactivity
 */
export default function AvatarGroupLanguages() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _column-gap:[2.5rem] _row-gap:[1rem] _padding-bottom:[14rem]">
			<div lang="de">
				<IAvatarGroup
					label="Mitwirkende"
					people={team}
					max={4}
					total={20}
					personLabel="+{count} weitere Person"
					peopleLabel="+{count} weitere Personen"
					restLabel="und {count} weitere"
					closeLabel="Schließen"
				/>
			</div>
			<div lang="ar" dir="rtl">
				<IAvatarGroup
					label="الفريق"
					people={arabic}
					max={MAX}
					total={TOTAL}
					personLabel="+{count} شخص آخر"
					peopleLabel={peopleLabel}
					restLabel={restLabel}
					closeLabel="إغلاق"
				/>
			</div>
		</div>
	);
}
