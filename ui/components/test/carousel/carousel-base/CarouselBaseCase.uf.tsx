import ICarouselBase from "../../../src/components/carousel/headless/ICarouselBase.uf.tsx";

const SLIDES = [
	{ value: "kitchen", label: "Kitchen" },
	{ value: "hall", label: "Hall" },
	{ value: "garden", label: "Garden" },
];

export interface CarouselBaseCaseProps {
	size?: "sm" | "md" | "lg";
	/** Named by `label`, and with no heading. */
	bare?: boolean;
	/** The page's own words and icons. */
	custom?: boolean;
}

export default function CarouselBaseCase({
	size,
	bare = false,
	custom = false,
}: CarouselBaseCaseProps) {
	return (
		<div>
			{bare ? (
				<ICarouselBase label="Photos of the flat" slides={SLIDES}>
					{{ slide: (scope) => <a href={`#${scope.slide.value}`}>{scope.slide.label}</a> }}
				</ICarouselBase>
			) : null}
			{custom ? (
				<ICarouselBase
					class="page"
					id="photos"
					data-page="flat"
					label="Fotos der Wohnung"
					ariaDescribedby="hint"
					locale="de-DE"
					labels={{
						previous: "Zurück",
						next: "Weiter",
						slides: "Bilder",
						count: "{current} von {total}",
					}}
					slides={SLIDES}
				>
					{{
						slide: (scope) => <p>{scope.slide.label}</p>,
						previous: () => <b aria-hidden="true">P</b>,
						next: () => <b aria-hidden="true">N</b>,
					}}
				</ICarouselBase>
			) : null}
			{bare || custom ? null : (
				<ICarouselBase ariaLabelledby="flat" size={size} slides={SLIDES}>
					{{
						heading: () => <h2 id="flat">Photos of the flat</h2>,
						slide: (scope) => <a href={`#${scope.slide.value}`}>{scope.slide.label}</a>,
					}}
				</ICarouselBase>
			)}
			<p id="hint">Taken in May</p>
		</div>
	);
}
